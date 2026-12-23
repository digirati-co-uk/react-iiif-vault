import { Atlas } from '@atlas-viewer/atlas';
import { act, fireEvent, render } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { RegionHighlight } from '../src/canvas-panel/components/RegionHighlight';

test('resizing an aspect-locked region preserves its ID and uses the requested ratio', async () => {
  const save = vi.fn();
  const region = { id: 'a', x: 10, y: 20, width: 100, height: 80 };
  const view = render(
    <Atlas width={200} height={200} renderPreset="static-preset" mode="sketch">
      <RegionHighlight region={region} onSave={save} isEditing maintainAspectRatio aspectRatio={2} />
    </Atlas>
  );
  try {
    const corner = await view.findByTitle('south-east');
    expect(view.queryByTitle('east')).toBeNull();
    expect(corner.firstElementChild?.getAttribute('style')).toContain('12px');
    await act(async () => {
      fireEvent.pointerDown(corner, { pointerId: 1, button: 0, clientX: 110, clientY: 100 });
    });
    await act(async () => {
      fireEvent.pointerUp(window, { pointerId: 1, button: 0, clientX: 130, clientY: 120 });
    });
    expect(save).toHaveBeenCalledTimes(1);
    const saved = save.mock.calls[0][0];
    expect(saved).toMatchObject({ id: 'a', x: 10, y: 20 });
    expect(saved.width).toBeGreaterThan(region.width);
    expect(saved.width / saved.height).toBeCloseTo(2);
  } finally {
    await act(async () => {
      view.unmount();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
});

test('region constraints run in canvas coordinates and cancelled drags never save', async () => {
  const save = vi.fn();
  const region = { id: 'b', x: 10, y: 20, width: 100, height: 80 };
  const view = render(
    <Atlas width={200} height={200} renderPreset="static-preset" mode="sketch">
      <RegionHighlight
        region={region}
        onSave={save}
        isEditing
        constrain={(bounds) => ({ ...bounds, width: Math.min(bounds.width, 115 - bounds.x) })}
      />
    </Atlas>
  );
  try {
    const east = await view.findByTitle('east');
    const pointer = { pointerId: 9, button: 0, clientX: 110, clientY: 60 };
    await act(async () => {
      fireEvent.pointerDown(east, pointer);
      fireEvent.keyDown(window, { key: 'Escape' });
      fireEvent.pointerUp(window, { ...pointer, clientX: 150 });
    });
    expect(save).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.pointerDown(east, pointer);
      fireEvent.pointerUp(window, { ...pointer, clientX: 150 });
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ ...region, width: 105 });
  } finally {
    await act(async () => {
      view.unmount();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
  }
});
