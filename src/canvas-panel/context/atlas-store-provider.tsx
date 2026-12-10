import { useContext, useMemo } from 'react';
import type { StoreApi } from 'zustand';
import { useEmitter } from '../../hooks/useEvent';
import { type AtlasStore, type AtlasStoreEvents, createAtlasStore, type CreateAtlasStoreProps } from './atlas-store';
import {
  AtlasStoreReactContext,
  ExistingAtlasStoreProvider,
  getAtlasStoreByName,
  useAtlasStore,
} from './atlas-store-context';

export { AtlasStoreReactContext, ExistingAtlasStoreProvider, getAtlasStoreByName, useAtlasStore };

export function AtlasStoreProvider({
  children,
  name = 'atlas',
  existing,
  atlasStoreConfig,
}: {
  name?: string;
  children: React.ReactNode;
  existing?: StoreApi<AtlasStore>;
  atlasStoreConfig?: Partial<CreateAtlasStoreProps>;
}) {
  const emitter = useEmitter<AtlasStoreEvents>();
  const existingValue = useContext(AtlasStoreReactContext);

  const value = useMemo(() => {
    return existing || existingValue || createAtlasStore({ events: emitter, ...(atlasStoreConfig || {}) });
  }, [emitter, existing, existingValue]);

  return (
    <ExistingAtlasStoreProvider name={name} existing={value}>
      {children}
    </ExistingAtlasStoreProvider>
  );
}
