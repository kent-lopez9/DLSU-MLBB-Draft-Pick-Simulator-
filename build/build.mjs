// Builds docs/: an offline, installable copy of ../index.html.
//   cd build && npm install && npm run build
// What it does:
//   - inlines React 18 (production), so nothing loads from a CDN
//   - compiles the JSX ahead of time with esbuild, so Babel isn't needed in the browser
//   - generates the Tailwind CSS the page actually uses (same theme as the page)
//   - embeds the Sofia Sans and Sofia Sans Extra Condensed fonts
//   - adds a web app manifest, icons and a service worker for offline use
// ../index.html stays the single-file source (CDN version) used for the Claude artifact.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import postcss from 'postcss';
import tailwind from 'tailwindcss';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', 'index.html');
const OUT = path.join(HERE, '..', 'docs');   // GitHub Pages serves this folder from main
const html = fs.readFileSync(SRC, 'utf8');

// ---- Pull the parts out of the source page ----------------------------
const scripts = [...html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m => ({ attrs: m[1] || '', body: m[2] }));
const configScript = scripts.find(s => /tailwind\.config\s*=/.test(s.body));
const plainScripts = scripts.filter(s => !/\bsrc=/.test(s.attrs) && !/text\/babel/.test(s.attrs) && s !== configScript && s.body.trim());
const jsxScript = scripts.find(s => /text\/babel/.test(s.attrs));
const customCss = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '';
const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || 'MLBB Draft Simulator';
if (!configScript || !jsxScript || plainScripts.length < 3) throw new Error('index.html does not have the expected sections');

const tailwindConfig = new Function('const tailwind = {}; ' + configScript.body + '; return tailwind.config;')();

// ---- CSS: Tailwind (only the classes the page uses) + the page's own styles ----
const twCss = (await postcss([tailwind({ ...tailwindConfig, content: [{ raw: html, extension: 'html' }] })])
  .process('@tailwind base;\n@tailwind components;\n@tailwind utilities;', { from: undefined })).css;

const fontFace = (family, pkg, file, weight) => {
  const data = fs.readFileSync(path.join(path.dirname(require.resolve(`${pkg}/package.json`)), 'files', file)).toString('base64');
  return `@font-face{font-family:'${family}';font-style:normal;font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${data}) format('woff2')}`;
};
const fonts = [
  ...[400, 500, 600, 700].map(w => fontFace('Sofia Sans', '@fontsource/sofia-sans', `sofia-sans-latin-${w}-normal.woff2`, w)),
  ...[600, 700, 800].map(w => fontFace('Sofia Sans Extra Condensed', '@fontsource/sofia-sans-extra-condensed', `sofia-sans-extra-condensed-latin-${w}-normal.woff2`, w)),
].join('\n');

const css = (await esbuild.transform(`${fonts}\n${twCss}\n${customCss}`, { loader: 'css', minify: true })).code;

// ---- JS: data + engines as they are (minified), React, then the compiled app ----
const minify = async (code, loader = 'js') => (await esbuild.transform(code, { loader, minify: true, target: 'es2019', legalComments: 'none' })).code;
const engineJs = [];
for (const s of plainScripts) engineJs.push(await minify(s.body));
const pkgDir = name => path.dirname(require.resolve(`${name}/package.json`));
const reactJs = fs.readFileSync(path.join(pkgDir('react'), 'umd', 'react.production.min.js'), 'utf8');
const reactDomJs = fs.readFileSync(path.join(pkgDir('react-dom'), 'umd', 'react-dom.production.min.js'), 'utf8');
const appJs = await minify(jsxScript.body, 'jsx');
const safe = js => js.replace(/<\/script/gi, '<\\/script');   // never end the script tag early

const swRegister = `if('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });`;

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="Practice Mobile Legends: Bang Bang tournament drafts: MPL ban and pick order, timer, Bo1 to Bo7 series with fearless draft, lanes, summary cards and share links. Works offline.">
<meta name="theme-color" content="#05552e">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/svg+xml" href="icons/icon.svg">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Green Aces Draft">
<style>${css}</style>
</head>
<body class="min-h-screen">
<div id="root"><p class="p-6 text-mute font-body">Loading the draft desk…</p></div>
${engineJs.map(js => `<script>${safe(js)}</script>`).join('\n')}
<script>${safe(reactJs)}</script>
<script>${safe(reactDomJs)}</script>
<script>${safe(appJs)}</script>
<script>${swRegister}</script>
</body>
</html>
`;

// ---- Write dist/ ----------------------------------------------------------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'icons'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'index.html'), page);
for (const f of fs.readdirSync(path.join(HERE, 'icons'))) fs.copyFileSync(path.join(HERE, 'icons', f), path.join(OUT, 'icons', f));
fs.copyFileSync(path.join(HERE, 'manifest.webmanifest'), path.join(OUT, 'manifest.webmanifest'));
const icons = fs.readdirSync(path.join(OUT, 'icons')).map(f => `./icons/${f}`);
const files = ['./', './index.html', './manifest.webmanifest', ...icons];
const swTemplate = fs.readFileSync(path.join(HERE, 'sw.template.js'), 'utf8');
// Icons and the manifest count by content, so new artwork under the same file name still reaches installed copies
const hash = crypto.createHash('sha256').update(page).update(files.join()).update(swTemplate);
for (const file of ['./manifest.webmanifest', ...icons]) hash.update(fs.readFileSync(path.join(OUT, file)));
const version = hash.digest('hex').slice(0, 12);
const sw = swTemplate
  .replace('__VERSION__', version).replace('__FILES__', JSON.stringify(files));
fs.writeFileSync(path.join(OUT, 'sw.js'), sw);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
console.log(`docs/index.html ${(page.length / 1024).toFixed(0)} KB, cache version ${version}`);
