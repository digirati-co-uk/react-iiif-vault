import type { Runtime } from '@atlas-viewer/atlas';
import { useEffect, useMemo } from 'react';
import type { AtlasStore } from '../canvas-panel/context/atlas-store';
import { useAtlasStore } from '../canvas-panel/context/atlas-store-context';
import { useSimpleViewer } from '../viewers/SimpleViewerContext';
import { useCanvas } from './useCanvas';

/** Follow rendered frames by default. A positive timeout batches changes, -1 disables tracking. */
export function useInternalSetCanvasViewports(runtime?: Runtime, time = 0) {
  const { currentSequenceIndex, sequence, items } = useSimpleViewer();
  const canvasId = useCanvas()?.id;
  const currentCanvases = useMemo(() => {
    const currentSequence = sequence[currentSequenceIndex];
    if (!currentSequence?.length) return canvasId ? [canvasId] : [];
    return currentSequence.map((idx) => items[idx]?.id);
  }, [sequence, currentSequenceIndex, canvasId, items]);
  const store = useAtlasStore();

  useEffect(() => {
    if (!runtime || time === -1) return;

    const publish = () => {
      // Match Atlas tile selection, including the conservative bounds of rotated views.
      const [, left, top, right, bottom] = runtime.getVisibleWorldBounds();
      const { canvasRelativePositions, canvasViewports: previous } = store.getState();
      const next: AtlasStore['canvasViewports'] = {};
      let changed = false;
      for (const id of currentCanvases) {
        const position = canvasRelativePositions[id];
        if (!position) continue;
        const x = Math.max(0, left - position.x);
        const y = Math.max(0, top - position.y);
        const width = Math.min(position.width, right - position.x) - x;
        const height = Math.min(position.height, bottom - position.y) - y;
        if (width <= 0 || height <= 0) continue;

        const old = previous[id];
        if (old && old.x === x && old.y === y && old.width === width && old.height === height) {
          next[id] = old;
        } else {
          next[id] = { x, y, width, height };
          changed = true;
        }
      }
      if (changed || Object.keys(next).length !== Object.keys(previous).length) {
        store.setState({ canvasViewports: next });
      }
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    const schedule = () => {
      if (time <= 0) return publish();
      if (timer === undefined) {
        timer = setTimeout(() => {
          timer = undefined;
          publish();
        }, time);
      }
    };

    publish();
    const unsubscribeViewport = runtime.addViewportChangeListener(schedule);
    const unsubscribeLayout = store.subscribe((state, previous) => {
      if (state.canvasRelativePositions !== previous.canvasRelativePositions) schedule();
    });
    return runtime.onDispose(() => {
      unsubscribeViewport();
      unsubscribeLayout();
      clearTimeout(timer);
    });
  }, [currentCanvases, runtime, store, time]);
}
