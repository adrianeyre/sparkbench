// @ts-check
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import prettier from 'eslint-config-prettier';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

import svelteConfig from './svelte.config.js';

/**
 * Module boundaries (see src/README.md for the table).
 *
 * Each app folder lists the other app folders it must NOT import from. The
 * patterns match relative imports such as `../ui/thing` or `../../sim/x`.
 * `src/paraglide` is generated UI translation code, so it counts as UI.
 *
 * @param {string} folder
 * @param {string[]} forbidden
 */
const forbidFolders = (folder, forbidden) =>
  forbidden.map((target) => ({
    regex: `^(\\.\\./)+(src/)?${target}(/|$)`,
    message: `Module boundary: src/${folder} may not import from src/${target}. See src/README.md.`,
  }));

const noFrameworks = [
  {
    regex: '^(svelte|three)(/|$)',
    message:
      'Module boundary: this folder must stay framework-free (no svelte or three). See src/README.md.',
  },
];

/** @type {Record<string, Array<{ regex: string, message: string, allowTypeImports?: boolean }>>} */
const boundaries = {
  model: [
    ...noFrameworks,
    ...forbidFolders('model', ['sim', 'scene', 'ui', 'learning', 'paraglide']),
  ],
  sim: [...noFrameworks, ...forbidFolders('sim', ['scene', 'ui', 'learning', 'paraglide'])],
  scene: forbidFolders('scene', ['sim', 'ui', 'learning', 'paraglide']),
  learning: [
    ...forbidFolders('learning', ['scene', 'ui', 'paraglide']),
    // learning may use the solver's types, but never its runtime code.
    {
      regex: '^(\\.\\./)+(src/)?sim(/|$)',
      message:
        'Module boundary: src/learning may import only types from src/sim (use `import type`).',
      allowTypeImports: true,
    },
  ],
};

export default defineConfig(
  {
    ignores: [
      'dist/',
      'node_modules/',
      'src/paraglide/',
      'project.inlang/',
      'test-results/',
      'playwright-report/',
      '.lighthouseci/',
    ],
  },
  js.configs.recommended,
  ts.configs.recommended,
  svelte.configs.recommended,
  prettier,
  svelte.configs.prettier,
  {
    languageOptions: {
      // __APP_VERSION__ is package.json's version, set by Vite's `define` (src/globals.d.ts).
      globals: { ...globals.browser, ...globals.node, __APP_VERSION__: 'readonly' },
    },
  },
  {
    files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
    languageOptions: {
      parserOptions: {
        projectService: false,
        extraFileExtensions: ['.svelte'],
        parser: ts.parser,
        svelteConfig,
      },
    },
  },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  // Results must be deterministic (ADR-0003): randomness comes from the seeded
  // PRNG in src/sim/prng.ts, never Math.random.
  {
    files: ['src/model/**/*.{ts,js,svelte}', 'src/sim/**/*.{ts,js,svelte}'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message:
            'Use the seeded PRNG in src/sim/prng.ts; results must be deterministic (ADR-0003).',
        },
      ],
    },
  },
  Object.entries(boundaries).map(
    ([folder, patterns]) =>
      /** @type {import('eslint').Linter.Config} */ ({
        files: [`src/${folder}/**/*.{ts,js,svelte}`],
        rules: { 'no-restricted-imports': ['error', { patterns }] },
      }),
  ),
);
