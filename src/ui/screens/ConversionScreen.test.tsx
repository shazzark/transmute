import React from 'react';
import TestRenderer, { act } from 'react-test-renderer';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  pickSourceFiles: vi.fn(),
  listEncoders: vi.fn(),
  listMuxers: vi.fn(),
  runConversion: vi.fn(),
  prepareSource: vi.fn(),
  push: vi.fn(),
  replace: vi.fn(),
  pathname: '/convert',
  hasActiveMarker: vi.fn(),
  removePartialOutputs: vi.fn(),
  clearActiveMarker: vi.fn(),
  historyList: vi.fn(async (): Promise<unknown[]> => []),
}));

vi.mock('react-native', async () => {
  const ReactModule = await import('react');
  const host = (name: string) => ({ children, ...props }: Record<string, unknown>) =>
    ReactModule.createElement(name, props, children as React.ReactNode);
  return {
    AccessibilityInfo: { announceForAccessibility: vi.fn(), isReduceMotionEnabled: vi.fn(async () => true) },
    AppState: { addEventListener: vi.fn(() => ({ remove: vi.fn() })) },
    Animated: {
      Value: class { setValue() {} interpolate() { return 0; } },
      View: host('AnimatedView'), Image: host('AnimatedImage'), Text: host('AnimatedText'),
      timing: () => ({ start: vi.fn() }), sequence: () => ({ start: vi.fn() }), delay: vi.fn(),
    },
    Image: host('Image'),
    Platform: { OS: 'android' },
    useWindowDimensions: () => ({ width: 400, fontScale: 1 }),
    Pressable: host('Pressable'),
    ScrollView: host('ScrollView'),
    StyleSheet: { create: (styles: unknown) => styles, hairlineWidth: 1 },
    Text: host('Text'),
    TextInput: host('TextInput'),
    View: host('View'),
  };
});

vi.mock('../../../assets/brand-mark.png', () => ({ default: 'brand-mark' }));

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 24, left: 0 }),
}));

vi.mock('expo-router', () => ({
  useRouter: () => ({ push: mocks.push, replace: mocks.replace }),
  usePathname: () => mocks.pathname,
  useRootNavigationState: () => ({ key: 'test-root' }),
}));
vi.mock('expo-constants', () => ({ default: { expoConfig: { version: '0.1.0' } } }));
vi.mock('expo-notifications', () => ({
  AndroidImportance: { LOW: 2 },
  setNotificationChannelAsync: vi.fn(async () => {}),
  getPermissionsAsync: vi.fn(async () => ({ granted: true, status: 'granted' })),
  requestPermissionsAsync: vi.fn(async () => ({ granted: true, status: 'granted' })),
  addNotificationResponseReceivedListener: vi.fn(() => ({ remove: vi.fn() })),
  getLastNotificationResponseAsync: vi.fn(async () => null),
  clearLastNotificationResponseAsync: vi.fn(async () => {}),
  scheduleNotificationAsync: vi.fn(async () => 'notification'),
}));
vi.mock('expo-sharing', () => ({ isAvailableAsync: vi.fn(async () => true), shareAsync: vi.fn(async () => {}) }));
vi.mock('expo-video', () => ({ useVideoPlayer: vi.fn(() => ({})), VideoView: 'VideoView' }));
vi.mock('expo', () => ({ useEventListener: vi.fn() }));
vi.mock('../../native/resultStorage', () => ({
  historyRepository: {
    list: mocks.historyList,
    begin: vi.fn(async () => {}),
    complete: vi.fn(async () => {}),
    finish: vi.fn(async () => {}),
    listConvertingIds: vi.fn(async () => []),
    markInterrupted: vi.fn(async () => {}),
    markMissing: vi.fn(async () => {}),
    get: vi.fn(async () => null),
    remove: vi.fn(async () => {}),
  },
  durableOutputStore: {
    uri: (path: string) => `file:///documents/Transmute/outputs/${path}`,
    exists: vi.fn(async () => true),
    delete: vi.fn(async () => {}),
    removeRecordFiles: vi.fn(async () => {}),
    copyFrom: vi.fn(async () => ({ name: 'output.mp4', relativePath: 'result/output.mp4', mimeType: 'video/mp4', sizeBytes: 123, durationMs: null })),
  },
}));
vi.mock('../../application/resultHistory', () => ({
  beginHistoryRecord: vi.fn(async () => 'result-test-1-a'),
  completeHistoryRecord: vi.fn(async () => ({
    id: 'result-test-1-a', sourceName: 'source.mp4', sourceMimeType: 'video/mp4', sourceSizeBytes: 123,
    presetId: 'mp4', status: 'completed', startedAt: 1, completedAt: 2, failureMessage: null,
    outputName: 'output.mp4', outputRelativePath: 'result-test-1-a/output.mp4', outputMimeType: 'video/mp4',
    outputSizeBytes: 123, durationMs: 3000,
  })),
  recoverResultHistory: vi.fn(async () => []),
  clearHistoryAndOutputs: vi.fn(async () => []),
  deleteHistoryOutput: vi.fn(async () => {}),
  removeHistoryRecord: vi.fn(async () => {}),
}));
vi.mock('../../application/runConversion', () => ({
  prepareSource: mocks.prepareSource,
  runConversion: mocks.runConversion,
}));
vi.mock('../../native/ffmpeg', () => ({
  enginePorts: { listEncoders: mocks.listEncoders, listMuxers: mocks.listMuxers },
  cancelActiveConversion: vi.fn(),
}));
vi.mock('../../native/documentPicker', () => ({ pickSourceFiles: mocks.pickSourceFiles }));
vi.mock('../../native/foregroundService', () => ({
  foregroundPorts: {
    requestPermission: vi.fn(async () => true), show: vi.fn(async () => true), hide: vi.fn(async () => {}),
    onCancel: vi.fn(() => () => {}), onTimeout: vi.fn(() => () => {}),
  },
}));
vi.mock('../../native/jobFiles', () => ({
  clearConversionMarker: vi.fn(async () => {}), markConversionRunning: vi.fn(async () => {}),
  interruptedRecoveryPorts: {
    hasActiveMarker: mocks.hasActiveMarker,
    removePartialOutputs: mocks.removePartialOutputs,
    clearActiveMarker: mocks.clearActiveMarker,
  },
}));
vi.mock('../../native/saveDestination', () => ({ savePorts: {} }));
vi.mock('../../native/subtitlePicker', () => ({ sidecarPorts: {} }));
vi.mock('../../application/extractSubtitles', () => ({ extractSubtitles: vi.fn() }));
vi.mock('../../application/sidecar', () => ({ chooseSidecar: vi.fn() }));
vi.mock('../../application/saveOutput', () => ({ saveOutput: vi.fn() }));

vi.mock('../components/PrimaryButton', async () => {
  const ReactModule = await import('react');
  const { Pressable, Text } = await import('react-native');
  return { PrimaryButton: ({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) =>
    ReactModule.createElement(Pressable, { onPress, disabled, accessibilityRole: 'button', accessibilityLabel: label }, ReactModule.createElement(Text, null, label)) };
});
vi.mock('../components/SecondaryButton', async () => {
  const ReactModule = await import('react');
  const { Pressable, Text } = await import('react-native');
  return { SecondaryButton: ({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) =>
    ReactModule.createElement(Pressable, { onPress, disabled, accessibilityRole: 'button', accessibilityLabel: label }, ReactModule.createElement(Text, null, label)) };
});
vi.mock('../components/QueuePanel', () => ({ QueuePanel: () => null }));
vi.mock('../components/BrandHeader', () => ({ BrandHeader: () => null, BrandMark: () => null }));
vi.mock('../components/Banner', async () => {
  const ReactModule = await import('react');
  return { Banner: (props: Record<string, unknown>) => ReactModule.createElement('Banner', props) };
});
vi.mock('../components/ConfirmDialog', () => ({ ConfirmDialog: () => null }));
vi.mock('../components/ConversionSummary', () => ({ ConversionSummary: () => null }));
vi.mock('../components/PresetSelector', async () => {
  const ReactModule = await import('react');
  return { PresetSelector: ({ selectedId }: { selectedId: string }) => ReactModule.createElement('PresetSelector', { selectedId }) };
});
vi.mock('../components/ProgressPanel', () => ({ ProgressPanel: () => null }));
vi.mock('../components/SavePanel', () => ({ SavePanel: () => null }));
vi.mock('../components/SubtitlePanel', () => ({ SubtitlePanel: () => null }));
vi.mock('../components/SubtitleResultPreview', () => ({ SubtitleResultPreview: () => null }));
vi.mock('../components/VideoPreviewCard', () => ({ VideoPreviewCard: () => null }));

import { ConversionScreen, IntroOverlay } from './ConversionScreen';

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

function button(renderer: TestRenderer.ReactTestRenderer, label: string) {
  return renderer.root.findAll((node) => String(node.type) === 'Pressable' && node.props.accessibilityLabel === label)[0];
}

it('plays the cold Home intro after an effect restart and never replays it on tab return', async () => {
  mocks.pathname = '/';
  mocks.hasActiveMarker.mockResolvedValue(false);
  mocks.listEncoders.mockResolvedValue([]);
  mocks.listMuxers.mockResolvedValue([]);
  const tree = () => <React.StrictMode><ConversionScreen /></React.StrictMode>;
  let renderer!: TestRenderer.ReactTestRenderer;
  await act(async () => { renderer = TestRenderer.create(tree()); });
  expect(renderer.root.findAllByType(IntroOverlay)).toHaveLength(1);
  for (const path of ['/settings', '/']) {
    mocks.pathname = path;
    await act(async () => { renderer.update(tree()); });
    expect(renderer.root.findAllByType(IntroOverlay)).toHaveLength(0);
  }
  act(() => renderer.unmount());
});

describe('ConversionScreen Convert action', () => {
  it('keeps the opening artwork from blocking Home controls while it animates', () => {
    let introRenderer: TestRenderer.ReactTestRenderer;
    act(() => { introRenderer = TestRenderer.create(React.createElement(IntroOverlay, { reducedMotion: true })); });
    const overlay = introRenderer!.root.findAll((node) => String(node.type) === 'View' && node.props.pointerEvents === 'none');
    expect(overlay).toHaveLength(1);
    expect(overlay[0]?.props.accessibilityViewIsModal).toBeUndefined();
    act(() => introRenderer!.unmount());
  });

  let renderer: TestRenderer.ReactTestRenderer;
  let finishConversion: ((result: unknown) => void) | undefined;

  beforeEach(async () => {
    mocks.pathname = '/convert';
    mocks.push.mockClear();
    mocks.hasActiveMarker.mockReset().mockResolvedValue(false);
    mocks.removePartialOutputs.mockReset().mockResolvedValue(undefined);
    mocks.clearActiveMarker.mockReset().mockResolvedValue(undefined);
    mocks.pickSourceFiles.mockReset().mockResolvedValue({
      status: 'picked',
      sources: [{ path: '/cache/input.mp4', name: 'input.mp4', sizeBytes: 1024, mimeType: 'video/mp4' }],
    });
    mocks.listEncoders.mockReset().mockResolvedValue(['h264_mediacodec', 'aac']);
    mocks.listMuxers.mockReset().mockResolvedValue(['gif', 'mp4']);
    mocks.prepareSource.mockReset().mockResolvedValue(undefined);
    mocks.runConversion.mockReset().mockImplementation(() => new Promise((resolve) => { finishConversion = resolve; }));
    await act(async () => { renderer = TestRenderer.create(React.createElement(ConversionScreen)); });
  });

  afterEach(() => { act(() => renderer.unmount()); });

  it('opens a persisted result from Home without requiring an in-memory queue', async () => {
    mocks.historyList.mockResolvedValueOnce([{
      id: 'restored', status: 'completed', outputRelativePath: 'restored/audio.mp3',
      outputName: 'audio.mp3', outputMimeType: 'audio/mpeg', outputSizeBytes: 1024,
    }]);
    mocks.pathname = '/';
    await act(async () => { renderer.update(React.createElement(ConversionScreen)); });
    const result = renderer.root.findAll(node => String(node.type) === 'Pressable' &&
      String(node.props.accessibilityLabel).endsWith('result audio.mp3'))[0];
    expect(result).toBeDefined();
    await act(async () => { result!.props.onPress(); });
    expect(mocks.push).toHaveBeenCalledWith('/results/restored');
  });

  it('selects GIF on Home and leaves the same controller mounted during tab changes', async () => {
    mocks.pathname = '/';
    await act(async () => { renderer.update(React.createElement(ConversionScreen)); });
    await act(async () => { button(renderer, 'Animated GIF')!.props.onPress(); });
    expect(mocks.push).toHaveBeenCalledWith('/convert');
    for (const path of ['/queue', '/convert']) {
      mocks.pathname = path;
      await act(async () => { renderer.update(React.createElement(ConversionScreen)); });
    }
    expect(renderer.root.findAll(node => String(node.type) === 'PresetSelector')[0]?.props.selectedId).toBe('gif');
  });

  it('starts the runner from the visible Convert button and ignores a rapid duplicate tap', async () => {
    await act(async () => { button(renderer, 'Select one or more videos or audio files to convert')?.props.onPress(); });
    const convert = button(renderer, 'Convert to MP4');
    expect(convert).toBeDefined();
    await act(async () => {
      convert?.props.onPress();
      convert?.props.onPress();
    });
    expect(mocks.runConversion).toHaveBeenCalledTimes(1);
    expect(mocks.runConversion).toHaveBeenCalledWith(expect.objectContaining({ source: expect.objectContaining({ name: 'input.mp4' }) }));
    await act(async () => { finishConversion?.({ status: 'done', summary: null, outputPath: '/cache/output.mp4', failure: null }); });
  });

  it('explains shared exports and cache retention in the offline privacy policy', async () => {
    mocks.pathname = '/settings';
    await act(async () => { renderer.update(React.createElement(ConversionScreen)); });
    await act(async () => { button(renderer, 'Privacy policy')?.props.onPress(); });
    const text = renderer.root.findAll(node => String(node.type) === 'Text').map(node => String(node.props.children)).join(' ');
    expect(text).toContain('shared media automatically');
    expect(text).toContain('cache');
    expect(text).toContain('PRIVACY.md');
    await act(async () => { button(renderer, 'Hide privacy policy')?.props.onPress(); });
    expect(button(renderer, 'Privacy policy')).toBeDefined();
  });

  it('opens the complete offline license text from Settings with a scrollable back route', async () => {
    mocks.pathname = '/settings';
    await act(async () => { renderer.update(React.createElement(ConversionScreen)); });

    await act(async () => { button(renderer, 'Third-party notices and licenses')?.props.onPress(); });
    expect(mocks.push).toHaveBeenCalledWith('/notices');

    mocks.pathname = '/notices';
    await act(async () => { renderer.update(React.createElement(ConversionScreen)); });
    const text = renderer.root.findAll((node) => String(node.type) === 'Text')
      .map((node) => String(node.props.children)).join('\n');
    expect(text).toContain('GNU LESSER GENERAL PUBLIC LICENSE');
    expect(text).toContain('Apache License');
    expect(text).toContain('AOMedia Patent License');
      expect(text).toContain('standard-navigation 0.0.5');
      expect(text).toContain('libjpeg-turbo 2.1.5.1');
      expect(text).toContain('PNG Reference Library License');
      expect(text).toContain('LLVM Exceptions to the Apache 2.0 License');
      expect(text).toContain('Fresco 3.7.0');
      expect(text).toContain('React Native Nitro Modules 0.37.1');
      expect(text).toContain('AndroidX DataStore 1.1.7');
      expect(text).toContain('The GIFLIB distribution is Copyright (c) 1997  Eric S. Raymond');
    expect(renderer.root.findAll((node) => String(node.type) === 'ScrollView').length).toBeGreaterThan(0);

    await act(async () => { button(renderer, 'Back to Settings')?.props.onPress(); });
    expect(mocks.replace).toHaveBeenCalledWith('/settings');
  });

  it('routes Home shortcuts to Convert with their matching output mode selected', async () => {
    mocks.pathname = '/';
    await act(async () => { renderer = TestRenderer.create(React.createElement(ConversionScreen)); });
    const audio = button(renderer, 'Extract audio');
    await act(async () => { audio?.props.onPress(); });
    expect(mocks.push).toHaveBeenCalledWith('/convert');
    mocks.pathname = '/convert';
    await act(async () => { renderer.update(React.createElement(ConversionScreen)); });
    expect(renderer.root.findAll((node) => String(node.type) === 'PresetSelector')[0]?.props.selectedId).toBe('mp3');

    mocks.pathname = '/';
    await act(async () => { renderer.update(React.createElement(ConversionScreen)); });
    const video = button(renderer, 'Video conversion');
    await act(async () => { video?.props.onPress(); });
    mocks.pathname = '/convert';
    await act(async () => { renderer.update(React.createElement(ConversionScreen)); });
    expect(renderer.root.findAll((node) => String(node.type) === 'PresetSelector')[0]?.props.selectedId).toBe('mp4');
  });

  it('shows interrupted recovery on Home after cleaning the previous partial output', async () => {
    await act(async () => renderer.unmount());
    mocks.hasActiveMarker.mockResolvedValueOnce(true);
    mocks.removePartialOutputs.mockResolvedValueOnce(true);
    mocks.pathname = '/';

    await act(async () => { renderer = TestRenderer.create(React.createElement(ConversionScreen)); });

    const notice = renderer.root.findAll((node) =>
      String(node.type) === 'Banner' && node.props.title === 'Interrupted conversion')[0];
    expect(notice?.props.message).toContain('partial output was removed');
    expect(mocks.removePartialOutputs).toHaveBeenCalledTimes(1);
    expect(mocks.clearActiveMarker).toHaveBeenCalledTimes(1);
  });
});
