/**
 * FFmpeg argv builder.
 *
 * The single place where a preset becomes a command. It returns an argument
 * array and never a shell string: paths are separate argv entries, so a file
 * called `; rm -rf ~` stays a file name (TR-03).
 */

import type { Preset } from './presets';
import type { SubtitleTrack } from './probe';
import { subtitleCodecFor, subtitleDemuxerFor, subtitleTargetFor, type SidecarFormat, type SubtitleFormat } from './subtitles';

export interface VideoEncoderSelection {
  readonly encoder: string;
  readonly pixelFormat: 'nv12' | 'yuv420p';
}

/** A validated sidecar subtitle file to mux into the output. */
export interface SidecarArgument {
  readonly path: string;
  readonly format: SidecarFormat;
  /** `-c:s` value the container needs; from `subtitleTargetFor(preset)`. */
  readonly codec: string;
}

export interface BuildArgvInput {
  readonly preset: Preset;
  readonly inputPath: string;
  readonly outputPath: string;
  /** Required for video presets; ignored by audio-only presets. */
  readonly encoder?: VideoEncoderSelection;
  readonly copyH264?: boolean;
  /**
   * Whether the probed source has an audio stream. A video preset without audio
   * gets `-an` instead of audio codec arguments, so FFmpeg is not asked to
   * encode a stream that does not exist.
   */
  readonly sourceHasAudio: boolean;
  /** Video presets only; a sidecar on an audio preset is rejected. */
  readonly sidecar?: SidecarArgument;
  /** Probed embedded text tracks are carried into video outputs when supported. */
  readonly embeddedSubtitleTracks?: readonly SubtitleTrack[];
}

export interface GifOptions {
  readonly startSeconds: number;
  readonly endSeconds: number;
  readonly width: number;
  readonly frameRate: number;
  readonly sourceDurationMs?: number | null;
}

/** The sidecar is the second input, after the source. */
const SIDECAR_INPUT_INDEX = 1;

export class InvalidCommandError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidCommandError';
  }
}

/** GIF conversion trims a bounded silent clip and builds an optimized palette. */
export function buildGifArgv(input: {
  readonly inputPath: string;
  readonly outputPath: string;
  readonly options: GifOptions;
}): string[] {
  const { inputPath, outputPath, options } = input;
  assertUsablePath('input', inputPath);
  assertUsablePath('output', outputPath);
  if (inputPath === outputPath) throw new InvalidCommandError('The output path is the input path; that would overwrite the source.');
  const { startSeconds, endSeconds, width, frameRate } = options;
  if (!Number.isFinite(startSeconds) || startSeconds < 0 || !Number.isFinite(endSeconds) || endSeconds <= startSeconds || endSeconds - startSeconds > 30) {
    throw new InvalidCommandError('Choose a clip between 0 and 30 seconds long.');
  }
  if (!Number.isInteger(width) || width < 120 || width > 960) throw new InvalidCommandError('GIF width must be between 120 and 960 pixels.');
  if (!Number.isInteger(frameRate) || frameRate < 5 || frameRate > 20) throw new InvalidCommandError('GIF frame rate must be between 5 and 20 fps.');
  if (options.sourceDurationMs !== undefined && options.sourceDurationMs !== null && endSeconds > options.sourceDurationMs / 1000) {
    throw new InvalidCommandError('GIF end time must be within the selected video.');
  }
  const duration = Number((endSeconds - startSeconds).toFixed(3));
  const filter = `fps=${frameRate},scale=${width}:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer`;
  return [
    '-y', '-hide_banner', '-ss', String(startSeconds), '-t', String(duration), '-i', inputPath,
    '-an', '-filter_complex', `[0:v:0]${filter}`, '-loop', '0', outputPath,
  ];
}

/**
 * Containers whose index belongs at the front so a half-downloaded file already
 * plays. Both QuickTime flavours use the same flag.
 */
const FASTSTART_CONTAINERS: readonly string[] = ['MP4', 'MOV'];

function assertUsablePath(label: string, value: string): void {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidCommandError(`The ${label} path is empty.`);
  }
  if (value.includes('\0')) {
    throw new InvalidCommandError(`The ${label} path contains a null byte.`);
  }
  // The engine takes a path, not an option; a leading dash would be read as one.
  if (value.startsWith('-')) {
    throw new InvalidCommandError(`The ${label} path starts with "-", which FFmpeg reads as an option.`);
  }
}

/**
 * Builds the argument array for one conversion.
 *
 * @throws {InvalidCommandError} when the paths are unusable or a video preset
 *         is built without an encoder choice, so a malformed command never
 *         reaches the engine.
 */
export function buildConversionArgv(input: BuildArgvInput): string[] {
  const { preset, inputPath, outputPath, encoder, sourceHasAudio, sidecar, embeddedSubtitleTracks = [] } = input;

  assertUsablePath('input', inputPath);
  assertUsablePath('output', outputPath);
  if (inputPath === outputPath) {
    throw new InvalidCommandError('The output path is the input path; that would overwrite the source.');
  }
  if (sidecar) {
    assertUsablePath('subtitle', sidecar.path);
    if (sidecar.path === inputPath) {
      throw new InvalidCommandError('The subtitle file is the source file; that is not a subtitle input.');
    }
    if (preset.kind !== 'video') {
      throw new InvalidCommandError(`The ${preset.label} preset cannot carry a subtitle track.`);
    }
  }

  const argv: string[] = ['-y', '-hide_banner', '-i', inputPath];
  if (sidecar) {
    // `-f` applies to the input that follows it, so the demuxer is not guessed.
    argv.push('-f', subtitleDemuxerFor(sidecar.format), '-i', sidecar.path);
  }

  if (preset.kind === 'video') {
    if (!encoder) {
      throw new InvalidCommandError(`The ${preset.label} preset needs a resolved video encoder.`);
    }
    argv.push('-map', '0:v:0');
    if (sourceHasAudio) {
      argv.push('-map', '0:a:0?');
    }
    const target = subtitleTargetFor(preset, 'srt');
    const supportedEmbeddedTracks = target === null ? [] : embeddedSubtitleTracks.filter((track) =>
      track.codec !== null && ['ass', 'ssa', 'srt', 'subrip', 'webvtt', 'mov_text', 'text'].includes(track.codec),
    );
    supportedEmbeddedTracks.forEach((track) => argv.push('-map', `0:s:${track.streamIndex}`));
    if (sidecar) {
      // First subtitle stream of the sidecar input; the container picks the codec.
      argv.push('-map', `${SIDECAR_INPUT_INDEX}:s:0`);
    }

    if (input.copyH264 && encoder.encoder === 'h264_mediacodec') {
      // Avoid dropping frames in a redundant MediaCodec round trip. Audio and
      // subtitle mappings still apply, including newly supplied sidecars.
      argv.push('-c:v', 'copy');
    } else {
      argv.push('-c:v', encoder.encoder);
      if (preset.videoBitrate) argv.push('-b:v', preset.videoBitrate);
      argv.push('-pix_fmt', encoder.pixelFormat);
      if (preset.extraVideoArgs) argv.push(...preset.extraVideoArgs);
    }

    if (sourceHasAudio && preset.audioCodec) {
      argv.push('-c:a', preset.audioCodec);
      if (preset.audioBitrate) {
        argv.push('-b:a', preset.audioBitrate);
      }
    } else {
      argv.push('-an');
    }

    if (sidecar) {
      supportedEmbeddedTracks.forEach((track, index) => {
        const codec = preset.container === 'MKV' && (track.codec === 'ass' || track.codec === 'ssa')
          ? track.codec
          : target!.codec;
        argv.push(`-c:s:${index}`, codec);
        if (track.language) argv.push(`-metadata:s:s:${index}`, `language=${track.language}`);
      });
      const sidecarIndex = supportedEmbeddedTracks.length;
      argv.push(`-c:s:${sidecarIndex}`, sidecar.codec);
      // A sidecar carries no language, so say so; and make players pick it.
      argv.push(`-metadata:s:s:${sidecarIndex}`, 'language=und', `-disposition:s:${sidecarIndex}`, 'default');
    } else if (supportedEmbeddedTracks.length > 0) {
      supportedEmbeddedTracks.forEach((track, index) => {
        const codec = preset.container === 'MKV' && (track.codec === 'ass' || track.codec === 'ssa')
          ? track.codec
          : target!.codec;
        argv.push(`-c:s:${index}`, codec);
        if (track.language) argv.push(`-metadata:s:s:${index}`, `language=${track.language}`);
        if (track.title) argv.push(`-metadata:s:s:${index}`, `title=${track.title}`);
        if (track.isDefault) argv.push(`-disposition:s:${index}`, 'default');
      });
    }

    if (FASTSTART_CONTAINERS.includes(preset.container)) {
      // Puts the index at the front so the file plays while it streams.
      argv.push('-movflags', '+faststart');
    }
  } else {
    if (!preset.audioCodec) {
      throw new InvalidCommandError(`The ${preset.label} preset has no audio codec.`);
    }
    // First audio stream by name, not "whatever FFmpeg defaults to", so a file
    // with several tracks yields the same result every time.
    argv.push('-map', '0:a:0', '-vn', '-c:a', preset.audioCodec);
    if (preset.audioBitrate) {
      argv.push('-b:a', preset.audioBitrate);
    }
  }

  argv.push(outputPath);
  return argv;
}

export interface BuildExtractArgvInput {
  readonly inputPath: string;
  readonly outputPath: string;
  /** 0-based position among the source's subtitle streams, from the probe. */
  readonly streamIndex: number;
  readonly format: SubtitleFormat;
}

/**
 * Builds the argument array that copies one embedded subtitle track to a file.
 *
 * A stream copy, not a re-encode of the video: `-map 0:s:N` selects exactly one
 * subtitle stream and `-c:s` writes it as text. `-map` rather than "-sn off"
 * means an unknown track fails loudly instead of producing an empty file (D2).
 *
 * @throws {InvalidCommandError} when the paths or the track number are unusable.
 */
export function buildExtractionArgv(input: BuildExtractArgvInput): string[] {
  const { inputPath, outputPath, streamIndex, format } = input;

  assertUsablePath('input', inputPath);
  assertUsablePath('output', outputPath);
  if (inputPath === outputPath) {
    throw new InvalidCommandError('The output path is the input path; that would overwrite the source.');
  }
  if (!Number.isInteger(streamIndex) || streamIndex < 0) {
    throw new InvalidCommandError(`Subtitle track ${streamIndex} is not a valid track number.`);
  }

  return [
    '-y',
    '-hide_banner',
    '-i',
    inputPath,
    '-map',
    `0:s:${streamIndex}`,
    '-c:s',
    subtitleCodecFor(format),
    outputPath,
  ];
}
