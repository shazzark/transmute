/**
 * Engine adapter: the only file that imports `munim-ffmpeg`.
 *
 * Everything above this file works with the `ConversionPorts` interface, so the
 * pipeline is testable without a native module. This adapter holds the session
 * id, throttles statistics to the UI, and translates the engine's result shape
 * into the domain's `EngineOutcome` (TR-24).
 */

import {
  cancel,
  execute,
  getFFmpegVersion,
  getMediaInformation,
  listEncoders as engineListEncoders,
  listMuxers as engineListMuxers,
} from 'munim-ffmpeg';
import { File } from 'expo-file-system';

import type { ConversionPorts, ConvertRequest, ProbeOutcome } from '../application/runConversion';
import type { EngineOutcome } from '../domain/errors';
import { createJobFilePorts } from './jobFiles';

/** Two statistics per second at most, so the bridge never floods the UI thread. */
export const STATISTICS_INTERVAL_MS = 500;

let activeSessionId: number | null = null;

function toOutcome(result: {
  success: boolean;
  cancelled: boolean;
  returnCode: number;
  output: string;
}): EngineOutcome {
  return {
    success: result.success,
    cancelled: result.cancelled,
    returnCode: result.returnCode,
    output: result.output,
  };
}

async function probe(path: string): Promise<ProbeOutcome> {
  try {
    const information = await getMediaInformation(path);
    return {
      ok: true,
      information,
      outcome: { success: true, cancelled: false, returnCode: 0, output: '' },
    };
  } catch (error) {
    return {
      ok: false,
      outcome: {
        success: false,
        cancelled: false,
        returnCode: -1,
        output: error instanceof Error ? error.message : String(error),
      },
    };
  }
}

async function convert(request: ConvertRequest): Promise<EngineOutcome> {
  let lastEmit = 0;

  const result = await execute(
    [...request.argv],
    undefined,
    (timeMs: number) => {
      const now = Date.now();
      if (now - lastEmit < STATISTICS_INTERVAL_MS) {
        return;
      }
      lastEmit = now;
      request.onProgress(timeMs);
    },
    (sessionId: number) => {
      activeSessionId = sessionId;
      request.onSession(sessionId);
    },
  );

  activeSessionId = null;
  return toOutcome(result);
}

/** Asks the engine to stop the session this adapter last started. */
export function cancelActiveConversion(): void {
  if (activeSessionId !== null) {
    cancel(activeSessionId);
  }
}

/** Bundled FFmpeg version, for the smoke call in the phase report. */
export function ffmpegVersion(): string {
  return getFFmpegVersion();
}

/** The ports object the application layer receives in the running app. */
export const enginePorts: ConversionPorts = {
  probe,
  readSubtitle: path => new File(path).text(),
  async inspectOutput(path) {
    // Munim 0.9.2 does not reset FFprobe's interval state between calls.
    // Use its ordinary metadata probe and decode one frame to each job-local
    // scratch file. Empty streams can still give FFmpeg exit code zero.
    const picture = new File(path + '.frame');
    const sound = new File(path + '.pcm');
    try {
      const { streams = [] } = await getMediaInformation(path);
      const video = streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic);
      const audio = streams.find(s => s.codec_type === 'audio');
      if (!video && !audio) return { streams: [] };
      const args = ['-y', '-hide_banner', '-i', path];
      if (video) args.push('-map', '0:V:0', '-frames:v', '1', '-vf', 'scale=2:2',
        '-threads:v', '1', '-pix_fmt', 'yuv420p', '-f', 'rawvideo', picture.uri);
      if (audio) args.push('-map', '0:a:0', '-frames:a', '1', '-f', 's16le', sound.uri);
      const result = await execute(args, undefined, undefined, id => { activeSessionId = id; });
      if (!result.success || result.cancelled || result.returnCode !== 0) return null;
      return { streams: [
        ...(video ? [{ ...video, sampleDecoded: picture.exists && picture.size === 6 }] : []),
        ...(audio ? [{ ...audio, sampleDecoded: sound.exists && sound.size > 0 }] : []),
      ] };
    } catch {
      return null;
    } finally {
      activeSessionId = null;
      if (picture.exists) picture.delete();
      if (sound.exists) sound.delete();
    }
  },
  listEncoders: () => engineListEncoders(),
  listMuxers: () => engineListMuxers(),
  convert,
  ...createJobFilePorts(),
};
