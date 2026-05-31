import { marked } from 'marked';

import type { TextModule as TextModuleConfig } from '../core/types';

interface TextModuleProps {
  module: TextModuleConfig;
}

export function TextModule({ module }: TextModuleProps) {
  return (
    <div
      className="markdown-body"
      dangerouslySetInnerHTML={{ __html: marked.parse(module.content) }}
    />
  );
}
