# DLSU Green Aces Draft Simulator

## Overview
An MLBB tournament draft simulator (MPL ban/pick order, timer, Bo1–Bo7 series,
fearless draft, lanes, summary cards, share links) for the DLSU Green Aces.
Runs fully offline once loaded. Live site: GitHub Pages from `docs/`.

## Key docs
- Plan & milestones: notes/plan.md (current work: Green Aces redesign + Dori)
- README.md: features, offline use, build steps

## Stack
- `index.html`: the whole app in one file. React 18 + Babel and Tailwind from CDNs,
  JSX in a `text/babel` script. This is the source and the Claude artifact preview.
- `build/`: Node script (esbuild, Tailwind 3, PostCSS, @fontsource) that turns
  `index.html` into the offline site in `docs/`.

## Commands
- Preview the source: open `index.html` in the browser pane (needs internet for CDNs)
- Build: `cd build && npm install && npm run build` → writes `docs/`
- Engine self-tests (browser console): `DraftEngine.selfTest('mpl', HEROES)`,
  `DraftEngine.timerSelfTest('mpl', HEROES)`, `SeriesEngine.selfTest(HEROES)`

## Structure of index.html
- `<head>`: Tailwind config (colours, fonts) + one `<style>` block of custom CSS
- `HERO_ROWS`: `id|Name|Role/Role|Lane/Lane`, one hero per line
- `HERO_IMAGES`: one base64 WebP data URI per hero id (lines ~256–388)
- DraftEngine, SeriesEngine: pure JS, no UI
- `text/babel` script: React components, `App()` at the bottom

## Hard constraints
- **New heroes go at the END of `HERO_ROWS`.** Share links store heroes by index;
  inserting or reordering breaks every saved link.
- Hero portraits: 128×128 WebP, also saved as `heroes/<id>.webp`.
- `index.html` is ~800 KB of base64. Never print, Read or rewrite it whole: use
  `awk 'length($0) <= 400'`, `sed -n`, and targeted Edit replacements.
- The build parses `index.html` by its sections (Tailwind config script, plain
  scripts, the `text/babel` script, the first `<style>`). Keep that shape, and never
  write the literal text `<style>` earlier in the file, even in a comment: the build
  would take everything after it as CSS and the page loses its colours.
- `docs/` is the published site. Don't put notes there; it's overwritten by the build.
- Don't change the engines' behaviour or the localStorage keys
  (`mlbb-draft-settings-v1`, `mlbb-series-v1`, `mlbb-draft-history-v1`) unless asked.

## Design (see notes/plan.md for the full token table)
- Light green chrome: ground `#e8eeea`, ink `#13251b`, brand green `#05552e`,
  white cards, 6px radius, solid "ledge" shadow under buttons.
- The draft board is a broadcast-style strip (user's reference: an MPL stream overlay):
  per side, ban tiles + team plate on top and five tall pick cards with a name band;
  a dark centre panel with the Green Aces crest and countdown (`BroadcastBoard`).
  Own branding only: no MPL or sponsor marks. Light page around it; summary card light.
- Blue `#1d5fc4` and red `#c42f47` are the side colours. Green is brand only.
- Fonts: Sofia Sans Extra Condensed 800 (headings), Sofia Sans (body).
- Build also hard-codes `theme-color` and fonts in `build/build.mjs`: keep in step.

## How to work in this repo
- One milestone at a time from notes/plan.md.
- After a change: load the page in the browser pane, check the console, walk the
  affected flow, and rerun the self-tests if engine code was touched.
- Ask before adding dependencies. Don't commit or push without the user's go-ahead.
- Use the frontend-design skill for visual work and playwright-cli for scripted
  checks of the draft flow.
