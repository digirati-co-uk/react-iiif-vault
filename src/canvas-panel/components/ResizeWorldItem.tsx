import { ResizeWorldItem as AtlasResizeWorldItem } from '@atlas-viewer/atlas/canvas';
import type { ComponentProps } from 'react';

// Keep Vault's larger aspect-locked handles while sharing Atlas's pointer and keyboard handling.
export function ResizeWorldItem({
  maintainAspectRatio,
  handleSize = maintainAspectRatio ? 12 : 8,
  ...props
}: ComponentProps<typeof AtlasResizeWorldItem>) {
  return <AtlasResizeWorldItem {...props} maintainAspectRatio={maintainAspectRatio} handleSize={handleSize} />;
}
