import type { Failure } from './errors';
import type { Preset } from './presets';
import type { RawProbeInformation, RawProbeStream } from './probe';

function decoded(stream: RawProbeStream | undefined): boolean {
  return stream?.sampleDecoded === true;
}

export function checkMediaOutput(
  report: RawProbeInformation | null,
  preset: Preset,
  sourceHasAudio: boolean,
): Failure | null {
  const streams: readonly RawProbeStream[] = report?.streams ?? [];
  const video = streams.find(s => s.codec_type === 'video' && !s.disposition?.attached_pic);
  const audio = streams.find(s => s.codec_type === 'audio');
  const picture = decoded(video) && (video?.width ?? 0) > 0 && (video?.height ?? 0) > 0;
  let message: string;
  if (preset.id === 'gif') {
    if (picture && video?.codec_name === 'gif' && !audio) return null;
    message = 'The GIF did not contain a readable, silent GIF image.';
  } else if (preset.kind === 'audio') {
    if (decoded(audio) && !video) return null;
    message = 'The extracted file did not contain playable audio alone.';
  } else if (!picture) {
    message = 'The converted file has no decodable video frames.';
  } else if (sourceHasAudio && !decoded(audio)) {
    message = 'The converted video lost its audio track.';
  } else {
    return null;
  }
  return {
    code: 'output-invalid',
    title: 'Could not verify the conversion',
    message: report ? message : 'The converted file could not be read.',
    recovery: 'Try a different output format. Your original file is unchanged.',
  };
}
