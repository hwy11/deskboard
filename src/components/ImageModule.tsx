import type { ImageModule as ImageModuleConfig } from '../core/types';

interface ImageModuleProps {
  module: ImageModuleConfig;
}

export function ImageModule({ module }: ImageModuleProps) {
  return (
    <img
      className="image-module"
      src={module.source}
      alt={module.title}
      style={{ objectFit: module.fit }}
    />
  );
}
