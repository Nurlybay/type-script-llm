import eslint from "@eslint/js";
import prettierConfig from "eslint-config-prettier";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  { ignores: ["dist/", "coverage/", "node_modules/", "data/"] },

  eslint.configs.recommended,
  // Type-aware rules: ESLint asks the TS compiler about types,
  // so it can catch e.g. a forgotten `await` on a Promise.
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Force `import type` for type-only imports (pairs with verbatimModuleSyntax)
      "@typescript-eslint/consistent-type-imports": "error",
      // Allow numbers in template strings: `${count} rows` is fine
      "@typescript-eslint/restrict-template-expressions": ["error", { allowNumber: true }],
      // Unused vars prefixed with _ are intentional
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },

  // Must be last: turns off stylistic rules that would fight Prettier
  prettierConfig,
);
