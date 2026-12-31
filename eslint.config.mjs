// @ts-check
import eslint from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";
import prettierConfig from "eslint-config-prettier";

export default defineConfig(
  globalIgnores(["dist/"]),

  // 2. Base JS rules for all files (.js, .mjs, and .ts)
  eslint.configs.recommended,

  // 3. TypeScript-specific rules (ONLY for .ts files)
  {
    files: ["**/*.ts"],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        projectService: true,
      },
    },
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
        },
      ],
    },
  },

  // 4. Disable formatting rules that conflict with Prettier (must be last)
  prettierConfig,
);
