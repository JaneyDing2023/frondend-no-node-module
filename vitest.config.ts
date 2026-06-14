import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  cacheDir: "./vitest-cache",
  test: {
    retry: 3,
    dir: "./src",
    globals: true,
    alias: {
      "@/app": "/src/app",
      "@/components": "/src/components",
      "@/types": "/src/types",
      "@/hooks": "/src/hooks",
      "@/providers": "/src/providers",
      "@/contexts": "/src/contexts",
      "@/i18n": "/src/i18n",
      "@/mappers": "/src/mappers",
      "@/extensions": "/src/extensions",
      "@/helperFunctions": "/src/helperFunctions",
      "@/validationRules": "/src/validationRules",
    },
    environment: "happy-dom",
    environmentOptions: {
      happyDOM: {
        settings: {
          disableCSSFileLoading: true,
          handleDisabledFileLoadingAsSuccess: true,
        },
      },
    },
    coverage: {
      reportsDirectory: "./coverage",
      enabled: true,
      include: [
        "src/components/**",
        "src/extensions/**",
        "src/helperFunctions/**",
        "src/hooks/**",
        "src/mappers/**",
        "src/valdationRules/**",
      ],
      exclude: [
        "node_modules",
        "coverage",
        "out",
        ".next",
        "**/*.config.ts",
        "app",
      ],
      provider: "v8",
      reporter: "cobertura",
    },
    include: ["**/*.test.{ts,tsx}"],
    exclude: [
      "**/*.d.ts",
      "**/node_modules/**",
      "out/**",
      ".next/**",
      "*.config.{ts,js}",
    ],
    setupFiles: ["vitest.setup.ts"],
    testTimeout: 20000,
    reporters: ["junit", "default"],
    outputFile: {
      junit: "./coverage/junit.xml",
    },
    clearMocks: true,
    testTransformMode: {
      web: ["/.[jt]sx?$/"],
    },
    server: {
      deps: {
        inline: [
          "@heartlandone/vega",
          "@heartlandone/vega-react",
          "resize-observer-polyfill",
        ],
      },
    },
  },
});
