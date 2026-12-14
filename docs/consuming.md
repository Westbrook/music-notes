# Consuming the music-* elements

The `music-*` elements are the notation renderer's public surface: readable
musical HTML that renders as SVG in the browser. They are prepared as a
package within this repo — the root `package.json` declares the entry point,
types, and `sideEffects`, and `npm run build:lib` emits the built package to
`dist-lib/`.

The custom elements render in the browser (using shadow DOM, custom elements,
MutationObserver, ResizeObserver, and `document.fonts`), and guard browser
globals at module-evaluation time so SSR imports do not throw. For pure
Node/Edge server-side code, import the zero-DOM `music-notes/model` subpath.

## Installing

The package is not published to npm; consume it from the repo with a `file:`
dependency:

```sh
npm install file:/absolute/path/to/music-notes
```

The consumer gets the built package from `dist-lib/`. The repo declares a
`prepare` script that runs `npm run build:lib` automatically on install, so a
fresh `file:` install builds the library without any manual step. If your
environment blocks install scripts (npm's `allowScripts` gate, pnpm's
`onlyBuiltDependencies`, etc.), either allow `music-notes`'s `prepare` script
or run `npm run build:lib` in the repo before importing.

`dist-lib/` is gitignored build output — it is not committed, so a fresh clone
must be built (the `prepare` script handles this for `file:` installs).

## Import

```js
import 'music-notes';                // registers all music-* elements in browsers + full API
import 'music-notes/define';         // explicit registration entrypoint (SSR-safe no-op)
import { parsePitch, validateScore, describeScore, writtenToSoundingMidi, midiToFrequency } from 'music-notes/model';
import { createPlaybackPlan, renderPlayback, encodeWav } from 'music-notes/playback';
import { JA_SCORE_DESCRIPTION_MESSAGES } from 'music-notes/locales/ja';
```

Importing the root package registers every element as a side effect when
`customElements` is available and re-exports the full API: the element classes,
`readScore` / `serializeScore` / `describeScore`, the score model types, and the
engraving types. `music-notes/model` and `music-notes/locales/ja` have zero DOM
or VexFlow dependencies and are safe in any Node/SSR runtime. `music-notes/playback`
exports the headless `createPlaybackPlan()` planner (supporting staff
`transpose`, `useInstrumentDefaultTranspose`, `referenceA4Hz`, play-along staff
muting, and metronome clicks) plus the Web Audio `renderPlayback()` / `encodeWav()`
synthesizer.

The elements are intentionally small: the only runtime dependencies are
`lit` and the pinned `vexflow` package (which embeds the Bravura and Academico
fonts — no font CDN is required). The package does **not** depend on
`signal-polyfill`, `signal-utils`, or `@en-reve/*`; those are confined to the
Author workspace.

## Markup

Write the score as ordinary custom elements and let the elements render it:

```html
<music-staff clef="treble" key="G">
  <music-measure>
    <music-note pitch="F#4" duration="quarter"></music-note>
    <music-note pitch="D4" duration="quarter"></music-note>
  </music-measure>
</music-staff>
```

Always close custom elements explicitly (`<music-note ...></music-note>`, not
`<music-note ... />`). See [authoring.md](authoring.md) for the full grammar,
defaults, and the browser API.

## Waiting for a render

The surface renders asynchronously: it observes the source, validates it, and
lazy-loads the engraving adapter. Await `renderComplete` before reading
geometry or exporting the score:

```js
const staff = document.querySelector('music-staff');
await staff.renderComplete;
```

`renderComplete` resolves when the current render finishes — including when
the score reports an error, so check diagnostics rather than assuming success:

```js
for (const diagnostic of staff.diagnostics) {
  if (diagnostic.severity === 'error') console.error(diagnostic.message, diagnostic.sourceId);
}
```

`renderComplete` also rejects nothing — errors surface as diagnostics, never
as exceptions. `getSource(id)`, `getHitRegions()`, `getLayoutGeometry()`,
`toJSON()`, and `toHTML()` expose the accepted score and its geometry. Do not
edit the generated SVG; edit the source.

## Diagnostics

Invalid or unsupported notation is diagnosed rather than presented as a
successful engraving. Errors block engraving and printing-like paths;
warnings are surfaced as notices. The shadow root always embeds a diagnostics
panel for errors, and `data-diagnostics-presentation="errors"` (or the
reflected `diagnosticsPresentation = 'errors'` property) hides non-error
notices.

## What is not included

- The Author workspace (Write/Select/Listen/Pages, recovery, undo/redo, page
  printing) — a separate application on top of these same elements.
- The workbook demo (`index.html`) and its controls.
- The `signal-polyfill`/`signal-utils` state layer and the `@en-reve/*` UI layer.

## Building and checking the package

```sh
npm run build:lib      # emit dist-lib/ (ESM + .d.ts)
npm run check:library  # build, then smoke-test the built output
```

The smoke test (`tests/library-package.test.ts`) imports the built output —
never the source — and verifies that the exports resolve, the elements
self-register, and a surface renders its shell with the stylesheet embedded.
It skips visibly when `dist-lib/` does not exist, so the default `npm test`
stays green on a fresh clone.
