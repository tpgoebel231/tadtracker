import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, "index.html"),
        bewerten: resolve(__dirname, "bewerten/index.html"),
        bewertungen: resolve(__dirname, "bewertungen/index.html"),
        rollout: resolve(__dirname, "rollout/index.html"),
        ueber: resolve(__dirname, "ueber/index.html"),
        enIndex: resolve(__dirname, "en/index.html"),
        enRate: resolve(__dirname, "en/rate/index.html"),
        enRatings: resolve(__dirname, "en/ratings/index.html"),
        enRollout: resolve(__dirname, "en/rollout/index.html"),
        enAbout: resolve(__dirname, "en/about/index.html"),
        privacy: resolve(__dirname, "datenschutz/index.html"),
        enPrivacy: resolve(__dirname, "en/privacy/index.html"),
        notfound: resolve(__dirname, "404.html"),
      },
    },
  },
});
