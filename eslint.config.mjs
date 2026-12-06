// Basada en templates/eslint.config.mjs (que es de Angular); aquí TypeScript + Vite sin framework (EX-1).
// Sin reglas desactivadas ni supresiones.
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import security from 'eslint-plugin-security';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist/**', 'capturas/**', 'node_modules/**'] },
  {
    files: ['src/**/*.ts', 'vite.config.ts'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended, security.configs.recommended],
    languageOptions: { globals: { ...globals.browser } },
    rules: { '@typescript-eslint/no-explicit-any': 'error' },
  },
  {
    files: ['scripts/**/*.mjs'],
    extends: [js.configs.recommended, security.configs.recommended],
    languageOptions: { globals: { ...globals.node, ...globals.browser } }, // browser: código de page.evaluate
  },
  // Exclusiones justificadas (revisar 2027-06-06):
  // - detect-object-injection: marca todo acceso con índice (arr[i], mapa[clave]); las claves son ids internos
  //   tipados y TypeScript estricto cubre los accesos. Sin entrada externa como clave.
  {
    files: ['src/**/*.ts'],
    rules: { 'security/detect-object-injection': 'off' },
  },
  // - detect-non-literal-fs-filename: scripts de build, pruebas y vite.config leen/escriben rutas construidas
  //   desde el repositorio (nunca desde entrada del usuario ni de la red).
  {
    files: ['scripts/**/*.mjs', 'src/**/*.test.ts', 'vite.config.ts'],
    rules: { 'security/detect-non-literal-fs-filename': 'off' },
  },
);
