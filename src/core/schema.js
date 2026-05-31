export const deskboardSchema = {
  $schema: 'https://json-schema.org/draft/2020-12/schema',
  $id: 'https://deskboard.local/schema.json',
  title: 'Deskboard Phase One Config',
  type: 'object',
  additionalProperties: false,
  required: ['meta', 'layout', 'modules', 'behavior'],
  properties: {
    meta: {
      type: 'object',
      additionalProperties: false,
      required: ['template'],
      properties: {
        template: { type: 'string', enum: ['grid', 'elegant'] },
        theme: { type: 'string', enum: ['light', 'dark', 'auto'] },
        font: { type: 'string' },
        accent_color: { type: 'string' },
      },
    },
    banner: {
      type: 'object',
      additionalProperties: false,
      properties: {
        enabled: { type: 'boolean' },
        title: { type: 'string' },
        subtitle: { type: 'string' },
        motto: { type: 'string' },
      },
    },
    layout: {
      oneOf: [
        {
          $ref: '#/$defs/layoutConfig',
        },
        {
          type: 'object',
          additionalProperties: false,
          properties: {
            desktop: {
              $ref: '#/$defs/layoutConfig',
            },
            overlay: {
              $ref: '#/$defs/layoutConfig',
            },
          },
        },
      ],
    },
    modules: {
      type: 'object',
      minProperties: 1,
      additionalProperties: {
        oneOf: [
          { $ref: '#/$defs/textModule' },
          { $ref: '#/$defs/todoModule' },
          { $ref: '#/$defs/quoteModule' },
        ],
      },
    },
    behavior: {
      type: 'object',
      additionalProperties: false,
      required: ['show_on_desktop', 'opacity', 'position', 'size'],
      properties: {
        hotkey: { type: 'string' },
        show_on_desktop: { type: 'boolean' },
        opacity: { type: 'number', minimum: 0, maximum: 1 },
        position: {
          type: 'string',
          enum: ['center', 'left', 'right', 'fullscreen'],
        },
        size: {
          type: 'object',
          additionalProperties: false,
          required: ['width', 'height'],
          properties: {
            width: { type: 'integer', minimum: 320 },
            height: { type: 'integer', minimum: 240 },
          },
        },
      },
    },
  },
  $defs: {
    layoutConfig: {
      type: 'object',
      additionalProperties: false,
      required: ['columns', 'gap', 'cells'],
      properties: {
        columns: { type: 'integer', minimum: 1 },
        gap: { type: 'integer', minimum: 0 },
        cells: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['module', 'col'],
            properties: {
              module: { type: 'string' },
              col: {
                oneOf: [
                  { type: 'integer', minimum: 1 },
                  { type: 'string' },
                ],
              },
              row: {
                oneOf: [
                  { type: 'integer', minimum: 1 },
                  { type: 'string' },
                ],
              },
            },
          },
        },
      },
    },
    moduleBase: {
      type: 'object',
      required: ['type', 'title'],
      properties: {
        type: { type: 'string', enum: ['text', 'todo', 'quote'] },
        title: { type: 'string' },
        icon: { type: 'string' },
      },
    },
    textModule: {
      allOf: [
        { $ref: '#/$defs/moduleBase' },
        {
          type: 'object',
          properties: {
            type: { const: 'text' },
            short: { type: 'string' },
            full: { type: 'string' },
            content: {
              oneOf: [
                { type: 'string' },
                { type: 'array', items: { type: 'string' } },
              ],
            },
          },
        },
      ],
    },
    todoModule: {
      allOf: [
        { $ref: '#/$defs/moduleBase' },
        {
          type: 'object',
          required: ['groups'],
          properties: {
            type: { const: 'todo' },
            groups: {
              type: 'array',
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['name', 'items'],
                properties: {
                  name: { type: 'string' },
                  items: {
                    type: 'array',
                    items: {
                      type: 'object',
                      additionalProperties: false,
                      required: ['text', 'done'],
                      properties: {
                        text: { type: 'string' },
                        done: { type: 'boolean' },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      ],
    },
    quoteModule: {
      allOf: [
        { $ref: '#/$defs/moduleBase' },
        {
          type: 'object',
          required: ['items'],
          properties: {
            type: { const: 'quote' },
            random: { type: 'boolean' },
            items: {
              type: 'array',
              minItems: 1,
              items: {
                type: 'object',
                additionalProperties: false,
                required: ['text', 'author'],
                properties: {
                  text: { type: 'string' },
                  author: { type: 'string' },
                },
              },
            },
          },
        },
      ],
    },
  },
};
