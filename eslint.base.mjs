// Shared ESLint rules for the plain TypeScript packages (measure, third-party-sim).
// The two Next.js apps use eslint-config-next in their own eslint.config.mjs.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(js.configs.recommended, ...tseslint.configs.strict, {
  rules: {
    '@typescript-eslint/no-explicit-any': 'error',
  },
});
