/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";
import astroConfig from "./astro.config.mjs";

export default getViteConfig({
  test: {
    include: ["src/**/*.test.ts"],
    // Vitest rewrites import.meta.env, so Astro's BASE_URL define needs restating.
    env: { BASE_URL: (astroConfig.base ?? "").replace(/\/?$/, "/") },
  },
});
