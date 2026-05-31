import Ajv2020 from 'ajv/dist/2020.js';
import yaml from 'js-yaml';

import { deskboardSchema } from './schema.js';

const ajv = new Ajv2020({
  allErrors: true,
  allowUnionTypes: true,
});

const validate = ajv.compile(deskboardSchema);

function formatSchemaErrors(errors) {
  return errors
    .map((error) => {
      const path = error.instancePath || '/';
      return `${path} ${error.message}`;
    })
    .join('; ');
}

// 旧版 layout.desktop/overlay 归并为单一 layout；overlay 排版更完整，优先保留
export function normalizeLayout(layout) {
  if (!layout || typeof layout !== 'object') {
    return { columns: 2, gap: 20, cells: [] };
  }

  if (Array.isArray(layout.cells)) {
    return layout;
  }

  if (layout.overlay) {
    return layout.overlay;
  }

  if (layout.desktop) {
    return layout.desktop;
  }

  return layout;
}

function assertLayoutReferences(rawConfig) {
  const moduleNames = new Set(Object.keys(rawConfig.modules));
  const layout = normalizeLayout(rawConfig.layout);

  for (const cell of (layout.cells || [])) {
    if (!moduleNames.has(cell.module)) {
      throw new Error(`Layout references unknown module "${cell.module}"`);
    }
  }
}

// text 模块旧字段 full/short 归并到 content，渲染层只认 content
function normalizeTextModule(moduleConfig) {
  if (moduleConfig.type !== 'text') {
    return moduleConfig;
  }

  const { short: _short, full, show_in: _showIn, ...rest } = moduleConfig;

  if (rest.content !== undefined) {
    return rest;
  }

  if (full !== undefined) {
    return { ...rest, content: full };
  }

  return rest;
}

function applyDefaults(rawConfig) {
  const normalizedModules = Object.fromEntries(
    Object.entries(rawConfig.modules).map(([name, moduleConfig]) => [
      name,
      normalizeTextModule(moduleConfig),
    ]),
  );

  return {
    ...rawConfig,
    layout: normalizeLayout(rawConfig.layout),
    modules: normalizedModules,
    banner: {
      enabled: false,
      title: '',
      subtitle: '',
      motto: '',
      ...rawConfig.banner,
    },
    meta: {
      theme: 'light',
      font: 'SF Pro Display',
      accent_color: '#D4A574',
      ...rawConfig.meta,
    },
  };
}

export function parseConfigDocument(source) {
  const rawConfig = yaml.load(source);

  if (!rawConfig || typeof rawConfig !== 'object' || Array.isArray(rawConfig)) {
    throw new Error('Config must be a YAML object');
  }

  if (!validate(rawConfig)) {
    throw new Error(`Config validation failed: ${formatSchemaErrors(validate.errors)}`);
  }

  assertLayoutReferences(rawConfig);

  return applyDefaults(rawConfig);
}
