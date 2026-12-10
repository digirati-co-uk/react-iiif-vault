/**
 * Lightweight Presentation 4 viewer entry point.
 *
 * Includes Vault 4, hooks, contexts, CanvasViewer, and rendering strategies
 * as tree-shakeable named exports without pulling in annotation editing
 * (polygon-editor), HighlightAnnotation (@floating-ui/react), or legacy
 * thumbnail components (react-lazy-load-image-component).
 */
export * from './presentation-4-core';

// Lightweight Atlas viewer & context (no createAtlasStore / polygon-editor)
export { CanvasViewer, type ViewerProps } from './canvas-panel/CanvasViewer';
export {
  AtlasStoreReactContext,
  ExistingAtlasStoreProvider,
  getAtlasStoreByName,
  useAtlasStore,
} from './canvas-panel/context/atlas-store-context';
export { useCurrentAnnotationRequest } from './hooks/useCurrentAnnotationRequest';
export type {
  AnnotationRequest,
  AnnotationRequestOptions,
  AtlasStore,
  AtlasStoreEvents,
  CreateAtlasStoreProps,
} from './canvas-panel/context/atlas-store';

// Rendering primitives & strategies (tree-shakeable named exports)
export { Metadata, type MetadataProps } from './components/Metadata';
export * from './canvas-panel/components/RegionHighlight';
export * from './canvas-panel/components/ResizeWorldItem';
export * from './canvas-panel/render/Annotation';
export * from './canvas-panel/render/AnnotationPage';
export * from './canvas-panel/render/CanvasStrategyProvider';
export * from './canvas-panel/render/CanvasWorldObject';
export * from './canvas-panel/render/ThumbnailFallbackImage';
export * from './canvas-panel/strategy/3dModelStrategy';
export * from './canvas-panel/strategy/AccompanyingCanvas';
export * from './canvas-panel/strategy/AnnotationStrategy';
export * from './canvas-panel/strategy/AudioStrategy';
export * from './canvas-panel/strategy/ComplexTimelineStrategy';
export * from './canvas-panel/strategy/EmptyStrategy';
export * from './canvas-panel/strategy/ImageStrategy';
export * from './canvas-panel/strategy/TextualContentStrategy';
export * from './canvas-panel/strategy/VideoStrategy';
export * from './canvas-panel/strategy/YouTubeStrategy';
