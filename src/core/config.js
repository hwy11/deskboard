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

function assertLayoutReferences(rawConfig) {
  const moduleNames = new Set(Object.keys(rawConfig.modules));

  // 支持新格式（desktop/overlay）和旧格式
  const layouts = [];
  if (rawConfig.layout.desktop || rawConfig.layout.overlay) {
    if (rawConfig.layout.desktop) layouts.push(rawConfig.layout.desktop);
    if (rawConfig.layout.overlay) layouts.push(rawConfig.layout.overlay);
  } else {
    layouts.push(rawConfig.layout);
  }

  for (const layout of layouts) {
    for (const cell of (layout.cells || [])) {
      if (!moduleNames.has(cell.module)) {
        throw new Error(`Layout references unknown module "${cell.module}"`);
      }
    }
  }
}

function applyDefaults(rawConfig) {
  // 处理 layout 兼容性：旧格式自动转成新格式
  const layout = rawConfig.layout;
  const normalizedLayout = layout.desktop || layout.overlay
    ? layout
    : { desktop: layout, overlay: layout };

  // 处理 modules 的 show_in 默认值
  const normalizedModules = Object.fromEntries(
    Object.entries(rawConfig.modules).map(([name, moduleConfig]) => [
      name,
      {
        show_in: ['desktop', 'overlay'],
        ...moduleConfig,
      },
    ]),
  );

  return {
    ...rawConfig,
    layout: normalizedLayout,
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
