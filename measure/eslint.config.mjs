import base from '../eslint.base.mjs';

export default [
  { ignores: ['.work/**'] },
  ...base,
  {
    files: ['**/*.cjs'],
    languageOptions: { globals: { module: 'writable', process: 'readonly' } },
  },
];
