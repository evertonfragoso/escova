import { globalIgnores } from 'eslint/config'
import { neostandard, resolveIgnoresFromGitignore } from 'neostandard'
import svelte from 'eslint-plugin-svelte'
import globals from 'globals'

export default [
  { ignores: ['graphify-out/**'] },
  globalIgnores(resolveIgnoresFromGitignore()),
  ...neostandard({ noJsx: true }),
  ...svelte.configs.recommended,

  // Globals per layer. shared/ gets browser globals only, so a stray
  // `process` or `Buffer` there fails lint. That enforces "shared files are browser-safe".
  { files: ['client/**', 'shared/**'], languageOptions: { globals: globals.browser } },
  { files: ['server/**', 'test/**', 'vite.config.js'], languageOptions: { globals: globals.node } },

  {
    rules: {
      // Standard's options, plus allowing `_` for `{#each Array(n) as _, i (i)}`
      'no-unused-vars': ['error', {
        args: 'none', caughtErrors: 'none', ignoreRestSiblings: true, vars: 'all', varsIgnorePattern: '^_'
      }]
    }
  },

  // Svelte indents script blocks, which the core indent rule treats as a violation
  {
    files: ['**/*.svelte'],
    rules: {
      '@stylistic/indent': 'off',
      'svelte/indent': ['error', { indent: 2 }]
    }
  }
]
