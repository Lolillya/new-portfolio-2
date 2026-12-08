import js from "@eslint/js";
import globals from "globals";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "dist-ssr", "node_modules"] },
  {
    files: ["src/**/*.{ts,tsx}", "scripts/**/*.mjs", "e2e/**/*.ts", "*.config.{ts,js}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended, jsxA11y.flatConfigs.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["scripts/**/*.mjs", "e2e/**/*.ts", "*.config.{ts,js}", "src/**/*.test.{ts,tsx}", "src/test/**"],
    languageOptions: { globals: globals.node },
  },
);
