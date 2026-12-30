import { defineConfig } from "vite";
import { resolve } from "node:path";

const THEME_HEAD = "\n<script id=\"tad-theme-init\">(function(){var t='light';try{if(localStorage.getItem('tad.theme')==='dark')t='dark';}catch(e){}document.documentElement.setAttribute('data-theme',t);if(t==='dark')document.querySelector('meta[name=\"color-scheme\"]').setAttribute('content','dark');})();</script><style>html[data-theme=\"dark\"]{color-scheme:dark;background:#151A28}</style>\n";

export default defineConfig({
  base: "./",
  plugins: [
    {
      name: "theme-before-paint",
      transformIndexHtml: {
        order: "pre",
        handler(html: string) {
          const meta = '<meta name="color-scheme" content="light">';
          if (!html.includes(meta) || !html.includes('id="site-header"')) return html;
          return html.replace(meta, () => meta + THEME_HEAD);
        },
      },
    },
  ],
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
        nlIndex: resolve(__dirname, "nl/index.html"),
        nlRate: resolve(__dirname, "nl/beoordelen/index.html"),
        nlRatings: resolve(__dirname, "nl/beoordelingen/index.html"),
        nlRollout: resolve(__dirname, "nl/rollout/index.html"),
        nlAbout: resolve(__dirname, "nl/over/index.html"),
        nlPrivacy: resolve(__dirname, "nl/privacy/index.html"),
        notfound: resolve(__dirname, "404.html"),
      },
    },
  },
});
