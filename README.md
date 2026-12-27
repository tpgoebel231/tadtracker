# TAD Tracker

Standalone community rating site for Tesla Assisted Driving (TAD), design scheme B "Stammtisch".

Static site built with Vite. Pages: `/`, `/bewerten/`, `/bewertungen/`, `/ueber/`. Data comes from the existing backend `https://tad-bewertung.apps.grok.bot`.

```
npm install
npm run build   # output in dist/
```

The `CNAME` file (tadtracker.org) lives in the repository root and is intentionally not part of the GitHub Pages preview deploy, so the preview stays on tpgoebel231.github.io/tadtracker.
