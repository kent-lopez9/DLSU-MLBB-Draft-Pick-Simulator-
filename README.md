# DLSU Green Aces Draft Simulator

A Mobile Legends: Bang Bang tournament draft simulator for the DLSU Green Aces: coaches, analysts and players. It follows the MPL ban and pick order and runs fully offline once loaded.

**Live site:** https://draftsim-five.vercel.app

## What it does

- MPL Tournament and Ranked-style draft orders, with a per-step timer (ban timeout skips, pick timeout picks at random)
- Bo1 to Bo7 series with side choice each game and a score tracker
- Fearless draft: global ban (locked for both teams) or team lock (locked for the team that picked)
- Lane assignment, coach notes, a summary card you can save as a PNG, and share links
- Draft history saved on your device
- Shortcuts: Enter lock in, Ctrl+Z undo, Space pause, / search

## Use it offline

- **Installed app:** open the live site once, then use your browser's Install option (or Add to Home Screen on a phone). It opens with no internet after that.
- **Single file:** `docs/index.html` has everything built in. Copy it anywhere and double-click it; no internet needed.

## Files

| Path | What it is |
|---|---|
| `index.html` | The source: one file, loads React and Tailwind from a CDN. Used for the Claude artifact preview. |
| `heroes/` | Hero portraits (128 px WebP, 134 heroes up to Dori), already embedded in `index.html`. Replace one there to change it. |
| `build/` | Build script, service worker, manifest and icons for the offline version |
| `notes/` | Working notes, such as the redesign plan. Not published. |
| `docs/` | The built offline site. GitHub Pages serves it (Settings → Pages → Deploy from a branch → `main` / `/docs`) |

## Build it yourself

```bash
cd build
npm install
npm run build
```

Then commit the updated `docs/` folder and push; the live site updates within a minute or two.

Add new heroes at the end of the hero list in `index.html`: share links store heroes by their position.

---

Unofficial fan-made tool. Not affiliated with or endorsed by Moonton. Mobile Legends: Bang Bang and all hero names and images are property of Moonton.
