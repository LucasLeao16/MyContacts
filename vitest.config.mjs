import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Mesmo alias do jsconfig.json.
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    // Ambiente node por padrão; testes de componente declaram
    // `// @vitest-environment jsdom` no topo do arquivo.
    environment: "node",
    setupFiles: ["./tests/setup.mjs"],
    include: ["tests/**/*.test.{js,jsx}"],
  },
});
