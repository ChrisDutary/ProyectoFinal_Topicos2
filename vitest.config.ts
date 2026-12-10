import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    coverage: {
      provider: "v8",
      // Se mide TODO src/ para que SonarCloud reciba la cobertura real (también de componentes probados).
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["**/*.test.ts", "**/__fixtures__.ts"],
      reporter: ["text", "lcov"],
    },
  },
});
