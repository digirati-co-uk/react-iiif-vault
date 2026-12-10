import { ImageServiceLoader } from '@iiif/helpers/image-service';
import type { ImageService } from '@iiif/parser/presentation-3/types';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { expect, test, vi } from 'vitest';
import { ContextBridge, useContextBridge } from '../src/context/ContextBridge';
import { ImageServiceLoaderContext } from '../src/context/ImageServiceLoaderContext';
import { useLoadImageServiceFn } from '../src/context/ImageServicesContext';

test('image service hooks reuse the provided loader across the canvas bridge and keep separate loaders isolated', async () => {
  const service: ImageService = { id: 'https://example.org/iiif/image', type: 'ImageService3', profile: 'level1' };
  const left = new ImageServiceLoader();
  const right = new ImageServiceLoader();
  const loadLeft = vi.spyOn(left, 'loadService').mockResolvedValue({ ...service, width: 100, height: 200 });
  const loadRight = vi.spyOn(right, 'loadService').mockResolvedValue({ ...service, width: 300, height: 400 });

  function Bridge({ children }: { children: ReactNode }) {
    const captured = useContextBridge();
    return (
      <ImageServiceLoaderContext.Provider value={right}>
        <ContextBridge bridge={captured}>{children}</ContextBridge>
      </ImageServiceLoaderContext.Provider>
    );
  }

  const bridged = renderHook(useLoadImageServiceFn, {
    wrapper: ({ children }) => (
      <ImageServiceLoaderContext.Provider value={left}>
        <Bridge>{children}</Bridge>
      </ImageServiceLoaderContext.Provider>
    ),
  });
  const direct = renderHook(useLoadImageServiceFn, {
    wrapper: ({ children }) => (
      <ImageServiceLoaderContext.Provider value={left}>{children}</ImageServiceLoaderContext.Provider>
    ),
  });
  const separate = renderHook(useLoadImageServiceFn, {
    wrapper: ({ children }) => (
      <ImageServiceLoaderContext.Provider value={right}>{children}</ImageServiceLoaderContext.Provider>
    ),
  });

  await act(async () => {
    const results = await Promise.all([
      bridged.result.current(service),
      direct.result.current(service),
      separate.result.current(service),
    ]);
    expect(results.map((result) => result?.width)).toEqual([100, 100, 300]);
  });
  expect(loadLeft).toHaveBeenCalledTimes(1);
  expect(loadRight).toHaveBeenCalledTimes(1);
});
