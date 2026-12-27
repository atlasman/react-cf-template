import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "react-cf-template",
    compatibilityDate: "2026-12-27",
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
