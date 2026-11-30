import js from "@eslint/js";
import eslintConfigPrettier from "eslint-config-prettier";
import checkFile from "eslint-plugin-check-file";
import importPlugin from "eslint-plugin-import";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([
    "coverage",
    "dist",
    /* Kubernetes mounts include hidden files, which eslint fails to parse. See:
     * https://github.com/eslint/eslint/issues/19963 */
    "src/config",
  ]),
  {
    settings: {
      react: { version: "19.3" },
      "import/resolver": {
        typescript: true,
        node: true,
      },
    },
    extends: [
      js.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      importPlugin.flatConfigs.recommended,
      importPlugin.flatConfigs.typescript,
    ],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: globals.browser,
      parserOptions: {
        project: ["./tsconfig.node.json", "./tsconfig.app.json"],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: {
      react,
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "check-file": checkFile,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      ...react.configs.recommended.rules,
      ...react.configs["jsx-runtime"].rules,
      "no-restricted-syntax": [
        "error",
        {
          selector: "ExportDefaultDeclaration",
          message: "Please use named exports instead.",
        },
      ],
      "@typescript-eslint/explicit-function-return-type": "error",
      /* Allow vite-plugin-svgr imports e.g. "./logo.svg?react" */
      "import/no-unresolved": ["error", { ignore: ["\\?react$"] }],
      "import/exports-last": "error",
      "import/extensions": [
        "error",
        "ignorePackages",
        { checkTypeImports: true },
      ],
      "object-shorthand": "error",
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [".", "..", "./*", "../*"],
              message:
                "Relative imports (including type imports) are not allowed. Use path aliases instead.",
              allowTypeImports: false, // Explicitly catches `import type`
            },
          ],
        },
      ],
      "check-file/no-index": "error",
      "check-file/filename-naming-convention": [
        "error",
        {
          "**/!(main).tsx": "PASCAL_CASE",
          "**/*.module.css.d.ts": "PASCAL_CASE",
          "**/!(*.module.css.d).ts": "CAMEL_CASE",
        },
        {
          ignoreMiddleExtensions: true,
        },
      ],
    },
  },
  eslintConfigPrettier,
]);
