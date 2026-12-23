import { describe, expect, it } from 'vitest';
import { getPreset } from './presets';
import { checkMediaOutput } from './outputIntegrity';

const video = { codec_type: 'video', width: 176, height: 144, sampleDecoded: true };
const audio = { codec_type: 'audio', sampleDecoded: true };
const gif = { ...video, codec_name: 'gif' };

describe('decoded output checks', () => {
  it.each([undefined, false])('rejects metadata without decoded video (%s)', sampleDecoded => {
    expect(checkMediaOutput({ streams: [{ ...video, sampleDecoded }, audio] }, getPreset('mp4'), true)).toBeTruthy();
  });
  it('rejects unreadable reports, cover art and lost source audio', () => {
    const mp4 = getPreset('mp4');
    expect(checkMediaOutput(null, mp4, false)).toBeTruthy();
    expect(checkMediaOutput({ streams: [{ ...video, disposition: { attached_pic: 1 } }] }, mp4, false)).toBeTruthy();
    expect(checkMediaOutput({ streams: [video] }, mp4, true)).toBeTruthy();
    expect(checkMediaOutput({ streams: [video] }, mp4, false)).toBeNull();
  });
  it('requires decoded audio for extraction and no real video', () => {
    const mp3 = getPreset('mp3');
    expect(checkMediaOutput({ streams: [audio] }, mp3, true)).toBeNull();
    expect(checkMediaOutput({ streams: [video, audio] }, mp3, true)).toBeTruthy();
    expect(checkMediaOutput({ streams: [{ ...audio, sampleDecoded: false }] }, mp3, true)).toBeTruthy();
  });
  it('requires GIF frames and no audio', () => {
    const preset = getPreset('gif');
    expect(checkMediaOutput({ streams: [gif] }, preset, true)).toBeNull();
    expect(checkMediaOutput({ streams: [video] }, preset, true)).toBeTruthy();
    expect(checkMediaOutput({ streams: [gif, audio] }, preset, true)).toBeTruthy();
    expect(checkMediaOutput({ streams: [{ ...gif, sampleDecoded: false }] }, preset, true)).toBeTruthy();
  });
});
