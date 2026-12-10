import { ModeContext } from '@atlas-viewer/atlas/canvas';
import { createContext, useContext, useEffect } from 'react';
import type { StoreApi } from 'zustand';
import { useStore } from 'zustand';
import type { AtlasStore } from './atlas-store';

export const AtlasStoreReactContext = createContext<StoreApi<AtlasStore> | null>(null);

export function useAtlasStore() {
  return useContext(AtlasStoreReactContext) as StoreApi<AtlasStore>;
}

export const globalAtlasStores: Record<string, StoreApi<AtlasStore>> = {};

export function getAtlasStoreByName(name = 'atlas') {
  return globalAtlasStores[name]?.getState();
}

export function ExistingAtlasStoreProvider({
  children,
  name = 'atlas',
  existing,
}: {
  name?: string;
  children: React.ReactNode;
  existing: StoreApi<AtlasStore>;
}) {
  const mode = useStore(existing, (v) => v.mode);

  useEffect(() => {
    const nameToCheck = name;
    if (nameToCheck) {
      globalAtlasStores[nameToCheck] = existing;
    }
    return () => {
      if (nameToCheck) {
        delete globalAtlasStores[nameToCheck];
      }
    };
  }, [existing, name]);

  return (
    <AtlasStoreReactContext.Provider value={existing}>
      <ModeContext.Provider value={mode || 'explore'}>{children}</ModeContext.Provider>
    </AtlasStoreReactContext.Provider>
  );
}
