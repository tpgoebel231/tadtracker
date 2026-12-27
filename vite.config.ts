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
        ueber: resolve(__dirname, "ueber/index.html"),
        notfound: resolve(__dirname, "404.html"),
      },
    },
  },
});
