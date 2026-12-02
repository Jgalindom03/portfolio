import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    "dist/",
    ".astro/",
    "test-results/",
    "playwright-report/",
    "blob-report/",
    ".superpowers/",
  ]),
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  astro.configs["jsx-a11y-recommended"],
  { languageOptions: { globals: globals.browser } },
  {
    files: ["*.config.{js,mjs,ts}", "tests/**/*.ts"],
    languageOptions: { globals: globals.node },
  },
]);
