import { useViewerCamera } from '../canvas-panel/useViewerCamera';
import { useAnnotationPageManager } from '../hooks/useAnnotationPageManager';
import { useCanvas } from '../hooks/useCanvas';

export function ViewerControls() {
  const canvas = useCanvas();
  const camera = useViewerCamera();
  const pm = useAnnotationPageManager(canvas?.id);
  const enabled = pm.enabledPageIds.length !== 0;

  const toggleAnnotations = () => {
    if (enabled) {
      pm.availablePageIds.map((id) => pm.setPageDisabled(id));
    } else {
      pm.availablePageIds.map((id) => pm.setPageEnabled(id, { deselectOthers: false }));
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        position: 'absolute',
        top: 20,
        right: 20,
        zIndex: 12,
        background: 'white',
        padding: 4,
        gap: 10,
      }}
    >
      <button onClick={() => camera?.zoomBy(0.5)}>Zoom Out</button>
      <button onClick={() => camera?.zoomBy(2)}>Zoom in</button>
      <button onClick={() => camera?.home()}>Home</button>
      {pm.availablePageIds.length ? (
        <button onClick={toggleAnnotations}>{!enabled ? 'Enable annotations' : 'Disable annotations'}</button>
      ) : null}
    </div>
  );
}

export function SimpleViewerControls() {
  const camera = useViewerCamera();

  return (
    <div className="flex gap-2 absolute top-0 right-0">
      <button type="button" onClick={() => camera?.zoomBy(0.5)}>
        Zoom Out
      </button>
      <button type="button" onClick={() => camera?.zoomBy(2)}>
        Zoom in
      </button>
      <button type="button" onClick={() => camera?.home()}>
        Home
      </button>
    </div>
  );
}
