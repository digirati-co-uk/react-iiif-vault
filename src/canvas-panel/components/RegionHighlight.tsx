import type { BoxStyle, Projection, ResizeConstraint } from '@atlas-viewer/atlas/canvas';
import { ResizeWorldItem } from './ResizeWorldItem';

type RegionHighlightType = Projection & { id: any };

export function RegionHighlight({
  id,
  interactive,
  region,
  onClick,
  onHover,
  onSave,
  constrain,
  aspectRatio,
  maintainAspectRatio,
  disableCardinalControls,
  isEditing,
  style = { backgroundColor: 'rgba(0,0,0,.5)' },
}: {
  id?: string;
  region: RegionHighlightType;
  isEditing: boolean;
  onSave?: (annotation: RegionHighlightType) => void;
  onClick?: (annotation: RegionHighlightType) => void;
  onHover?: (annotation: RegionHighlightType) => void;
  constrain?: ResizeConstraint;
  aspectRatio?: number;
  maintainAspectRatio?: boolean;
  disableCardinalControls?: boolean;
  interactive?: boolean;
  style?: BoxStyle;
}) {
  return (
    <ResizeWorldItem
      id={id}
      x={region.x}
      y={region.y}
      width={region.width}
      aspectRatio={aspectRatio}
      height={region.height}
      resizable={isEditing}
      constrain={constrain}
      onSave={(bounds) => {
        if (isEditing) onSave?.({ id: region.id, ...bounds });
      }}
      maintainAspectRatio={maintainAspectRatio}
      disableCardinalControls={disableCardinalControls}
    >
      <box
        interactive={interactive}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onClick?.(region);
        }}
        relativeStyle
        onMouseEnter={() => {
          onHover?.(region);
        }}
        target={{ x: 0, y: 0, width: region.width, height: region.height }}
        style={style}
      />
    </ResizeWorldItem>
  );
}
