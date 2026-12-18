import { defineConfig } from "vitest/config";

export default defineConfig({
  // Next keeps tsconfig's `jsx: preserve`, so tests that render components
  // need the automatic runtime to compile JSX themselves.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: [],
  },
  resolve: {
    alias: {
      "@": import.meta.dirname,
    },
  },
});
