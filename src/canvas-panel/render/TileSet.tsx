import type { CompositeResourceProps } from '@atlas-viewer/atlas';
import { planImageLevels } from '@atlas-viewer/atlas/iiif';
import { isImageServiceLevel } from '@iiif/parser/image-3';
import type { ImageService } from '@iiif/parser/presentation-3/types';
import type React from 'react';
import type { ImageOptions } from '../scene/types';
import { type ReactNode, useMemo } from 'react';

export const TileSet: React.FC<ImageOptions & {
  tiles: {
    id: string;
    width: number;
    height: number;
    thumbnail?: { id: string; width: number; height: number };
    imageService: ImageService;
  };
  x?: number;
  y?: number;
  width: number;
  height: number;
  rotation?: number;
  crop?: any;
  children?: ReactNode;
  enableThumbnail?: boolean;
  enableSizes?: boolean;
  format?: string;
  onClick?: (e: any) => void;
  renderOptions?: CompositeResourceProps;
}> = (props) => {
  const format = props.format || 'jpg';
  const scale = props.width / (props.crop?.width || props.tiles.width);
  const { imageService, width, height } = props.tiles;
  const { base, tiles, sizes, fallback, version3 } = useMemo(() => {
    // Only infer region support when the service declares level 2.
    const service = { ...imageService, width, height };
    if (!service.tiles?.length && isImageServiceLevel(2, service)) {
      const side = Math.floor(Math.min(256, service.maxWidth ?? Infinity, service.maxHeight ?? Infinity,
        Math.sqrt(service.maxArea ?? Infinity)));
      if (side > 0 && Number.isFinite(Math.max(width, height))) {
        const scaleFactors = [1];
        while (side * scaleFactors[scaleFactors.length - 1] < Math.max(width, height)) {
          scaleFactors.push(scaleFactors[scaleFactors.length - 1] * 2);
        }
        service.tiles = [{ width: side, height: side, scaleFactors }];
      }
    }
    return planImageLevels(service, { format, includeSizes: props.enableSizes });
  }, [imageService, width, height, format, props.enableSizes]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Not dom.
    <world-object
      rotation={props.rotation}
      key={props.tiles.imageService.id}
      scale={scale}
      height={props.crop?.height || props.tiles.height}
      width={props.crop?.width || props.tiles.width}
      x={props.x}
      y={props.y}
      onClick={props.onClick}
    >
      <composite-image
        key={props.tiles.imageService.id}
        id={props.tiles.imageService.id}
        width={props.crop?.width || props.tiles.width}
        height={props.crop?.height || props.tiles.height}
        crop={props.crop}
        renderOptions={props.renderOptions || (props.style?.opacity !== undefined && props.style.opacity !== 1
          ? { renderLayers: 1, renderSmallestFallback: false }
          : props.isStatic ? { renderLayers: 1, renderSmallestFallback: true } : undefined)}
      >
        {props.enableThumbnail && props.tiles.thumbnail ? (
          <world-image
            priority
            {...{ style: props.style }}
            uri={props.tiles.thumbnail.id}
            target={{ width: props.tiles.width, height: props.tiles.height }}
            display={{
              width: props.tiles.thumbnail.width,
              height: props.tiles.thumbnail.height,
            }}
            crop={props.crop}
          />
        ) : null}
        {sizes.map(({ uri, display }) => (
          <world-image key={uri} {...{ style: props.style }} uri={uri}
            target={{ width, height }} display={display} crop={props.crop} />
        ))}
        {fallback && !props.imageCandidates?.length && (
          <world-image {...{ style: props.style }} uri={fallback}
            target={{ width, height }} display={{ width, height }} crop={props.crop} />
        )}
        {props.imageCandidates?.map((candidate) => (
          <world-image key={candidate.id} priority {...{ style: props.style }} uri={candidate.id}
            target={{ width: props.tiles.width, height: props.tiles.height }}
            display={{ width: candidate.width, height: candidate.height }} crop={props.crop} />
        ))}
        {props.children}
        {tiles.map(({ tile, factor }) => (
          <tiled-image
            key={`${base}-tile-${factor}-${tile.width}x${tile.height || tile.width}`}
            uri={base}
            display={{ width, height }}
            {...{ style: props.style }}
            useFloorCalc={props.useFloorCalc}
            format={format}
            tile={tile}
            scaleFactor={factor}
            crop={props.crop}
            version3={version3}
          />
        ))}
      </composite-image>
    </world-object>
  );
};
