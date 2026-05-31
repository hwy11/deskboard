import yaml from 'js-yaml';

import type { BoardConfig, BoardModule, LayoutHint, ModuleSizeHint } from './types';

function assertObject(value: unknown, label: string): asserts value is Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} must be an object`);
  }
}

function readString(value: unknown, label: string): string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`${label} is required`);
  }
  return value;
}

function readOptionalNumber(value: unknown, label: string): number | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new Error(`${label} must be a number`);
  }
  return value;
}

function normalizeLayoutHint(value: unknown): LayoutHint | undefined {
  if (value === undefined) return undefined;
  assertObject(value, 'layout_hint');

  const size = value.size;
  if (size !== undefined && !['small', 'medium', 'large', 'wide'].includes(String(size))) {
    throw new Error('layout_hint.size must be small, medium, large, or wide');
  }

  return {
    size: size as ModuleSizeHint | undefined,
    priority: readOptionalNumber(value.priority, 'layout_hint.priority'),
    aspect_ratio: readOptionalNumber(value.aspect_ratio, 'layout_hint.aspect_ratio'),
  };
}

function normalizeModule(raw: unknown): BoardModule {
  assertObject(raw, 'module');
  const id = readString(raw.id, 'module.id');
  const title = readString(raw.title, `module "${id}".title`);
  const layout_hint = normalizeLayoutHint(raw.layout_hint);

  switch (raw.type) {
    case 'text':
      return {
        id,
        type: 'text',
        title,
        content: readString(raw.content, `module "${id}".content`),
        ...(layout_hint ? { layout_hint } : {}),
      };
    case 'todo': {
      if (!Array.isArray(raw.groups)) {
        throw new Error(`module "${id}".groups must be an array`);
      }

      return {
        id,
        type: 'todo',
        title,
        groups: raw.groups.map((group) => {
          assertObject(group, `todo group in "${id}"`);
          const groupId = readString(group.id, `Todo group in "${id}" is missing id`);
          if (!Array.isArray(group.items)) {
            throw new Error(`Todo group "${groupId}".items must be an array`);
          }
          return {
            id: groupId,
            name: readString(group.name, `Todo group "${groupId}".name`),
            items: group.items.map((item) => {
              assertObject(item, `todo item in "${groupId}"`);
              return {
                id: readString(item.id, `Todo item in group "${groupId}" is missing id`),
                text: readString(item.text, `Todo item in group "${groupId}" is missing text`),
              };
            }),
          };
        }),
        ...(layout_hint ? { layout_hint } : {}),
      };
    }
    case 'image': {
      const fit = raw.fit ?? 'contain';
      if (fit !== 'contain' && fit !== 'cover') {
        throw new Error(`module "${id}".fit must be contain or cover`);
      }
      return {
        id,
        type: 'image',
        title,
        source: readString(raw.source, `module "${id}".source`),
        fit,
        ...(layout_hint ? { layout_hint } : {}),
      };
    }
    case 'quote':
      if (!Array.isArray(raw.items)) {
        throw new Error(`module "${id}".items must be an array`);
      }
      return {
        id,
        type: 'quote',
        title,
        items: raw.items.map((item) => {
          assertObject(item, `quote item in "${id}"`);
          return {
            text: readString(item.text, `quote item in "${id}".text`),
            author: typeof item.author === 'string' ? item.author : undefined,
          };
        }),
        ...(layout_hint ? { layout_hint } : {}),
      };
    default:
      throw new Error(`Unsupported module type "${String(raw.type)}"`);
  }
}

export function parseBoardYaml(source: string): BoardConfig {
  const raw = yaml.load(source);
  assertObject(raw, 'deskboard.yaml');

  if (raw.version !== 2) {
    throw new Error('deskboard.yaml version must be 2');
  }

  assertObject(raw.board, 'board');
  if (!Array.isArray(raw.modules)) {
    throw new Error('modules must be an array');
  }

  const modules = raw.modules.map(normalizeModule);
  const seen = new Set<string>();
  for (const module of modules) {
    if (seen.has(module.id)) {
      throw new Error(`Duplicate module id "${module.id}"`);
    }
    seen.add(module.id);
  }

  return {
    version: 2,
    board: {
      title: readString(raw.board.title, 'board.title'),
      accent: typeof raw.board.accent === 'string' ? raw.board.accent : '#9B8B6E',
      appearance: 'glass-light',
    },
    modules,
  };
}
