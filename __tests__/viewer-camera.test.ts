import type { Runtime } from '@atlas-viewer/atlas';
import mitt from 'mitt';
import { expect, test, vi } from 'vitest';
import { type AtlasStoreEvents, createAtlasStore } from '../src/canvas-panel/context/atlas-store';

test('viewer camera follows runtime replacement and releases each listener once', () => {
  const events = mitt<AtlasStoreEvents>();
  const store = createAtlasStore({ events });
  const state = store.getState;
  events.on('atlas.ready', ({ runtime }) => {
    expect(state().runtime).toBe(runtime);
    expect(state().camera).toBeTruthy();
  });
  function mount() {
    const unsubscribe = vi.fn();
    let dispose = () => {};
    const runtime = {
      getScaleFactor: () => 1,
      addViewportChangeListener: () => unsubscribe,
      onDispose(fn: () => void) {
        let active = true;
        dispose = () => {
          if (active) fn();
          active = false;
        };
        return dispose;
      },
    } as unknown as Runtime;
    state().setAtlasRuntime(runtime);
    return { dispose, unsubscribe, runtime };
  }
  const first = mount();
  const camera = state().camera;
  state().setAtlasRuntime(first.runtime);
  expect(state().camera).toBe(camera);
  const second = mount();
  first.dispose();
  expect(first.unsubscribe).toHaveBeenCalledTimes(1);
  expect(state().camera).not.toBe(camera);
  expect(state().runtime).toBe(second.runtime);
  second.dispose();
  state().clearAtlasRuntime();
  expect(second.unsubscribe).toHaveBeenCalledTimes(1);
  expect(state().camera).toBeNull();
  expect(state().runtime).toBeNull();
});
