# Three Roads Playback Realization in Listen Mode

*   **Author:** Westbrook Johnson
*   **Status:** Implemented (2026-12-06)
*   **Date:** 2026-12-04

> [!NOTE]
> **Implementation sync (2026-12-06):** The design below is preserved as the original proposal; the shipped implementation includes these refinements:
> - **Transport:** Local model realization targets a SystemOne HTTP service (`src/authoring/road-realization-systemone.ts`, `GET {baseUrl}/health` pre-flight and `POST {baseUrl}/v1/systemone`, default `http://localhost:8765`) rather than calling Ollama `/api/chat` directly from the browser.
> - **Strategies & Lab:** Supports three `RealizationStrategy` modes (`measure-full-relative` default, `onset-full-relative`, `onset-single-relative`), plus an admin Realization Lab (`#road-admin-panel`).
> - **Repeats & navigation:** Realization is keyed per playback step via `realizationStepKey(stepIndex, eventId)` so repeated measures can realize freshly on each pass while preserving ties and per-voice reference continuity.
> - **UI & audio:** Listen settings and Three Roads controls use En Reve native popovers (`#listen-settings-panel`, `#listen-road-panel`, lazy-loaded via `./road-listen-controls.js`) and `<music-toast-region>` notifications; `renderPlayback()` renders stereo per-instrument procedural Web Audio (`piano`, `guitar`, `bass`, `trumpet`, `trombone`, `tenor-sax`).

--------------------------------------------------------------------------------

## Overview

Author's **Listen** mode currently plays back only pitched scores (`<music-note>` and `<music-chord>`). Compositions written in the **Three Roads** notation system (`<music-road>`) are rejected by [`createPlaybackPlan`](../../src/authoring/playback-plan.ts#L26) because Three Roads encodes relative melodic contour (`higher`, `same`, `lower`) and optional harmonic interval figures (`<music-interval>`) rather than fixed pitches.

This design expands Listen mode to **pre-realize** Three Roads compositions into an ephemeral, playable, and WAV-downloadable audio performance without mutating the authored `<music-road>` DOM or saved project files. When the active score or selected part contains Three Roads staves, Listen presents an explicit **Prepare** step before enabling **Play** and **Download WAV**. Preparation walks active staves in exact chronological onset order and resolves each Three Roads attack through either:

1. A built-in, zero-config, **Three-Roads-compliant deterministic realizer** (works offline and on iPad/Safari, and acts as the dev/test stub for the realization contract), or
2. A user-configured local **Ollama** endpoint targeting `d1-omni:2b` (pulled locally via `ollama pull d1-omni:2b`), given the score context, chronological cross-staff pitch history, per-staff practical range (default `C2–C5` with a two-tier `±3` semitone soft headspace), deterministic `<music-interval>` constraints, and optional stylistic instructions.

Realized performances exist only in memory for the active Listen session (downloadable as WAV on the spot, not persisted for later retrieval). Invalid model responses are recorded in a bounded in-memory session ring buffer (100-record cap) with a **Download evals (JSON)** export so prompt quality can be analyzed offline and fed into a future **Eval Studio** (backlog, with reciprocal **Upload eval (JSON)**).

## The Problem

Composers writing multi-part Three Roads music in Author (such as multi-staff scores with tuplets, cross-bar ties, and interval figures) currently cannot audition their pieces in Listen mode or export a listening WAV. Three constraints make a naive pitch-assignment solution invalid:

1. **Authored DOM integrity:** Music Notes treats authored musical HTML as the editable source of truth and forbids inventing or writing fixed pitches into `<music-road>` elements. Realized playback pitches must remain an ephemeral projection.
2. **Real-time latency and WAV parity:** Calling a local 2B generative model (`d1-omni:2b`) during live playback cannot meet musical timing deadlines (e.g., sixteenth notes or quintuplets at 80–120 BPM are ~120–190 ms apart, with simultaneous cross-staff attacks), and would make it impossible for **Play** and **Download WAV** to produce identical performances.
3. **Musical validity and range dead-ends:** A 2B generative model can violate Three Roads directional rules (`higher`/`same`/`lower` relative to the last main pitch in that voice), ignore deterministic `<music-interval>` spans, or drift into the top/bottom of an instrument's practical range (`C2–C5`) where no valid continuation exists. Meanwhile, `ListenController.refresh()` currently invalidates everything when tempo changes, and `author.html` has only ~400 bytes of initial gzip budget headroom (`643.6 / 644 kB`).

## Goals

*   Enable Author's Listen mode to pre-realize pure Three Roads scores and mixed pitched + Three Roads scores into an ephemeral `PlaybackPlan` playable in-browser and downloadable as a WAV file with identical pitch choices.
*   Preserve the authored `<music-road>` DOM, `Score` model, and [`AuthorProject`](../../src/authoring/types.ts) v1 schema unchanged; never write realized pitches back to source HTML or recovery storage.
*   Provide a built-in, offline-capable, Three-Roads-compliant deterministic realizer as the zero-config default, alongside an opt-in local Ollama (`d1-omni:2b`) endpoint configured via Base URL, per-staff practical range (`C2–C5` default), and optional style text (excluded by default).
*   Enforce Three Roads musical invariants on every realized pitch: per-`(staffId, voiceIndex)` reference tracking, tie-hold propagation (`continue`/`end` segments sustain the tie-start main pitch and harmonies without a new attack), exact `Rational` chronological cross-staff onset batching, deterministic `<music-interval>` harmony synthesis, and a mandatory $O(N)$ backward feasible-range pass with fail-fast pre-flight diagnostics.
*   Preserve one-click Listen (**Play** and **Download WAV** with no **Prepare** step) for pitched-only scores and pitched-only extracted parts.
*   Decouple ephemeral realization caching from tempo so adjusting BPM re-renders audio without re-querying Ollama.
*   Provide responsive cancellation (**Cancel** via `AbortController`) and **Restart** during Ollama preparation, direct CORS/connectivity failure reporting, and a 100-record in-memory failure eval ring buffer with **Download evals (JSON)** export.
*   Keep all realization, Ollama, eval-capture, and extended Three Roads Listen UI code behind the lazy `import('./listen-controller.js')` boundary so the `author.html` initial gzip budget (`644 kB`) and isolation of the standalone notation workbook (`index.html`) remain intact.

## Non-Goals

*   Writing realized pitches back into `<music-road>` elements, `Score` objects, exported HTML, or saved `.json` projects.
*   Persisting per-staff instrument ranges, stylistic instructions, or realized audio takes in `AuthorProject` v1, HTML attributes, or `localStorage` recovery (future persisted staff/bar metadata is deferred).
*   Adding an IndexedDB database to production Author for cross-session eval persistence.
*   Building an interactive mid-run Backtrack state machine or UI in v1 (superseded by the mandatory backward feasible-range pass + Cancel/Restart).
*   Real-time streaming LLM inference during playback.
*   Building the Eval Studio UI itself (tracked as a backlog item that will consume downloaded eval JSON via a reciprocal **Upload eval (JSON)** workflow).
*   Playback realization for single-line `rhythm` (`<music-rhythm>`) or improvised beat `slash` (`<music-slash>`) staves (still rejected in pre-flight before preparation starts).

## Open Questions

None. All architectural questions from brainstorming are resolved.

## Critical User Journeys (CUJs)

### CUJ 1: Audition and Export a Three Roads Score Offline (Built-In Realizer)

*   **Given:** A composer has a valid single-staff or multi-staff Three Roads composition open in Author (including offline or on iPad/Safari) and switches to **Listen** mode.
*   **When:** They keep the default built-in realizer (with default `C2–C5` practical range per staff), click **Prepare**, then click **Play** and **Download WAV**.
*   **Then:** Preflight validation runs the mandatory backward feasible-range pass, preparation completes without network access, **Play** and **Download WAV** become enabled and produce identical Three-Roads-compliant audio (including deterministic `<music-interval>` harmonies and sustained ties), adjusting tempo re-renders audio without re-preparing, and the authored `<music-road>` DOM and recovery state remain untouched.

### CUJ 2: Realize a Multi-Part Three Roads Score via Local Ollama (`d1-omni:2b`)

*   **Given:** A composer runs Ollama locally with `d1-omni:2b` pulled (`ollama pull d1-omni:2b`) and `OLLAMA_ORIGINS` allowing Author's origin, and opens a multi-staff Three Roads (or mixed pitched + Three Roads) score in Listen mode.
*   **When:** They select the local Ollama endpoint, enter the Base URL (e.g., `http://localhost:11434`), optionally adjust per-staff ranges and style text, and click **Prepare**.
*   **Then:** A `/api/tags` pre-flight verifies reachability and model availability, Listen walks exact-`Rational` chronological onset batches across active staves showing coarse measure/batch progress and a working **Cancel** button, validates every returned pitch against Three Roads rules and feasible bounds, retries invalid responses while recording failures in the in-memory eval buffer, and enables **Play**, **Download WAV**, and **Restart** once complete.

### CUJ 3: Blocked Endpoint / Repeated Model Failure Recovery and Eval Export

*   **Given:** A composer clicks **Prepare** with the Ollama endpoint selected, and either CORS/connectivity blocks the request or `d1-omni:2b` repeatedly returns invalid pitches on a batch.
*   **When:** The pre-flight fails or per-batch retries are exhausted.
*   **Then:** On pre-flight failure, Listen transitions to `failed` while preserving the authored score and captured eval records, displays a direct CORS/connectivity error naming the attempted URL, origin, `OLLAMA_ORIGINS`, local reachability, and HTTPS→HTTP restrictions, and offers a one-click switch to the built-in realizer. On exhausted retries, Listen transitions to `failed`, names the failing measure/beat and reason, offers **Restart** or switching to the built-in realizer, and lets the user export captured failure records via **Download evals (JSON)**. On `cause: 'infeasible'`, Listen surfaces a direct action to open and adjust the per-staff range controls.

### CUJ 4: Unchanged One-Click Listen for Pitched-Only Scores

*   **Given:** A composer opens a pitched-only score (or selects a pitched-only part from a mixed score) and switches to **Listen** mode.
*   **When:** Listen opens.
*   **Then:** No **Prepare** button or Three Roads realization controls appear, and **Play** and **Download WAV** are enabled immediately as before.

--------------------------------------------------------------------------------

## Technical Plan (Architecture)

### 1. System Boundaries and Lazy Delivery

All new realization logic, Ollama transport, in-memory eval capture, and Three Roads Listen UI live strictly behind Author's existing lazy `import('./listen-controller.js')` boundary ([`src/authoring/main.ts`](../../src/authoring/main.ts)). The static shell ([`src/authoring/ui/listening-tools.ts`](../../src/authoring/ui/listening-tools.ts)) renders `<music-road-listen-controls id="listen-road-controls" hidden></music-road-listen-controls>` directly in its Lit template (matching the native custom-element upgrade pattern used by `<music-update-banner>` in [`src/authoring/ui/author-shell.ts`](../../src/authoring/ui/author-shell.ts#L35)). The element definition bundles inside the lazy `listen-controller.js` chunk, keeping Lit in full ownership of the DOM and preserving the `644 kB` gzip initial budget on `author.html`. `src/model/` remains free of browser, network, and UI dependencies, and `AuthorProject` v1 / `<music-road>` DOM serialization are untouched.

```text
AuthorShell (static, initial bundle)
  └─ listening-tools.ts (transport bar + <music-road-listen-controls hidden>)
       │
       │ dynamic import('./listen-controller.js') on Listen mode
       ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Listen Module (lazy chunk)                                              │
│                                                                         │
│  <music-road-listen-controls> (Lit element: Prepare/Cancel/Restart,     │
│     provider toggle, Base URL, optional style, per-staff ranges,        │
│     progress bar, CORS/failure recovery, Download evals JSON)           │
│       │                                                                 │
│       ▼                                                                 │
│  ListenController (sole owner of ListenState union, AbortController,    │
│     runId/realizationId fencing, and 2-tier cache: realizationKey vs.   │
│     audioKey)                                                           │
│       │                                                                 │
│       ├──► road-realization-engine.ts (pure TS, exact Rational)         │
│       │     ├─ Preflight checks (reuses validateScore; rejects          │
│       │     │  rhythm/slash staves)                                     │
│       │     ├─ Mandatory O(N) backward feasible-range solver            │
│       │     │  (staff range + per-voice ±3 semitone soft headspace +    │
│       │     │   harmonyIntervalOffset bounds)                           │
│       │     ├─ Chronological onset-batch scheduler (formatRational)     │
│       │     ├─ DeterministicMockProvider (offline compliant default)    │
│       │     └─ Response validator (direction, bounds, ties, intervals)  │
│       │                                                                 │
│       ├──► road-realization-ollama.ts                                   │
│       │     ├─ OllamaProvider (/api/tags preflight + /api/chat per      │
│       │     │  onset batch, structural JSON format, corrective retry)   │
│       │     └─ EvalRecorder (100-item in-memory ring buffer, truncated  │
│       │        prompts/responses, JSON export)                          │
│       │                                                                 │
│       ▼  ReadonlyMap<EventId, number> (RealizationOverlay, all road IDs)│
│  createPlaybackPlan(score, startingBpm, realization?) (pure, sync)      │
│       │  (per-event Set deduplication before tie-merging,               │
│       │   harmonyIntervalOffset expansion, dynamics, articulations,     │
│       │   playback highlight cues)                                      │
│       ▼                                                                 │
│  renderPlayback() / encodeWav() (unchanged Web Audio + WAV pipeline)    │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2. Ephemeral Config Resolution

Per-staff practical ranges and optional style text are ephemeral Listen-session state keyed by stable `staff.id` (never array index), validated so `0 <= minMidi <= maxMidi <= 127` with default `C2–C5` (`36..72`) and empty style text. When persisted staff ranges or bar/staff style metadata are added to `AuthorProject` later, they can supply defaults underneath the ephemeral `staffRanges.get(staff.id)` lookup without changing the solver, providers, or `AuthorProject` v1 today.

### 3. Domain Realization Engine (Pure, Exact-`Rational`)

*   **Preflight & Mixed-Score Handling:**
    *   Reuse [`validateScore`](../../src/model/validate.ts) (which already enforces `unclosed-tie`, `orphan-tie`, `invalid-road-tie-direction`, and `road-tie-harmony-mismatch`) and reject any projected score containing unsupported `rhythm` or `slash` events before enabling or starting **Prepare**.
    *   If the projected score contains no `road` events (pitched-only score or pitched-only part), bypass preparation and retain immediate one-click **Play** / **Download WAV**.
    *   In mixed pitched + Three Roads scores, pitched `note`/`chord` events are never generated; they supply read-only harmonic context at matching onsets (via a shared `pitchToMidi()` helper) and play verbatim in `createPlaybackPlan`.
*   **Per-Voice Tracking & Tie Propagation:**
    *   Track reference pitch independently per `(staffId, voiceIndex)` key ([`docs/three-roads.md`](../../docs/three-roads.md)).
    *   Exclude road events with `tie === 'continue'` or `tie === 'end'` from pitch generation. Once the tie-start attack is realized with `mainMidi`, copy that exact `mainMidi` into `RealizationOverlay` for every linked `continue`/`end` event ID in the tie chain so `RealizationOverlay` maps **every** `road` event ID in the projected score. Rests preserve the voice's reference pitch without generating a note.
*   **Mandatory $O(N)$ Backward Feasible-Range Pass (Per-Voice Two-Tier `±3` Soft Headspace):**
    *   For each Three Roads voice `(staffId, voiceIndex)`, extract its sequence of attack events `e_0 .. e_{k-1}` (skipping rests and `continue`/`end` ties).
    *   For each attack `e_i`, compute its harmony span from attached `<music-interval>` markings using [`harmonyIntervalOffset`](../../src/model/index.ts#L11) (which returns signed semitone offsets relative to `mainMidi`):
        *   `maxAbove = max(0, ...offsets)`
        *   `minBelow = min(0, ...offsets)`
    *   Given a staff range `[rangeMin, rangeMax]`, the static main-pitch bounds for `e_i` are `[rangeMin - minBelow, rangeMax - maxAbove]` so both main pitch and written harmony tones fit within the range.
    *   Propagate bounds backward from `i = k - 1` down to `0`:
        *   If `e_{i+1}.pitchDirection === 'higher'`, tighten `hi_i = min(hi_i, hi_{i+1} - 1)`.
        *   If `e_{i+1}.pitchDirection === 'lower'`, tighten `lo_i = max(lo_i, lo_{i+1} + 1)`.
        *   If `e_{i+1}.pitchDirection === 'same'`, intersect `[lo_i, hi_i]` with `[lo_{i+1}, hi_{i+1}]`.
    *   **Per-voice two-tier `±3` soft headspace:** Run the backward pass first with the strict `[rangeMin, rangeMax]`. If any `lo_i > hi_i` for that voice, re-run that voice with expanded bounds `[max(0, rangeMin - 3), min(127, rangeMax + 3)]` and attach a `PlaybackPlan` notice naming the staff. If still unsatisfiable (`lo_i > hi_i`), fail fast before calling any provider with a diagnostic naming the staff, measure, and conflicting range/interval span (`cause: 'infeasible'`).
*   **Exact-`Rational` Chronological Onset Batching:**
    *   Compute measure offsets and event onsets using exact `Rational` arithmetic ([`src/model/rational.ts`](../../src/model/rational.ts): `add`, `compare`, `formatRational`) rather than floating-point beats, preventing drift across nested tuplets (the grammar permits tuplets up to `64:64` in `src/model/validate.ts`).
    *   Group simultaneous Three Roads attack events across active staves by canonical `formatRational(onset)` key in ascending chronological order.
    *   At each batch, compute each attacking event's live legal MIDI range `[liveLo, liveHi]` by intersecting its backward feasible bounds `[lo_i, hi_i]` with the directional constraint from `prevMain`:
        *   First attack in voice: `[lo_i, hi_i]`
        *   `higher`: `[max(lo_i, prevMain + 1), hi_i]`
        *   `same`: `[prevMain, prevMain]` (resolved deterministically without an Ollama call when every target in the batch is `same`, or passed as fixed when mixed with `higher`/`lower` voices at the same onset)
        *   `lower`: `[lo_i, min(hi_i, prevMain - 1)]`
    *   Because the backward pass succeeded, `[liveLo, liveHi]` is guaranteed non-empty for every attack in every batch.

### 4. `RealizationProvider` Adapters

*   **`DeterministicMockProvider`:** Pure, offline-ready provider. Selects a Three-Roads-compliant MIDI pitch inside `[liveLo, liveHi]` using corridor-midpoint selection (`Math.round((liveLo + liveHi) / 2)`), ignoring `styleText` and `baseUrl`.
*   **`OllamaProvider` (`d1-omni:2b`):**
    *   **Pre-flight:** Validates `baseUrl` (`http:`/`https:` origin only, stripping credentials/query/fragment), runs `GET {baseUrl}/api/tags`, verifies connectivity/CORS, and checks exact model/tag availability (`model.name === model`).
    *   **Per-onset request:** Sends `POST {baseUrl}/api/chat` (`stream: false`) per chronological onset batch with a static system message first (preserving Ollama KV-cache prefix reuse across consecutive onsets) and a stable structural JSON `format` schema (`{ pitches: Record<string, integer> }`). The user message provides bounded `recentHistory` (last 16 realized onsets across active staves), `simultaneousPitched` context, `lookahead` (next 8 attacks per active voice), exact `[liveLo, liveHi]` bounds and `<music-interval>` offsets per target, optional `styleText` (≤ 500 chars, framed as untrusted data), and `retryNonce`.
    *   **Client-side validation & retry:** Every response is validated client-side for required `eventId`s, integer MIDI values, direction relative to `prevMain`, and `[liveLo, liveHi]` bounds. On failure, `EvalRecorder` logs the failure and retries up to `3` attempts: attempt 2 sends a single corrective `/api/chat` turn including `validationDetail` at low temperature (`0.2`); attempt 3 falls back to a clean-context retry with incremented `seed` and stepped `temperature` (`0.4`).
    *   **CORS/connectivity diagnostics:** Because browsers surface CORS rejections (`OLLAMA_ORIGINS`), unreachable local daemons, and HTTPS→HTTP mixed-content/Private Network Access blocks as opaque `TypeError` on `fetch()`, errors name the attempted URL, current page origin, `OLLAMA_ORIGINS`, local reachability, and HTTPS→HTTP restrictions, paired with a one-click switch to the built-in realizer.

### 5. `ListenController` State Machine, Two-Tier Cache, and `createPlaybackPlan`

`ListenController` is the sole owner of the explicit `ListenState` discriminated union (`idle | preparing | failed | rendering | ready | playing | paused`), per-Prepare `AbortController`, and two-tier cache:

*   **Two-Tier Cache Keys (via `JSON.stringify([...])`):**
    *   `realizationKey`: `[documentId, sourceHtml, parts, instructionScopes, activePartId, provider, baseUrl, model, styleText, staffRanges]` (where `instructionScopes` is the `AuthorProject` map controlling whether direction markings appear in full score or extracted parts). Changes here abort any in-flight Prepare, discard `RealizationOverlay`, and return to `idle`.
    *   `audioKey`: `[realizationId, startingBpm]`. Changing `#listen-tempo` or clicking **Use score tempo** clears only `audioKey`, keeping `RealizationOverlay` intact and re-running only `createPlaybackPlan` + `renderPlayback` without re-querying Ollama.
*   **Concurrency Fencing & Cancellation:** Every async `preflight`, `realizeBatch`, and `renderPlayback` completion verifies that `runId`/`realizationId` still matches current state before committing. Clicking **Cancel**, editing the score, changing part/provider/ranges, leaving Listen mode (`!snapshot.active`), `pagehide`, or `dispose()` aborts the active `AbortController`. Clicking **Restart** stops active Web Audio playback before clearing `realizationId` and starting a fresh preparation.
*   **Synchronous `createPlaybackPlan` Extension:** Add optional `realization?: ReadonlyMap<string, number>` to `createPlaybackPlan(score, startingBpm?, realization?)`. For each `road` event:
    *   Look up `mainMidi = realization.get(event.id)`; throw if `realization` is absent or missing `event.id`.
    *   Expand harmony tones via `harmonyIntervalOffset()` on `event.markings` and verify every expanded MIDI pitch is in `0..127`.
    *   Deduplicate `[mainMidi, ...harmonyMidis]` with `new Set(...)` **per event before** entering the existing `ties` map loop (preventing tie-key collisions on unison or enharmonic intervals), then flow through existing dynamics, articulations, and playback-highlight `cues` generation.

### 6. In-Memory Eval Capture and Listen UI

*   **`EvalRecorder`:** Bounded 100-record in-memory FIFO ring buffer owned by `ListenController` (never writes to `localStorage` or [`RecoveryStore`](../../src/authoring/storage.ts)). Truncates both `promptPayload` and `rawResponse` to `16_384` UTF-16 code units, tags each record with `category: 'transport' | 'model'`, and exports `three-roads-evals.json` via a local `triggerBlobDownload()` helper in `listen-controller.ts`.
*   **Progressive Disclosure UI:** `<music-road-listen-controls>` stays `hidden` for pitched-only scores. For Three Roads / mixed scores, the primary dock shows **Prepare** (**Cancel** while preparing, **Restart** when ready/failed) and a coarse `<progress>` bar, while **Play** and **Download WAV** stay disabled until `state.kind === 'ready'`. A collapsed `<details>` ("Three Roads playback settings") holds Engine, Base URL, optional Style text (hidden/disabled for built-in realizer), per-staff min/max pitch selectors (scoped to Three Roads staves, labeled by authored staff label), and **Download evals (JSON)**. `#listen-status` (`role="status"`) announces stage transitions and measure boundaries, not every onset.

--------------------------------------------------------------------------------

## Alternatives Considered

### Alternative A: Real-Time Note-by-Note Inference During Playback

*   **Pros:** Eliminates an explicit **Prepare** wait before sound starts and requires no upfront realization pass.
*   **Cons:** A local 2B model (`d1-omni:2b`) cannot reliably answer within musical timing deadlines (e.g., sixteenth notes and tuplets at 80–120 BPM are ~120–190 ms apart, with simultaneous cross-staff attacks), causing audible stalls; breaks WAV parity because **Download WAV** still requires a complete upfront note list.
*   **Reason for Rejection:** Pre-realization eliminates model-inference stalls during playback and guarantees identical pitch choices between **Play** and **Download WAV**.

### Alternative B: Adaptive Phrase-Window Batching (1–2 Measures per Request)

*   **Pros:** Reduces Ollama HTTP round-trips 4–8x on the happy path and lets the model phrase across a full measure in one response.
*   **Cons:** Larger multi-onset JSON schemas increase single-token syntax or constraint errors on a 2B model; when windows fail validation and fall back to single-onset retries, total latency and prompt complexity can exceed single-onset batching.
*   **Reason for Rejection:** v1 uses single chronological onset batches per Ollama request to maximize constraint compliance on `d1-omni:2b` and limit retries to a single onset batch.

### Alternative C: Optional Feasible-Range Pass + Interactive Mid-Run Backtrack UI

*   **Pros:** Lets the model roam freely across the staff range without pre-tightened bounds and allows manual step-back recovery if a voice gets trapped.
*   **Cons:** Leaves greedy sequential selection vulnerable to ceiling/floor dead-ends (e.g., `higher` from `C5`), requiring a checkpoint/rollback state machine and algorithmic "Backtrack" UI jargon to recover from preventable failures.
*   **Reason for Rejection:** Making the $O(N)$ backward feasible-range pass mandatory prevents range dead-ends before calling Ollama, so v1 needs only **Cancel** and **Restart** (plus optional fallback to the built-in realizer).

### Alternative D: Storing Eval Failure Records in `localStorage` or IndexedDB

*   **Pros:** Persists model failure traces across browser reloads without requiring immediate export.
*   **Cons:** `localStorage` shares a ~5 MB per-origin quota with `RecoveryStore`, where 100 full-context eval records (0.8–3.5 MB) risk triggering `QuotaExceededError` and breaking composition recovery. IndexedDB avoids the `localStorage` quota collision but introduces Music Notes' first IndexedDB schema, version-change lifecycle, and private-mode failure surface into production Author solely for developer LLM debugging telemetry.
*   **Reason for Rejection:** v1 keeps eval failures in a bounded 100-record in-memory session ring buffer with **Download evals (JSON)**, paired with a reciprocal **Upload eval (JSON)** backlog item for the future Eval Studio.

### Alternative E: Persisting Instrument Range and Style in `AuthorProject` v1 Immediately

*   **Pros:** Saves per-staff playback range and stylistic prompts alongside the composition across reloads and file exports.
*   **Cons:** Expands `AuthorProject` v1 schema and canonical musical HTML grammar before real usage validates the right per-staff/per-bar metadata shape.
*   **Reason for Rejection:** Keep range (`C2–C5` default) and optional style (excluded by default) as ephemeral Listen-session settings keyed by stable `staff.id` so future persisted metadata can layer underneath without breaking `AuthorProject` v1.

--------------------------------------------------------------------------------

## Risks & Mitigations

*   **Sequential Ollama latency ceiling:** Dense 3-minute scores (500–1,500+ onsets) can take several minutes on CPU-bound local Ollama. *Mitigation:* Display a non-blocking warning above `120` onsets suggesting selecting a single part; cap `recentHistory` to the last `16` realized onsets and `lookahead` to the next `8` attacks per voice; keep static Three Roads rules in the system message prefix for Ollama KV-cache reuse; wire `AbortController` to **Cancel** and mode/part switches.
*   **Ollama GBNF / JSON Schema numeric-bound limitations:** Dynamic per-request `minimum`/`maximum` bounds can fail or add grammar-compilation overhead in llama.cpp. *Mitigation:* Use a stable structural JSON `format` schema (`{ pitches: Record<string, integer> }`), communicate exact `[liveLo, liveHi]` bounds in the prompt, and enforce all numeric/directional bounds in client-side TypeScript validation with corrective retry.
*   **Browser CORS, Private Network Access, and HTTPS→HTTP blocks:** GitHub Pages (`https://`) and Safari/iOS restrict requests to `http://localhost:11434`, and `fetch()` collapses CORS, unreachable daemon, and mixed-content errors into opaque `TypeError`. *Mitigation:* Run `/api/tags` pre-flight first, report all indistinguishable causes plainly (URL, origin, `OLLAMA_ORIGINS`, reachability, HTTPS→HTTP), and provide a one-click switch to the offline built-in realizer. (`build/service-worker.js` ignores cross-origin `POST`s and non-scope URLs.)
*   **Initial `author.html` gzip budget (~400 bytes headroom):** `author.html` sits at `643.6 / 644.0 kB` gzip. *Mitigation:* Keep all new JS/UI inside the lazy `listen-controller.js` chunk and add only `<music-road-listen-controls id="listen-road-controls" hidden></music-road-listen-controls>` (~60 bytes) to static `listening-tools.ts`; verify with `npm run check:bundle`.
*   **URL & prompt security boundaries:** Free-form `baseUrl` could send score data to unintended hosts, and unbounded `styleText`/`staffLabel` could overflow a 2B context window. *Mitigation:* Validate `baseUrl` (`http:`/`https:` origin only, strip credentials/query/fragment, warn when non-loopback), cap `styleText` at `500` chars and `staffLabel` at `80` chars inside explicit untrusted-data delimiters, and disclose local-endpoint transmission in Playback details.
*   **Audio rendering ceiling:** Expanding `<music-interval>` harmonies multiplies sounding note counts against [`playback-plan.ts`](../../src/authoring/playback-plan.ts#L114)'s 10-minute / 25,000-note limit. *Mitigation:* Count expanded harmony notes toward the existing cap and surface the existing clear error if exceeded.

--------------------------------------------------------------------------------

## Detailed Implementation

All new modules live under `src/authoring/` and are imported exclusively through the lazy `import('./listen-controller.js')` boundary in [`src/authoring/main.ts`](../../src/authoring/main.ts), keeping `author.html` within `644 kB` gzip and `index.html` isolated from Author.

### Phase 1 — Domain Engine, Deterministic Mock, and `createPlaybackPlan` Extension

#### Files to Create

1. **`src/authoring/road-realization-engine.ts`**
   * **What:** Co-locate shared realization types and implement the pure, browser-independent engine and deterministic mock:
     * **Exported types:**
       * `StaffRange = { readonly minMidi: number; readonly maxMidi: number }` (`DEFAULT_STAFF_RANGE = { minMidi: 36, maxMidi: 72 }`, validated `0 <= minMidi <= maxMidi <= 127`).
       * `RealizationConfig = { readonly provider: 'mock' | 'ollama'; readonly baseUrl: string; readonly model: string; readonly styleText: string; readonly staffRanges: ReadonlyMap<string, StaffRange> }`.
       * `RealizationOverlay = ReadonlyMap<string, number>` (maps **every** `road` `event.id`, including `continue`/`end` tie holds bound to their tie-start `mainMidi`).
       * `BatchTarget = { readonly eventId: string; readonly staffId: string; readonly staffLabel: string; readonly voiceIndex: number; readonly measureNumber: string; readonly direction: 'higher' | 'same' | 'lower'; readonly prevMainMidi: number | null; readonly liveLo: number; readonly liveHi: number; readonly intervalOffsets: readonly number[] }`.
       * `FixedPitchContext = { readonly staffId: string; readonly staffLabel: string; readonly midiPitches: readonly number[] }`.
       * `HistoryEntry = { readonly onsetRational: string; readonly notes: readonly { readonly staffId: string; readonly voiceIndex: number; readonly mainMidi: number }[] }`.
       * `LookaheadEntry = { readonly staffId: string; readonly voiceIndex: number; readonly directions: readonly ('higher' | 'same' | 'lower')[] }`.
       * `BatchRequest`, `BatchResult = { readonly pitches: Readonly<Record<string, number>>; readonly rawResponse: string; readonly httpStatus: number | null; readonly latencyMs: number }`, `RealizationProvider = { readonly id: 'mock' | 'ollama'; preflight?(signal: AbortSignal): Promise<void>; realizeBatch(request: BatchRequest, signal: AbortSignal): Promise<BatchResult> }`.
     * **Functions:**
       * `pitchToMidi(pitch: Pitch): number` (shared with `playback-plan.ts`).
       * `scoreHasRoadEvents(score: Score): boolean`.
       * `prepareRoadPlan(score: Score, staffRanges: ReadonlyMap<string, StaffRange>): { readonly batches: readonly OnsetBatch[]; readonly tieChains: ReadonlyMap<string, readonly string[]>; readonly notices: readonly string[]; readonly totalOnsets: number }` — runs `validateScore(score)`, rejects `rhythm`/`slash`, runs the per-voice backward feasible-range pass using `harmonyIntervalOffset` from [`src/model/index.ts`](../../src/model/index.ts#L11) (tier-1 strict range, tier-2 per-voice `±3` clamped to `0..127` emitting `'Expanded <staffLabel> range by ±3 semitones to fit the written contour.'`, else throwing an `InfeasibleRangeError` naming staff/measure/span), and groups attacks by canonical `formatRational(onset)` from [`src/model/rational.ts`](../../src/model/rational.ts#L90-L96).
       * `validateBatchPitches(targets: readonly BatchTarget[], pitches: Readonly<Record<string, number>>): { readonly ok: true; readonly resolved: ReadonlyMap<string, number> } | { readonly ok: false; readonly failureCode: 'missing-event' | 'direction-violation' | 'range-violation'; readonly detail: string }` — verifies every target `eventId` is present with an integer MIDI value inside `[liveLo, liveHi]` and obeying `direction` relative to `prevMainMidi`.
       * `DeterministicMockProvider`: implements `RealizationProvider`, picking `Math.round((target.liveLo + target.liveHi) / 2)` per target.
   * **Why:** Co-locating types with the pure engine matches `src/authoring/` conventions and makes all musical constraint math deterministically unit-testable without a browser or Ollama server.

2. **`tests/road-realization-engine.test.ts`**
   * **What:** Unit tests covering backward feasible-range propagation, per-voice tier-2 `±3` soft headspace + notice emission, unsatisfiable range/interval fail-fast diagnostics, exact-`Rational` cross-staff tuplet batching (`formatRational`), tie-hold exclusion and tie-start propagation, per-`(staffId, voiceIndex)` reference isolation, mixed pitched + Three Roads context, validator rejection of missing IDs / non-integers / direction violations / out-of-range values, and `DeterministicMockProvider` compliance.
   * **Why:** Verifies the enumerated musical invariants and deterministic mock behavior before wiring HTTP or UI.

#### Files to Modify

1. **`src/authoring/playback-plan.ts`**
   * **What:** Import `pitchToMidi` from `./road-realization-engine.js` (or keep a shared helper in `playback-plan.ts` exported to the engine to avoid pulling engine code into pitched-only paths) and extend `createPlaybackPlan(score, startingBpm?, realization?)`. For `road` events: throw the existing error when `realization` is absent; throw a specific error if `realization` is missing `event.id` or if any expanded `mainMidi + offset` is outside `0..127`; deduplicate `[mainMidi, ...harmonyMidis]` with `new Set(...)` **per event before** entering the `ties` loop; keep throwing on `rhythm`/`slash` even when `realization` is provided.
   * **Why:** Reuses `createPlaybackPlan`'s timing, tie, dynamics, and articulation logic (and downstream Web Audio / WAV consumers) without mutating `Score` or `<music-road>` DOM, while preventing unison/enharmonic tie collisions.

2. **`tests/authoring-playback.test.ts`**
   * **What:** Add unit tests for `createPlaybackPlan(score, startingBpm?, realization?)` covering Three Roads realization, deterministic `<music-interval>` expansion, unison/tied interval deduplication, missing overlay entry errors, out-of-`0..127` harmony errors, and `rhythm`/`slash` rejection even when `realization` is passed.
   * **Why:** Verifies `playback-plan.ts` changes in isolation.

*   **Phase 1 Verification:** `npx vitest run tests/road-realization-engine.test.ts tests/authoring-playback.test.ts && npm run typecheck`.

---

### Phase 2 — Ollama Provider and In-Memory Eval Recorder

#### Files to Create

1. **`src/authoring/road-realization-ollama.ts`**
   * **What:** Implement `OllamaProvider` and `EvalRecorder` with explicit constants and schemas:
     * **Constants:** `DEFAULT_OLLAMA_BASE_URL = 'http://localhost:11434'`, `DEFAULT_OLLAMA_MODEL = 'd1-omni:2b'`, `PREFLIGHT_TIMEOUT_MS = 5_000`, `BATCH_TIMEOUT_MS = 30_000`, `MAX_RETRIES = 3`, `ONSET_WARNING_THRESHOLD = 120`, `HISTORY_WINDOW = 16`, `LOOKAHEAD_WINDOW = 8`, `MAX_STYLE_CHARS = 500`, `MAX_STAFF_LABEL_CHARS = 80`, `MAX_EVAL_RECORDS = 100`, `MAX_FIELD_CHARS = 16_384`.
     * **`validateOllamaBaseUrl(raw: string): { origin: string; isLoopback: boolean }`:** Requires `http:`/`https:`, strips credentials/query/fragment, flags non-loopback hosts (`localhost`, `127.0.0.1`, `[::1]`).
     * **`OllamaProvider`:**
       * `preflight(signal)`: `GET {origin}/api/tags` (`AbortSignal.any([signal, AbortSignal.timeout(PREFLIGHT_TIMEOUT_MS)])`); verifies `models.some(m => m.name === model)` (exact match); classifies opaque `TypeError` with direct URL / origin / `OLLAMA_ORIGINS` / reachability / HTTPS→HTTP error.
       * `realizeBatch(request, signal)`: `POST {origin}/api/chat` (`stream: false`, `AbortSignal.any([signal, AbortSignal.timeout(BATCH_TIMEOUT_MS)])`) with static system-message prefix (KV-cache friendly), stable structural JSON `format` schema (`{ type: 'object', properties: { pitches: { type: 'object', additionalProperties: { type: 'integer' } } }, required: ['pitches'] }`), and bounded user prompt.
       * **Retry orchestration (`realizeScoreWithProvider`):** Attempt 1 uses `temperature = 0.2, seed = 1`; on validation failure, attempt 2 sends 1 corrective turn with the failed `rawResponse` + `validationDetail` at `temperature = 0.2, seed = 2`; attempt 3 sends a clean-context retry with fresh `retryNonce`, `temperature = 0.4, seed = 3`. Non-2xx HTTP responses and timeouts are classified separately from `fetch` `TypeError`.
     * **`EvalRecorder`:** In-memory FIFO ring buffer (`record(entry)`, `entries()`, `count()`, `clear()`, `toExportJson()` returning `{ schemaVersion: 1, exportedAt, count, records }`). Truncates both `promptPayload` and `rawResponse` to `16_384` UTF-16 code units (appending `'…[truncated]'`) and tags every record with `category: 'transport' | 'model'`.
   * **Why:** Isolates HTTP transport, prompt framing, retry policy, and eval capture in one lazy-loaded module with injectable `fetch` for deterministic unit tests.

2. **`tests/road-realization-ollama.test.ts`**
   * **What:** Unit tests with injected mock `fetch` covering `validateOllamaBaseUrl` (scheme rejection, credential stripping, loopback detection), `/api/tags` pre-flight (exact model match, missing model, CORS/network `TypeError`, timeout), `/api/chat` payload structure and static system prefix, attempt-2 corrective turn and attempt-3 clean-context seed retry, retry exhaustion, non-2xx HTTP errors, `AbortController` cancellation, `EvalRecorder` 100-item FIFO eviction + 16,384-char truncation on both `promptPayload` and `rawResponse` + `'transport' | 'model'` tagging, and JSON export envelope format.
   * **Why:** Verifies the mocked transport, retry, abort, and eval-export paths deterministically without a live Ollama server.

*   **Phase 2 Verification:** `npx vitest run tests/road-realization-ollama.test.ts && npm run typecheck`.

---

### Phase 3 — Lazy Listen UI, `ListenController` State Machine, Integration Tests, and Docs

#### Files to Create

1. **`src/authoring/road-listen-controls.ts`**
   * **What:** Implement `<music-road-listen-controls>` (Lit custom element bundled inside the lazy `listen-controller.js` chunk):
     * **Properties:** `state: ListenState`, `config: RealizationConfig`, `staves: readonly { id: string; label: string }[]`, `evalCount: number`, `onsetWarning: string | null`, `nonLoopbackWarning: boolean`.
     * **Events:** `road-prepare`, `road-cancel`, `road-restart`, `road-config-change` (detail: partial `RealizationConfig`), `road-use-mock`, `road-download-evals`.
     * **UI:** Hidden when `staves.length === 0`. Shows **Prepare** / **Cancel** / **Restart**, coarse `<progress>` (`batchIndex / totalBatches`), failure banner (with **Use built-in realizer** on provider failure or **Adjust range** opening settings on `cause: 'infeasible'`), and collapsed `<details>` ("Three Roads playback settings") containing Engine selector, Base URL + non-loopback warning, Style text (≤ 500 chars, hidden/disabled for built-in realizer), per-staff min/max native pitch `<select>` controls (`C1`–`C7`, default `C2`–`C5`), and **Download evals (JSON)** (enabled when `evalCount > 0`).
   * **Why:** Keeps Lit in full ownership of dynamic per-staff controls, keeps the bottom dock uncluttered for pitched-only scores, and stays completely inside the lazy `listen-controller.js` chunk.

#### Files to Modify

1. **`src/authoring/ui/listening-tools.ts`**
   * **What:** Add `<music-road-listen-controls id="listen-road-controls" hidden></music-road-listen-controls>` directly inside `#listen-tools`, and update Playback details copy to disclose that score context is sent to a local Ollama endpoint only when explicitly selected.
   * **Why:** Uses native custom-element upgrade (~60 bytes static HTML, zero static JS import) to stay within the `644 kB` initial `author.html` gzip budget.

2. **`src/authoring/listen-controller.ts`**
   * **What:**
     * Import `./ui/road-listen-controls.js` so `<music-road-listen-controls>` upgrades when Listen lazy-loads.
     * Replace implicit state flags with the explicit `ListenState` discriminated union (`idle | preparing | failed | rendering | ready | playing | paused`) with `runId` / `realizationId` stale-completion fencing.
     * Split cache invalidation using `JSON.stringify([...])` into `realizationKey` (score/part + realization config) and `audioKey` (`realizationId` + `startingBpm`); update `#listen-tempo` and `#listen-score-tempo` handlers (`listen-controller.ts:43–47`) to clear only `audioKey`.
     * Wire per-Prepare `AbortController` into **Cancel**, score/part/config changes, leaving Listen mode (`!snapshot.active`), `pagehide`, and `dispose()`; stop active Web Audio playback on **Restart**.
     * Extract a local `triggerBlobDownload(blob: Blob, filename: string)` helper inside `listen-controller.ts` for both WAV downloads and `three-roads-evals.json`.
     * Throttle `#listen-status` (`role="status"`) announcements to stage transitions and measure boundaries (`Preparing Three Roads… bar M`, `Ready · ephemeral realization (score unchanged)`).
   * **Why:** Replaces implicit state flags with a discriminated union to prevent invalid state transitions, prevents leaked Ollama requests, preserves realized takes across tempo edits, and keeps pitched-only scores on the one-click path.

3. **`tests/authoring-listen-controller.test.ts`**
   * **What:** Add `<music-road-listen-controls id="listen-road-controls" hidden></music-road-listen-controls>` to the minimal DOM fixture and add integration tests verifying: pitched-only scores bypass Prepare; Three Roads scores disable Play/WAV until Prepare succeeds; tempo changes reuse cached `RealizationOverlay` without re-calling the provider; score edits invalidate and abort in-flight Prepare; Restart stops active playback; authored `<music-road>` DOM is unchanged before and after Prepare/Play/Download WAV.
   * **Why:** Prevents fixture regressions and verifies controller state transitions, cache isolation, and DOM non-mutation.

4. **`docs/author-workspace.md` and `docs/three-roads.md`**
   * **What:** Document Three Roads Listen preparation, built-in realizer vs. local Ollama (`d1-omni:2b`, `OLLAMA_ORIGINS`) setup, ephemeral per-staff ranges/style, and **Download evals (JSON)** (plus the Eval Studio **Upload eval (JSON)** backlog note).
   * **Why:** Keeps user-facing and notation documentation accurate per `AGENTS.md`.

*   **Phase 3 Verification:** `npm test && npm run typecheck && npm run check:icons && npm run build && npm run check:bundle` (confirming `author.html` stays within `644 kB` gzip and `index.html` stays isolated from Author).
*   **Manual Live-Ollama Verification:** Against a local `ollama serve` with `d1-omni:2b` pulled and a multi-staff Three Roads score (such as the user's *Sugarplum Tango* project), verify `/api/tags` pre-flight, multi-staff realization, **Cancel** mid-run, tempo adjustment without re-realization, **Download WAV**, CORS error reporting when `OLLAMA_ORIGINS` is unset, and **Download evals (JSON)**.
