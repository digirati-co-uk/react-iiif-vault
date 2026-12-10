import React, { useContext } from 'react';
import { ImageServiceLoader } from '@iiif/helpers/image-service';

export const defaultImageServiceLoader = new ImageServiceLoader();
export const ImageServiceLoaderContext = React.createContext<ImageServiceLoader>(defaultImageServiceLoader);

export function useImageServiceLoader() {
  return useContext(ImageServiceLoaderContext);
}
