import base from '../eslint.base.mjs';

export default [
  // public/*.js is generated from src/, which is checked.
  { ignores: ['dist/**', 'public/**'] },
  ...base,
  // tsc (checkJs) already reports undefined names in the JS files, as typescript-eslint advises.
  { files: ['**/*.js', '**/*.mjs'], rules: { 'no-undef': 'off' } },
];
