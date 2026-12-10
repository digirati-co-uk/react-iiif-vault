import React, { type Context, type ReactNode, useContext, useMemo } from 'react';
import { AtlasStoreReactContext } from '../canvas-panel/context/atlas-store-context';
import { SimpleViewerReactContext } from '../viewers/SimpleViewerContext';
import { AuthRContext } from './AuthContext';
import { ReactEventContext } from './EventContext';
import { ImageServiceLoaderContext, useImageServiceLoader } from './ImageServiceLoaderContext';
import { ResourceReactContext } from './ResourceContext';
import { SearchReactContext } from './SearchContext';
import { StrategyReactContext } from './StrategyContext';
import { ReactVaultContext, VaultProvider } from './VaultContext';
import { ViewerIdentifierReactContext } from './ViewerIdentifierContext';
import { VisibleCanvasReactContext } from './VisibleCanvasContext';
import { ReactEmitterContext } from '../hooks/useEvent';

const ContextBridgeReactContext = React.createContext<Record<string, Context<any>>>({});

export function useCustomContextBridge() {
  const custom = useContext(ContextBridgeReactContext);
  const keys = Object.keys(custom);
  const bridge: Record<string, { value: any; Provider: React.Provider<any> }> = {};

  for (const key of keys) {
    if (custom[key].Provider as any) {
      bridge[key] = {
        value: useContext(custom[key]),
        Provider: custom[key].Provider,
      };
    }
  }

  return bridge;
}

export function CustomContextBridge(
  props: Record<string, { value: any; Provider: React.Provider<any> }> & { children: React.ReactNode }
) {
  const keys = Object.keys(props);
  let toReturn = props.children;

  for (const key of keys) {
    if (key === 'children') continue;
    const { value, Provider } = props[key];
    toReturn = <Provider value={value}>{toReturn}</Provider>;
  }

  return toReturn;
}

export function CustomContextBridgeProvider(props: {
  providers: Record<string, Context<any>>;
  children: React.ReactNode;
}) {
  const existing = useContext(ContextBridgeReactContext);
  const newValue = useMemo(() => {
    return {
      ...existing,
      ...props.providers,
    };
  }, [props.providers]);

  return <ContextBridgeReactContext.Provider value={newValue}>{props.children}</ContextBridgeReactContext.Provider>;
}

export function useContextBridge() {
  return {
    VaultContext: useContext(ReactVaultContext),
    ImageServiceLoader: useImageServiceLoader(),
    ResourceContext: useContext(ResourceReactContext),
    SimpleViewerReactContext: useContext(SimpleViewerReactContext),
    VisibleCanvasReactContext: useContext(VisibleCanvasReactContext),
    AuthRContext: useContext(AuthRContext),
    SearchReactContext: useContext(SearchReactContext),
    ReactEventContext: useContext(ReactEventContext),
    ReactEmitterContext: useContext(ReactEmitterContext),
    ContextBridgeReactContext: useContext(ContextBridgeReactContext),
    StrategyReactContext: useContext(StrategyReactContext),
    AtlasStoreReactContext: useContext(AtlasStoreReactContext),
    ViewerIdentifierContext: useContext(ViewerIdentifierReactContext),
  };
}

type CapturedContexts = ReturnType<typeof useContextBridge>;

export function ContextBridge(props: {
  bridge: Omit<CapturedContexts, 'ImageServiceLoader'> & Partial<Pick<CapturedContexts, 'ImageServiceLoader'>>;
  custom?: ReturnType<typeof useCustomContextBridge>;
  children: ReactNode;
}) {
  const inheritedLoader = useImageServiceLoader();
  return (
    <VaultProvider vault={props.bridge.VaultContext.vault || undefined} resources={props.bridge.ResourceContext}>
      <VisibleCanvasReactContext.Provider value={props.bridge.VisibleCanvasReactContext}>
        <SimpleViewerReactContext.Provider value={props.bridge.SimpleViewerReactContext}>
          <ReactEventContext.Provider value={props.bridge.ReactEventContext}>
            <ReactEmitterContext.Provider value={props.bridge.ReactEmitterContext}>
              <AtlasStoreReactContext.Provider value={props.bridge.AtlasStoreReactContext}>
                <AuthRContext.Provider value={props.bridge.AuthRContext}>
                  <SearchReactContext.Provider value={props.bridge.SearchReactContext}>
                    <ViewerIdentifierReactContext.Provider value={props.bridge.ViewerIdentifierContext}>
                      <ContextBridgeReactContext.Provider value={props.bridge.ContextBridgeReactContext}>
                        <StrategyReactContext.Provider value={props.bridge.StrategyReactContext}>
                          <ImageServiceLoaderContext.Provider value={props.bridge.ImageServiceLoader ?? inheritedLoader}>
                            {props.custom ? (
                              <CustomContextBridge {...props.custom}>{props.children as any}</CustomContextBridge>
                            ) : (
                              props.children
                            )}
                          </ImageServiceLoaderContext.Provider>
                        </StrategyReactContext.Provider>
                      </ContextBridgeReactContext.Provider>
                    </ViewerIdentifierReactContext.Provider>
                  </SearchReactContext.Provider>
                </AuthRContext.Provider>
              </AtlasStoreReactContext.Provider>
            </ReactEmitterContext.Provider>
          </ReactEventContext.Provider>
        </SimpleViewerReactContext.Provider>
      </VisibleCanvasReactContext.Provider>
    </VaultProvider>
  );
}
