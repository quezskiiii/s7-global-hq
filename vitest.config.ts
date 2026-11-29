import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  // tsconfig uses jsx: "preserve" for Next.js; tests need the automatic
  // runtime transform instead.
  esbuild: { jsx: "automatic" },
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
  test: { environment: "jsdom", include: ["tests/**/*.test.{ts,tsx}"] },
});
