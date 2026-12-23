import { beforeEach, describe, expect, it, vi } from 'vitest';
import { enginePorts } from './ffmpeg';

const { execute, info, files } = vi.hoisted(() => ({
  execute: vi.fn(),
  info: vi.fn(),
  files: new Map<string, number>(),
}));
vi.mock('munim-ffmpeg', () => ({
  execute,
  getMediaInformation: info,
  listEncoders: vi.fn(),
  listMuxers: vi.fn(),
}));
vi.mock('./jobFiles', () => ({ createJobFilePorts: () => ({}) }));
vi.mock('expo-file-system', () => ({
  File: class {
    constructor(readonly uri: string) {}
    get exists() { return files.has(this.uri); }
    get size() { return files.get(this.uri); }
    delete() { files.delete(this.uri); }
  },
}));

const path = 'file:///cache/job-23/out.mp4';
const success = { success: true, cancelled: false, returnCode: 0 };

describe('native output inspection', () => {
  beforeEach(() => {
    files.clear();
    files.set(path, 1234);
    info.mockReset().mockResolvedValue({ streams: [{ codec_type: 'video' }, { codec_type: 'audio' }] });
    execute.mockReset().mockResolvedValue(success);
  });

  it('does not trust exit zero when only the audio decoder wrote bytes', async () => {
    execute.mockImplementation(async () => {
      files.set(path + '.pcm', 2048);
      return success;
    });
    const report = await enginePorts.inspectOutput(path);
    expect(report?.streams?.map(s => s.sampleDecoded)).toEqual([false, true]);
    expect([...files.keys()]).toEqual([path]);
  });

  it('uses the normal probe and independent one-frame outputs on consecutive jobs', async () => {
    execute.mockImplementation(async (args: string[]) => {
      expect(args).toEqual(expect.arrayContaining(['0:V:0', '-frames:v', '0:a:0', '-frames:a']));
      files.set(path + '.frame', 6);
      files.set(path + '.pcm', 2048);
      return success;
    });
    for (let i = 0; i < 2; i++) {
      expect((await enginePorts.inspectOutput(path))?.streams?.map(s => s.sampleDecoded)).toEqual([true, true]);
      expect([...files.keys()]).toEqual([path]);
    }
    expect(info.mock.calls).toEqual([[path], [path]]);
  });

  it('removes partial validation samples after a decoder error', async () => {
    execute.mockImplementation(async () => {
      files.set(path + '.frame', 2);
      throw new Error('Decoder stopped');
    });
    expect(await enginePorts.inspectOutput(path)).toBeNull();
    expect([...files.keys()]).toEqual([path]);
  });
});
