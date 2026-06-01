export type ModuleSizeHint = 'small' | 'medium' | 'large' | 'wide';

export interface LayoutHint {
  size?: ModuleSizeHint;
  priority?: number;
  aspect_ratio?: number;
}

export interface BoardMeta {
  title: string;
  accent: string;
  appearance: 'glass-light';
}

interface BaseModule {
  id: string;
  type: 'text' | 'todo' | 'image' | 'quote';
  title: string;
  layout_hint?: LayoutHint;
}

export interface TextModule extends BaseModule {
  type: 'text';
  content: string;
}

export interface TodoItem {
  id: string;
  text: string;
}

export interface TodoGroup {
  id: string;
  name: string;
  items: TodoItem[];
}

export interface TodoModule extends BaseModule {
  type: 'todo';
  groups: TodoGroup[];
}

export interface ImageModule extends BaseModule {
  type: 'image';
  source: string;
  fit: 'contain' | 'cover';
}

export interface QuoteItem {
  text: string;
  author?: string;
}

export interface QuoteModule extends BaseModule {
  type: 'quote';
  items: QuoteItem[];
}

export type BoardModule = TextModule | TodoModule | ImageModule | QuoteModule;

export interface BoardConfig {
  version: 2;
  board: BoardMeta;
  modules: BoardModule[];
}
