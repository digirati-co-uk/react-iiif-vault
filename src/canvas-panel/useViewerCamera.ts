import { useStore } from 'zustand';
import { useAtlasStore } from './context/atlas-store-context';

/** Current mounted camera inside a viewer provider. Null while switching viewers. */
export function useViewerCamera() {
  return useStore(useAtlasStore(), (state) => state.camera);
}
