// @vitest-environment happy-dom
import type { Runtime } from '@atlas-viewer/atlas';
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';
import { createStore, type StoreApi } from 'zustand';
import type { AtlasStore } from '../src/canvas-panel/context/atlas-store';
import { useInternalSetCanvasViewports } from '../src/hooks/useInternalSetCanvasViewports';

type Layout = Pick<AtlasStore, 'canvasRelativePositions' | 'canvasViewports'>;
let store: StoreApi<Layout>;
const viewer = { sequence: [[0, 1], [1], []], currentSequenceIndex: 0, items: [{ id: 'a' }, { id: 'b' }] };
vi.mock('../src/viewers/SimpleViewerContext', () => ({ useSimpleViewer: () => viewer }));
vi.mock('../src/hooks/useCanvas', () => ({ useCanvas: () => viewer.items[0] }));
vi.mock('../src/canvas-panel/context/atlas-store-context', () => ({ useAtlasStore: () => store }));

const pages = {
  a: { x: 0, y: 10, width: 100, height: 90 },
  b: { x: 110, y: 20, width: 100, height: 100 },
};

function setup(time?: number) {
  store = createStore<Layout>(() => ({ canvasRelativePositions: pages, canvasViewports: {} }));
  const writes = vi.fn();
  store.subscribe((next, prev) => {
    if (next.canvasViewports !== prev.canvasViewports) writes(next.canvasViewports);
  });
  const listeners = new Set<() => void>();
  const bounds = [1, 60, 15, 160, 110];
  const runtime = {
    getVisibleWorldBounds: () => bounds,
    addViewportChangeListener: (fn: () => void) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    onDispose: (fn: () => void) => fn,
  };
  const hook = renderHook(() => useInternalSetCanvasViewports(runtime as unknown as Runtime, time));
  return { ...hook, bounds, writes, listeners, renderFrame: () => listeners.forEach((fn) => fn()) };
}

afterEach(() => {
  cleanup();
  viewer.currentSequenceIndex = 0;
  vi.useRealTimers();
});

test('publishes one clipped spread, reuses unchanged pages and removes invisible ones', () => {
  const { writes, bounds, renderFrame } = setup();
  const initial = store.getState().canvasViewports;
  expect(writes).toHaveBeenCalledTimes(1);
  expect(initial).toEqual({
    a: { x: 60, y: 5, width: 40, height: 85 },
    b: { x: 0, y: 0, width: 50, height: 90 },
  });
  renderFrame();
  expect(writes).toHaveBeenCalledTimes(1);
  bounds[1] = 100;
  renderFrame();
  expect(store.getState().canvasViewports).toEqual({ b: initial.b });
  expect(store.getState().canvasViewports.b).toBe(initial.b);
  expect(Object.keys(initial)).toEqual(['a', 'b']);
  bounds[1] = 210;
  bounds[3] = 310;
  renderFrame();
  expect(store.getState().canvasViewports).toEqual({});
});

test('responds to page turns, single-canvas fallback and layout changes with a stationary camera', () => {
  const { rerender } = setup();
  viewer.currentSequenceIndex = 1;
  rerender();
  expect(Object.keys(store.getState().canvasViewports)).toEqual(['b']);
  viewer.currentSequenceIndex = 2;
  rerender();
  expect(Object.keys(store.getState().canvasViewports)).toEqual(['a']);
  store.setState({ canvasRelativePositions: {} });
  expect(store.getState().canvasViewports).toEqual({});
  store.setState({ canvasRelativePositions: pages });
  expect(Object.keys(store.getState().canvasViewports)).toEqual(['a']);
});

test('batches changes only while active and cancels outstanding work on unmount', () => {
  vi.useFakeTimers();
  const { writes, bounds, renderFrame, listeners, unmount } = setup(100);
  expect(vi.getTimerCount()).toBe(0);
  bounds[1] = 70;
  renderFrame();
  bounds[1] = 80;
  renderFrame();
  expect(writes).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(100);
  expect(store.getState().canvasViewports.a.x).toBe(80);
  expect(vi.getTimerCount()).toBe(0);
  renderFrame();
  unmount();
  store.setState({ canvasRelativePositions: {} });
  expect(listeners.size).toBe(0);
  expect(vi.getTimerCount()).toBe(0);
});

test('disabled tracking neither subscribes nor starts a timer', () => {
  vi.useFakeTimers();
  const { listeners, writes } = setup(-1);
  store.setState({ canvasRelativePositions: {} });
  expect(writes).not.toHaveBeenCalled();
  expect(listeners.size).toBe(0);
  expect(vi.getTimerCount()).toBe(0);
});
