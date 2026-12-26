import { expect, it, vi } from 'vitest';
import { interruptedRecoveryPorts } from './jobFiles';

const marker = vi.hoisted(() => ({ path: '', remove: vi.fn() }));

vi.mock('expo-file-system', () => ({
  Paths: { cache: 'file:///cache', document: 'file:///files' },
  Directory: class {
    uri: string;
    exists = true;
    constructor(...parts: string[]) { this.uri = parts.join('/'); }
    delete() { marker.remove(this.uri); }
  },
  File: class {
    exists = true;
    async text() { return JSON.stringify({ state: 'active', jobDirectory: marker.path }); }
  },
}));

it.each(['job-123-1', 'job-123-1/'])('recovers the recorded Expo directory %s', async (name) => {
  marker.path = 'file:///cache/transmute/' + name;
  expect(await interruptedRecoveryPorts.removePartialOutputs()).toBe(true);
  expect(marker.remove).toHaveBeenLastCalledWith(marker.path);
});

it.each(['file:///files/job-123-1/', 'file:///cache/transmute/', 'file:///cache/transmute/job-123-1/../job-2-1/'])(
  'preserves untrusted recovery path %s', async (path) => {
    marker.remove.mockClear();
    marker.path = path;
    expect(await interruptedRecoveryPorts.removePartialOutputs()).toBe(false);
    expect(marker.remove).not.toHaveBeenCalled();
  },
);
