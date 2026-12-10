import { useMemo } from 'react';
import { ViewerIdentifierProvider } from '../context/ViewerIdentifierContext';
import { AtlasStoreProvider, useAtlasStore } from './context/atlas-store-provider';
import { ViewerOuter, type ViewerProps } from './CanvasViewer';

export function Viewer(props: ViewerProps) {
  const existingAtlas = useAtlasStore();
  const identifier = useMemo(() => props.name || Math.random().toString(36).substring(2, 9), [props.name]);

  return (
    <ViewerIdentifierProvider identifier={identifier}>
      <AtlasStoreProvider name={props.name} existing={existingAtlas}>
        <ViewerOuter {...props} />
      </AtlasStoreProvider>
    </ViewerIdentifierProvider>
  );
}
