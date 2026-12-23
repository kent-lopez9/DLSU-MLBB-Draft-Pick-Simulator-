# Plan: Green Aces redesign + Dori

Status: done (20 Dec 2026). All six milestones built and checked; see "Outcome" at the end.

## The brief

1. Restyle the draft simulator after the DLSU Green Aces scrim tracker
   (dlsu-green-aces-scrims.vercel.app, passcode-gated).
2. Add Dori (hero #134, Mage, Mid lane) with a portrait cropped from the
   splash art the user supplied.

Out of scope: draft rules, series logic, share-link format, history storage.
The engines (`DraftEngine`, `SeriesEngine`) are not touched.

## What the reference looks like

Light, flat team-brand chrome around a dark draft board.

| Token | Value | Where it shows |
|---|---|---|
| Page ground | `#e8eeea` | body |
| Surface | `#fbfdfc`, white cards, 1px `#c7d3cc` border | panels, bottom nav |
| Ink | `#13251b` | text |
| Muted ink | `#50645a` | captions, footer |
| Brand green | `#05552e` (hover/ledge `#03401f`, bright `#08793f`) | header band, primary buttons, section headers |
| Pale green pill | `#dcebe2` bg, `#b3d1bf` inset bottom line | links, "show more" |
| Blue side | `#1d5fc4` | side bands |
| Red side | `#c42f47` | side bands |
| Warning note | `#fbeec8` bg, 4px `#8a6100` left bar | notices |
| Draft board | navy `#0e1a3a`, team header green vs slate `#465068` | the draft card |
| Radius | 6px buttons/cards, 4px inputs, round portraits | |
| Buttons | solid, 3px solid "ledge" shadow below in a darker shade | all buttons |
| Type | Sofia Sans Extra Condensed 800 for headings, Sofia Sans 17px body | |

Its draft board: two team headers on top, a row of round ban portraits
with a red no-entry mark, five numbered pick rows per side (hero name, player
below, pick number badge), and the score in the middle in big condensed type.

## Design direction for the simulator

- **Chrome goes light and green**: page ground, white cards with ledge
  shadows, green header band with the app name, condensed headings,
  pale-green pill links, yellow notices. Setup, side picker, summary,
  history, modals and settings all use this.
- **The draft desk stays dark**, styled like the reference's draft board:
  navy panel, ban circles with the no-entry mark, numbered pick rows,
  the timer and phase in the middle column. Dark keeps the hero art
  readable and matches the reference.
- **Blue and red stay the side colors** (switching to the reference's
  `#1d5fc4` / `#c42f47`). Green is brand only, never a side, so it can't be
  mistaken for a team.
- The angled clip-path cards, stage-light gradients and glows go away;
  the active slot is shown with a solid ring instead of a glow pulse.
- **Green Aces branding** (user's choice, 20 Dec 2026): the header band
  shows the Green Aces arrow mark and "DLSU GREEN ACES" with "Draft
  Simulator" beside it. Page title "DLSU Green Aces Draft Simulator".
  The arrow is the reference's own inline SVG (two paths, `#f1f4f2` and
  `#b9bcbb`, viewBox `120 84 222 279`). The default team names become
  "DLSU Green Aces" (tag DLSU, green) vs "Opponent" (tag OPP, slate),
  still editable in setup. The offline build's manifest name and icons
  (`build/icons`) use the arrow on green too.

## Milestones

Each one ends with the page loading in the browser with no console errors.

1. **Add Dori.** Append `dori|Dori|Mage|Mid` as the last row of
   `HERO_ROWS` (share links store heroes by position, so it must be last).
   Crop a 128px square WebP portrait centred on her face, save
   `heroes/dori.webp`, add its data URI to `HERO_IMAGES`. Update the "133
   heroes" comments. Check: Dori shows in the grid, filters as Mage/Mid,
   can be picked, old share links still open the same heroes.
2. **Design tokens.** New Tailwind colours and fonts (Sofia Sans + Sofia Sans
   Extra Condensed from Google Fonts in `index.html`; `@fontsource` packages in
   the build). Rewrite the `<style>` block's base: light ground, button
   ledge, pill, notice, card. Check: page loads in the new palette with no
   unreadable text.
3. **App chrome and branding.** Green Aces header band and title, default
   team names, setup screen, side picker, series score line,
   modals, settings, history panel, notes, share box. Check: walk through
   setup → draft → winner → side pick → summary.
4. **Draft board.** Dark board styled like the reference: team headers,
   round ban chips with the no-entry mark, numbered pick rows, timer ring
   and phase in the centre column, order rail. Check: full MPL draft by
   hand and by timeouts; active slot is obvious on both sides.
5. **Hero grid, lock bar, lanes.** Restyle the pool, role/lane filter chips,
   search, lock button, lane board and summary card (PNG export included).
   Check: filters, search, lane swap, saved PNG looks right.
6. **Build and verify.** Regenerate `build/icons` (arrow on green) and the
   manifest name, then `cd build && npm install && npm run build`, open
   `docs/index.html` offline, check phone width (375px) and desktop, rerun
   the engine self-tests. Check: built site works with no network.

## Risks

- **Saved defaults**: browsers that already ran the app have the old team
  names saved in localStorage; those stay until the user edits them or
  starts fresh. New visitors get the Green Aces defaults.
- **Contrast on light chrome**: team colours chosen by users (`TeamTag`) may
  be pale; tags get a dark outline or text colour that keeps 4.5:1.
- **Summary PNG**: `CardImage` draws with its own colours; it must be
  updated in milestone 5 or the export keeps the old look.
- **Build fonts**: needs two new dev dependencies,
  `@fontsource/sofia-sans` and `@fontsource/sofia-sans-extra-condensed`.
- **Service worker cache**: the live site may show the old design until the
  new `sw.js` takes over; the build already versions it by hash.
- **Large file**: `index.html` is ~800 KB of mostly base64 images; edits are
  made with targeted replacements, never by rewriting the file.

## How done is checked

- `DraftEngine.selfTest`, `timerSelfTest` and the series self-test still pass
  (run in the browser console).
- Manual walk-through per milestone in the browser pane, desktop and 375px.
- No commit or push without the user's go-ahead.

## Outcome

- Dori added as hero #134 (row and portrait last, so old share links still work).
- Light Green Aces shell with the team header, dark navy draft board, Sofia Sans fonts.
- Colour tokens are CSS variables; `.theme-board` swaps them for the board. An
  `accent` token is brand green on the light page and white on the board.
- Side rings use the lighter board blue/red; `#1d5fc4` alone is ~2.8:1 on navy.
- Phone width: team bands sit above the timer and ban chips shrink below 400px.
- Build: Sofia Sans fonts embedded, new icons (arrow on green), manifest renamed.
  Built site checked with the server stopped: it loads from the service worker.
- Build trap found: `build.mjs` takes the CSS from the first `<style>` text in
  `index.html`, so that text must not appear anywhere earlier (even in a comment).

## Follow-up (20 Dec 2026)

- User asked for the draft board to use the outside design too: the board and the
  summary card are now light. Dark overrides on `.theme-board` were removed.
- Setup defaults to "DLSU Green Aces" vs an empty name field ("Enter name").
  Old default names (Team Alpha, Team Bravo, Opponent) saved on a setup screen are
  cleared on load; a series already in progress keeps its names.
- Hirara's lane set to Jungle.

## Broadcast strip (20 Dec 2026)

- User asked for the draft to look like an MPL broadcast overlay (screenshot).
  `BroadcastBoard` replaces TopBar, BanRow and PickColumn: ban tiles with a red
  slash, team plates (tag block, name, win diamonds), five 3:4 pick cards per side
  with a side-colour name band, and a dark centre panel (crest, phase, countdown,
  time bar, compact order rail). Hero grid and lock bar sit below at full width.
- Phones: bans get their own row above the plate; the centre panel is a compact
  grid (info left, timer right).

## App icon (23 Dec 2026)

- User asked for a new green and white icon: a white card with the Green Aces arrow in
  two greens (first version had a spade) and a pale green card behind it, on brand green. Replaces the arrow in `build/icons` and the
  inline icon in `index.html`. The page header keeps the Green Aces arrow.
- The offline cache version now includes icon and manifest contents.
