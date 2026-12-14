import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

// Measure emitted files, including HTML and CSS, rather than source/module size.
// The optional directory makes before/after comparisons reproducible.
const directory = resolve(process.argv[2] ?? 'dist');
const manifest = JSON.parse(await readFile(resolve(directory, '.vite/manifest.json'), 'utf8'));
// The responsive writing palette and shared control foundation measure about
// 50.0 / 632.0 kB gzip (workbook / Author). The shared token sheet adds 0.4 kB;
// Listen adds about 1.2 kB of initial UI/lifecycle code; its 4.8 kB audio
// controller is loaded on demand. Native musical clipboard and atomic bar
// continuation add about 3.5 kB gzip; Author measured about 636.8 kB. Matching Select quick controls and mixed
// attack states add about 1.3 kB. Select Note/Rest conversion with per-measure
// middle-line defaults adds about 0.9 kB; Author now measures about 639.1 kB.
// Home Screen metadata, installation help and offline setup add about 1.3 kB gzip.
// Icons and the service worker are static install assets, not initial JS imports.
// Workbook's explicit shared-token CSS and safe-area layout add about 0.5 kB.
// Touch collection controls and exact shorter-meter reflow reuse existing modules;
// no new dependency or workbook import. Author measures about 641.6 kB gzip.
// Three-roads click-to-enter previews and multi-part/staff writing cursor targeting
// add about 0.7 kB gzip; Author measures about 642.3 kB gzip.
// Offline update-available banner and explicit reload-to-update action add about
// 1.0 kB gzip; Author measures about 643.6 kB gzip.
// Live tuplet unit/duration readout in Relationships adds about 0.8 kB gzip;
// Author measures about 644.6 kB gzip.
// The en-reve button/toggle-button/alert conversion and generated theme sheet add
// about 26.2 kB gzip to Author (about 670.8 kB total; road-listen-controls en-*
// elements stay lazy in listen-controller); the packaging work moves surface CSS
// into a TypeScript module, adding about 1.2 kB gzip to the workbook (about 52.1 kB).
// Atomic rebeam-events / restructure-events commands and lazy En Reve context-menu
// wiring add about 2.6 kB gzip to Author (about 674.4 kB total; the en-context-menu,
// en-menu, and en-menu-item bundle stays lazy in score-context-menu).
// File System Access API open/save/save-as and Cmd/Ctrl+S support add about 1.4 kB
// gzip to Author (about 676.1 kB total).
// Repeat counts, volta endings, and D.C./D.S./Segno/Coda/Fine model, engraving,
// and Measure tools add about 0.8 kB gzip to the workbook (about 52.9 kB) and
// about 1.6 kB gzip to Author (about 678.0 kB total).
// Separate /author/{write,read,listen,pages}/ URLs, View Transitions router,
// and bottom-left canvas toast region (<music-toast-region>) add about 2.8 kB gzip to Author.
// SSR-safe model/component guards, staff transposition, non-destructive event state hooks,
// phrase slurs, breath marks, <music-lyric>/<music-fingering>, and locale/customizer hooks
// add about 1.8 kB gzip to the workbook (about 55.8 kB) and about 1.4 kB gzip to Author (about 685.4 kB).
const budgets = { 'index.html': 57_000, 'author.html': 688_000 };

function graph(entry, includeDynamic = false, visited = new Set()) {
  if (visited.has(entry)) return visited;
  const chunk = manifest[entry];
  if (!chunk) throw new Error(`Missing build manifest entry: ${entry}`);
  visited.add(entry);
  for (const dependency of [...(chunk.imports ?? []), ...(includeDynamic ? chunk.dynamicImports ?? [] : [])]) {
    graph(dependency, includeDynamic, visited);
  }
  return visited;
}

const manifestByFile = new Map(Object.entries(manifest).map(([key, chunk]) => [chunk.file, key]));

async function entryKeys(entry) {
  if (manifest[entry]) return [entry];
  const html = await readFile(resolve(directory, entry), 'utf8');
  const keys = [];
  for (const match of html.matchAll(/(?:src|href)="[^"]*?(assets\/[^"?#]+)"/g)) {
    const key = manifestByFile.get(match[1]);
    if (key) keys.push(key);
  }
  if (!keys.length) throw new Error(`Missing build manifest entry: ${entry}`);
  return keys;
}

const workbookGraph = graph('index.html', true);
for (const key of workbookGraph) {
  if (manifest[key].name === 'author' || manifest[key].name === 'author-ui' || manifest[key].name === 'bootstrap') {
    throw new Error('The workbook must not download the Author application or its UI.');
  }
}

let failed = false;
for (const [entry, budget] of Object.entries(budgets)) {
  const files = new Set([entry]);
  const visited = new Set();
  for (const rootKey of await entryKeys(entry)) graph(rootKey, false, visited);
  for (const key of visited) {
    const chunk = manifest[key];
    files.add(chunk.file);
    for (const stylesheet of chunk.css ?? []) files.add(stylesheet);
    for (const asset of chunk.assets ?? []) files.add(asset);
  }
  let raw = 0; let gzip = 0;
  for (const file of files) {
    const content = await readFile(resolve(directory, file));
    raw += content.byteLength;
    gzip += gzipSync(content).byteLength;
  }
  console.log(`${entry}: ${(raw / 1000).toFixed(1)} kB raw, ${(gzip / 1000).toFixed(1)} kB gzip; initial budget ${budget / 1000} kB gzip`);
  if (gzip > budget) failed = true;
}
if (failed) throw new Error('An initial delivery budget was exceeded. Review the import graph and measured cost.');
console.log('Workbook/Author separation verified, including dynamic imports.');
