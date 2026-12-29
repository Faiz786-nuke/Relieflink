import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

/** Dependencies point one way: app -> features -> services -> domain. The server uses domain too. See docs/adr. */
const forbid = (files, layers) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      {
        patterns: layers.map((layer) => ({
          group: [`@/${layer}/*`, `@/${layer}`],
          message: `This layer must not import from ${layer}. See docs/adr/0001.`,
        })),
      },
    ],
  },
});

export default tseslint.config(
  { ignores: ['**/dist', '**/*.timestamp-*'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', ignoreRestSiblings: true }],
    },
  },
  // Context providers export their hook beside them.
  { files: ['**/*Provider.tsx', 'src/app/router.tsx', 'src/test/**'], rules: { 'react-refresh/only-export-components': 'off' } },
  forbid(['src/domain/**/!(*.test).ts'], ['shared', 'services', 'features', 'app', 'sample']),
  forbid(['src/sample/**'], ['shared', 'services', 'features', 'app']),
  forbid(['src/shared/**'], ['domain', 'services', 'features', 'app']),
  forbid(['src/services/**'], ['features', 'app']),
  forbid(['src/features/**'], ['app', 'sample']),
  // The server shares the rules and sample data, and nothing that draws screens.
  forbid(['server/src/**'], ['shared', 'services', 'features', 'app']),
);
