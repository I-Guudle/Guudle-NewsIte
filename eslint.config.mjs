import { FlatCompat } from "@eslint/eslintrc";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const compat = new FlatCompat({
  baseDirectory: dirname(fileURLToPath(import.meta.url)),
});

const config = [
  {
    ignores: [
      "**/*.html",
      "**/*.css",
      "**/*.js",
      "assets/**",
      "pages/**",
      "dashboards/**",
      "ABDI-WELI-DASHBOARD/**",
      "cuba-4aug26/**",
      "tools/**",
      "api/**",
      "node_modules/**",
      ".next/**",
      "coverage/**",
      "playwright-report/**",
      "test-results/**",
      "prisma/migrations/**",
    ],
  },
  ...compat.extends("next/core-web-vitals", "next/typescript"),
];

export default config;
