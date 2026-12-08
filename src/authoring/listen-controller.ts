import { buildProjection } from './projection.js';
import { createPlaybackPlan } from './playback-plan.js';
import type { PlaybackPlan } from './playback-plan.js';
import { encodeWav, renderPlayback } from './playback-audio.js';
import {
  DEFAULT_REALIZATION_STRATEGY,
  DeterministicMockProvider,
  InfeasibleRangeError,
  prepareRoadPlan,
  roadStavesOf,
  scoreHasRoadEvents,
  strategyInfoOf,
} from './road-realization-engine.js';
import type {
  ListenState,
  RealizationConfig,
  RealizationOverlay,
  RealizationRunRecord,
  RoadPreparationPlan,
} from './road-realization-engine.js';
import {
  DEFAULT_OLLAMA_BASE_URL,
  DEFAULT_OLLAMA_MODEL,
  EvalRecorder,
  OllamaProvider,
  ONSET_WARNING_THRESHOLD,
  RealizationFailureError,
  realizeScoreWithProvider,
  validateOllamaBaseUrl,
} from './road-realization-ollama.js';
import type { RoadListenControls } from './road-listen-controls.js';
import './road-listen-controls.js';
import { setControlDisabled } from '../ui/control-state.js';
import { effectiveParts, partLabel } from './part-label.js';
import type { AuthorProject } from './types.js';
import type { Score } from '../model/types.js';

interface ListenSnapshot { project: AuthorProject; partId: string; active: boolean; hasDrafts: boolean }
interface ListenOptions {
  control: <T extends HTMLElement = HTMLElement>(id: string) => T;
  snapshot: () => ListenSnapshot;
  highlight: (ids: readonly string[]) => void;
  fetchImpl?: typeof fetch;
}
const MAX_COMPARISON_RUNS = 20;
const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

/** Owns ephemeral transport/cache only; never writes a project or reads recovery. */
export class ListenController {
  private readonly abort = new AbortController();
  private readonly evalRecorder = new EvalRecorder();
  private prepareAbort?: AbortController;
  private state: ListenState = { kind: 'idle', needsPrepare: false };
  private config: RealizationConfig = {
    provider: 'mock',
    baseUrl: DEFAULT_OLLAMA_BASE_URL,
    model: DEFAULT_OLLAMA_MODEL,
    styleText: '',
    staffRanges: new Map(),
    strategy: DEFAULT_REALIZATION_STRATEGY,
  };
  private currentScore?: Score;
  private fullScore?: Score;
  private roadStaves: readonly { readonly id: string; readonly label: string }[] = [];
  private realization?: { readonly id: string; readonly overlay: RealizationOverlay; readonly notices: readonly string[] };
  private runs: RealizationRunRecord[] = [];
  private sourceScoreKey = '';
  private plan?: PlaybackPlan;
  private buffer?: AudioBuffer;
  private pending?: Promise<AudioBuffer>;
  private context?: AudioContext;
  private source?: AudioBufferSourceNode;
  private generation = 0;
  private runSeq = 0;
  private action = 0;
  private realizationKey = '';
  private audioKey = '';
  private documentId = '';
  private tempo?: number;
  private metronome = false;
  private excludedPartIds = new Set<string>();
  private renderedPartsKey = '';
  private offset = 0;
  private started = 0;
  private frame = 0;
  private disposed = false;
  private highlighted = '';
  private lastAnnouncedMeasure = '';
  private onsetWarning: string | null = null;
  private nonLoopbackWarning = false;

  private readonly options: ListenOptions;

  constructor(options: ListenOptions) {
    this.options = options;
    const bind = (id: string, type: string, callback: () => void): void => options.control(id).addEventListener(type, callback, { signal: this.abort.signal });
    bind('listen-play', 'click', () => { if (this.source) this.pause(); else void this.play(); });
    bind('listen-stop', 'click', () => this.stop());
    bind('listen-download', 'click', () => { void this.download(); });
    bind('listen-tempo', 'change', () => {
      this.tempo = options.control<HTMLInputElement>('listen-tempo').valueAsNumber;
      this.audioKey = '';
      this.refresh();
    });
    bind('listen-score-tempo', 'click', () => {
      this.tempo = undefined;
      this.audioKey = '';
      this.refresh();
    });
    this.optionalControl('listen-metronome')?.addEventListener('click', () => {
      this.metronome = !this.metronome;
      this.audioKey = '';
      this.refresh();
    }, { signal: this.abort.signal });
    this.optionalControl('listen-parts-list')?.addEventListener('change', event => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement) || !target.dataset.listenPartId) return;
      const partId = target.dataset.listenPartId;
      if (target.checked) this.excludedPartIds.delete(partId);
      else this.excludedPartIds.add(partId);
      this.audioKey = '';
      this.refresh();
    }, { signal: this.abort.signal });
    this.optionalControl('listen-parts-include-all')?.addEventListener('click', () => {
      if (!this.excludedPartIds.size) return;
      this.excludedPartIds.clear();
      this.audioKey = '';
      this.refresh();
    }, { signal: this.abort.signal });
    const roadControls = this.roadControls();
    if (roadControls) {
      roadControls.addEventListener('road-prepare', () => { void this.startRoadPrepare(); }, { signal: this.abort.signal });
      roadControls.addEventListener('road-cancel', () => this.cancelRoadPrepare(), { signal: this.abort.signal });
      roadControls.addEventListener('road-restart', () => { this.stop(); void this.startRoadPrepare(true); }, { signal: this.abort.signal });
      roadControls.addEventListener('road-use-mock', () => {
        this.config = { ...this.config, provider: 'mock' };
        this.realizationKey = '';
        this.refresh();
        void this.startRoadPrepare(true);
      }, { signal: this.abort.signal });
      roadControls.addEventListener('road-config-change', (event: Event) => {
        const patch = (event as CustomEvent<Partial<RealizationConfig>>).detail;
        this.config = { ...this.config, ...patch };
        this.updateNonLoopbackWarning();
        this.realizationKey = '';
        this.refresh();
      }, { signal: this.abort.signal });
      roadControls.addEventListener('road-download-evals', () => this.downloadEvals(), { signal: this.abort.signal });
      roadControls.addEventListener('road-load-run', (event: Event) => {
        const runId = (event as CustomEvent<{ runId: string }>).detail?.runId;
        if (runId) this.loadRecordedRun(runId);
      }, { signal: this.abort.signal });
      roadControls.addEventListener('road-export-comparison', () => this.exportComparison(), { signal: this.abort.signal });
      roadControls.addEventListener('road-clear-runs', () => {
        this.runs = [];
        this.syncRoadControls();
      }, { signal: this.abort.signal });
    }
    window.addEventListener('pagehide', () => { this.cancelRoadPrepare(true); this.stop(); }, { signal: this.abort.signal });
  }

  private optionalControl<T extends HTMLElement = HTMLElement>(id: string): T | null {
    try {
      return this.options.control<T>(id) ?? null;
    } catch {
      return null;
    }
  }

  private roadControls(): RoadListenControls | null {
    return this.optionalControl<RoadListenControls>('listen-road-controls');
  }

  private updateNonLoopbackWarning(): void {
    if (this.config.provider !== 'ollama') {
      this.nonLoopbackWarning = false;
      return;
    }
    try {
      this.nonLoopbackWarning = !validateOllamaBaseUrl(this.config.baseUrl).isLoopback;
    } catch {
      this.nonLoopbackWarning = false;
    }
  }

  private serializeRealizationKey(snapshot: ListenSnapshot): string {
    const ranges = [...this.config.staffRanges.entries()].sort(([a], [b]) => a.localeCompare(b));
    return JSON.stringify([
      snapshot.project.id,
      snapshot.project.sourceHtml,
      snapshot.project.pendingSource,
      snapshot.project.parts,
      snapshot.project.instructionScopes,
      snapshot.partId,
      snapshot.hasDrafts,
      this.config.provider,
      this.config.baseUrl,
      this.config.model,
      this.config.styleText,
      this.config.strategy ?? DEFAULT_REALIZATION_STRATEGY,
      ranges,
    ]);
  }

  refresh(): void {
    const snapshot = this.options.snapshot();
    if (!snapshot.active) {
      this.cancelRoadPrepare(true);
      this.stop();
      return;
    }
    if (snapshot.project.id !== this.documentId) {
      this.documentId = snapshot.project.id;
      this.tempo = undefined;
      this.excludedPartIds.clear();
      this.renderedPartsKey = '';
      this.config = { ...this.config, staffRanges: new Map() };
      this.runs = [];
    }
    const activeParts = effectiveParts(snapshot.project, this.fullScore ?? this.currentScore);
    const validPartIds = new Set(activeParts.map(part => part.id));
    for (const id of [...this.excludedPartIds]) {
      if (!validPartIds.has(id)) this.excludedPartIds.delete(id);
    }
    const nextSourceKey = `${snapshot.project.id}::${snapshot.project.sourceHtml}`;
    if (nextSourceKey !== this.sourceScoreKey) {
      this.sourceScoreKey = nextSourceKey;
      this.runs = [];
    }
    const excludedKey = snapshot.partId === 'score' ? [...this.excludedPartIds].sort() : [];
    const nextRealizationKey = this.serializeRealizationKey(snapshot);
    const realizationChanged = nextRealizationKey !== this.realizationKey;
    const nextAudioKey = JSON.stringify([this.realization?.id ?? 'pitched', nextRealizationKey, this.tempo, this.metronome, excludedKey]);
    const audioChanged = nextAudioKey !== this.audioKey;

    if (!realizationChanged && !audioChanged) {
      this.controls();
      this.syncRoadControls();
      return;
    }

    if (realizationChanged) {
      this.realizationKey = nextRealizationKey;
      this.cancelRoadPrepare(true);
      this.stop();
      this.realization = undefined;
      this.currentScore = undefined;
      this.fullScore = undefined;
      this.roadStaves = [];
      this.onsetWarning = null;
      this.plan = undefined;
      this.buffer = undefined;
      this.pending = undefined;
      this.generation++;
      this.options.control('listen-notices').textContent = '';

      try {
        if (snapshot.project.pendingSource !== null) throw new Error('Source has unapplied changes. Return to Write and Apply or Revert before listening.');
        if (snapshot.hasDrafts) throw new Error('There are unapplied form edits. Return to Write and apply or discard them before listening.');
        const projection = buildProjection(snapshot.project, snapshot.partId);
        const error = projection.diagnostics.find(item => item.severity === 'error');
        if (error) throw new Error(error.message);
        this.currentScore = projection.score;
        if (snapshot.partId === 'score') {
          this.fullScore = projection.score;
        } else {
          try {
            const fullProjection = buildProjection(snapshot.project, 'score');
            this.fullScore = fullProjection.score;
          } catch {
            this.fullScore = projection.score;
          }
        }
        this.roadStaves = roadStavesOf(projection.score);

        if (scoreHasRoadEvents(projection.score)) {
          this.updateNonLoopbackWarning();
          this.state = { kind: 'idle', needsPrepare: true };
          this.audioKey = JSON.stringify(['unprepared', nextRealizationKey, this.tempo, this.metronome, excludedKey]);
          this.checkOnsetWarning(projection.score);
          this.status('Choose Prepare to realize Three Roads playback (score unchanged).');
        } else {
          this.buildAudioPlan(projection.score, undefined, []);
          this.state = { kind: 'ready', realizationId: 'pitched', isEphemeralRoad: false };
          this.audioKey = JSON.stringify(['pitched', nextRealizationKey, this.tempo, this.metronome, excludedKey]);
          this.status('Ready · current accepted music.');
        }
      } catch (error) {
        this.state = { kind: 'failed', message: error instanceof Error ? error.message : String(error), cause: 'preflight', canSwitchToMock: false };
        this.fail(error);
      }
      this.controls();
      this.syncRoadControls();
      this.updatePosition();
      return;
    }

    // Only tempo, metronome, or muted parts changed: keep cached RealizationOverlay and rebuild PlaybackPlan + AudioBuffer only.
    this.audioKey = nextAudioKey;
    this.generation++;
    this.stop();
    this.buffer = undefined;
    this.pending = undefined;
    if (this.currentScore) {
      try {
        if (this.roadStaves.length > 0) {
          if (this.realization) {
            this.buildAudioPlan(this.currentScore, this.realization.overlay, this.realization.notices);
            this.state = { kind: 'ready', realizationId: this.realization.id, isEphemeralRoad: true };
            this.status('Ready · ephemeral realization (score unchanged).');
          }
        } else {
          this.buildAudioPlan(this.currentScore, undefined, []);
          this.state = { kind: 'ready', realizationId: 'pitched', isEphemeralRoad: false };
          this.status('Ready · current accepted music.');
        }
      } catch (error) {
        this.plan = undefined;
        this.fail(error);
      }
    }
    this.controls();
    this.syncRoadControls();
    this.updatePosition();
  }

  private excludedStaffIdsFor(snapshot: ListenSnapshot): ReadonlySet<string> | undefined {
    const parts = effectiveParts(snapshot.project, this.fullScore ?? this.currentScore);
    if (snapshot.partId !== 'score' || parts.length <= 1 || !this.excludedPartIds.size) return undefined;
    const includedStaves = new Set<string>();
    const excludedStaves = new Set<string>();
    for (const part of parts) {
      const target = this.excludedPartIds.has(part.id) ? excludedStaves : includedStaves;
      for (const staffId of part.staffIds) target.add(staffId);
    }
    for (const staffId of includedStaves) excludedStaves.delete(staffId);
    return excludedStaves.size ? excludedStaves : undefined;
  }

  private checkOnsetWarning(score: Score): void {
    try {
      const previewPlan = prepareRoadPlan(score, this.config.staffRanges);
      this.onsetWarning = previewPlan.totalOnsets > ONSET_WARNING_THRESHOLD
        ? `This score has ${previewPlan.totalOnsets} Three Roads onsets. Local Ollama preparation may take several minutes; select a single part for faster results.`
        : null;
    } catch {
      this.onsetWarning = null;
    }
  }

  private buildAudioPlan(score: Score, overlay: RealizationOverlay | undefined, extraNotices: readonly string[]): void {
    const snapshot = this.options.snapshot();
    const excludedStaffIds = this.excludedStaffIdsFor(snapshot);
    const notices = [...extraNotices];
    if (excludedStaffIds && excludedStaffIds.size >= score.staves.length && !this.metronome) {
      notices.push('All parts are muted. Turn on Metronome or include a part to hear audio.');
    }
    this.plan = createPlaybackPlan(score, this.tempo, overlay, notices, {
      excludedStaffIds,
      metronome: this.metronome,
    });
    this.options.control<HTMLInputElement>('listen-tempo').value = String(Math.round(this.plan.startBpm * 100) / 100);
    this.options.control('listen-notices').textContent = this.plan.notices.join(' ');
  }

  private async startRoadPrepare(forceRestart = false): Promise<void> {
    if (!forceRestart && this.state.kind === 'preparing') return;
    const snapshot = this.options.snapshot();
    if (!snapshot.active || !this.currentScore) return;
    if (forceRestart) {
      this.cancelRoadPrepare(true);
      this.realization = undefined;
      this.plan = undefined;
      this.buffer = undefined;
      this.pending = undefined;
    }
    const runId = `run-${++this.runSeq}`;
    const abortController = new AbortController();
    this.prepareAbort = abortController;
    this.lastAnnouncedMeasure = '';
    const score = this.currentScore;

    let roadPlan: RoadPreparationPlan;
    try {
      roadPlan = prepareRoadPlan(score, this.config.staffRanges, this.fullScore);
    } catch (error) {
      if (this.prepareAbort !== abortController) return;
      this.prepareAbort = undefined;
      const isInfeasible = error instanceof InfeasibleRangeError;
      const message = error instanceof Error ? error.message : String(error);
      this.state = {
        kind: 'failed',
        message,
        cause: isInfeasible ? 'infeasible' : 'preflight',
        measureNumber: isInfeasible ? error.measureNumber : undefined,
        canSwitchToMock: false,
      };
      this.status(message);
      this.controls();
      this.syncRoadControls();
      return;
    }

    let provider;
    try {
      provider = this.config.provider === 'ollama'
        ? new OllamaProvider({ baseUrl: this.config.baseUrl, model: this.config.model, fetchImpl: this.options.fetchImpl })
        : new DeterministicMockProvider();
    } catch (error) {
      if (this.prepareAbort !== abortController) return;
      this.prepareAbort = undefined;
      const message = error instanceof Error ? error.message : String(error);
      this.state = { kind: 'failed', message, cause: 'preflight', canSwitchToMock: this.config.provider === 'ollama' };
      this.status(message);
      this.controls();
      this.syncRoadControls();
      return;
    }

    this.state = {
      kind: 'preparing',
      runId,
      batchIndex: 0,
      totalBatches: roadPlan.totalOnsets,
      measureNumber: roadPlan.batches[0]?.measureNumber ?? '1',
      attempt: 1,
    };
    this.status(this.config.provider === 'ollama' ? 'Connecting to local Ollama…' : 'Preparing Three Roads playback…');
    this.controls();
    this.syncRoadControls();

    try {
      const result = await realizeScoreWithProvider(roadPlan, this.config, provider, {
        runId,
        signal: abortController.signal,
        evalRecorder: this.evalRecorder,
        onProgress: progress => {
          if (this.disposed || this.state.kind !== 'preparing' || this.state.runId !== runId) return;
          this.state = {
            kind: 'preparing',
            runId,
            batchIndex: progress.batchIndex,
            totalBatches: progress.totalBatches,
            measureNumber: progress.measureNumber,
            attempt: progress.attempt,
          };
          if (progress.measureNumber !== this.lastAnnouncedMeasure) {
            this.lastAnnouncedMeasure = progress.measureNumber;
            this.status(`Preparing Three Roads… bar ${progress.measureNumber}`);
          }
          this.syncRoadControls();
        },
      });
      if (this.disposed || this.state.kind !== 'preparing' || this.state.runId !== runId) return;
      this.prepareAbort = undefined;
      const realizationId = `realization-${runId}`;
      const partLabel = snapshot.partId === 'score'
        ? 'Full score'
        : snapshot.project.parts.find(part => part.id === snapshot.partId)?.label ?? snapshot.partId;
      const record: RealizationRunRecord = {
        id: realizationId,
        partId: snapshot.partId,
        partLabel,
        metrics: result.metrics,
        overlay: result.overlay,
        notices: result.notices,
      };
      this.runs = [record, ...this.runs].slice(0, MAX_COMPARISON_RUNS);
      this.realization = { id: realizationId, overlay: result.overlay, notices: result.notices };
      this.buildAudioPlan(score, result.overlay, result.notices);
      const excludedKey = snapshot.partId === 'score' ? [...this.excludedPartIds].sort() : [];
      this.audioKey = JSON.stringify([realizationId, this.realizationKey, this.tempo, this.metronome, excludedKey]);
      this.state = { kind: 'ready', realizationId, isEphemeralRoad: true };
      this.status('Ready · ephemeral realization (score unchanged).');
    } catch (error) {
      if (this.disposed || this.state.kind !== 'preparing' || this.state.runId !== runId) return;
      this.prepareAbort = undefined;
      if (abortController.signal.aborted || (error instanceof DOMException && error.name === 'AbortError')) {
        this.state = { kind: 'idle', needsPrepare: true };
        this.status('Preparation cancelled.');
      } else {
        const message = error instanceof Error ? error.message : String(error);
        const cause = error instanceof RealizationFailureError ? error.causeKind : 'preflight';
        const measureNumber = error instanceof RealizationFailureError ? error.measureNumber : undefined;
        this.state = { kind: 'failed', message, cause, measureNumber, canSwitchToMock: this.config.provider === 'ollama' };
        this.status(message);
      }
    }
    this.controls();
    this.syncRoadControls();
    this.updatePosition();
  }

  private cancelRoadPrepare(silent = false): void {
    if (this.prepareAbort) {
      const active = this.prepareAbort;
      this.prepareAbort = undefined;
      active.abort(new DOMException('Preparation cancelled.', 'AbortError'));
      if (!silent && this.state.kind === 'preparing') {
        this.state = { kind: 'idle', needsPrepare: true };
        this.status('Preparation cancelled.');
        this.controls();
        this.syncRoadControls();
      }
    }
  }

  private downloadEvals(): void {
    if (this.evalRecorder.count() === 0) return;
    triggerBlobDownload(new Blob([this.evalRecorder.toExportJson()], { type: 'application/json' }), 'three-roads-evals.json');
    this.status(`Downloaded ${this.evalRecorder.count()} eval record(s).`);
  }

  private loadRecordedRun(runId: string): void {
    const record = this.runs.find(item => item.id === runId);
    if (!record || !this.currentScore) return;
    this.cancelRoadPrepare(true);
    this.stop();
    this.generation++;
    this.buffer = undefined;
    this.pending = undefined;
    this.realization = { id: record.id, overlay: record.overlay, notices: record.notices };
    this.buildAudioPlan(this.currentScore, record.overlay, record.notices);
    const snapshot = this.options.snapshot();
    const excludedKey = snapshot.partId === 'score' ? [...this.excludedPartIds].sort() : [];
    this.audioKey = JSON.stringify([record.id, this.realizationKey, this.tempo, this.metronome, excludedKey]);
    this.state = { kind: 'ready', realizationId: record.id, isEphemeralRoad: true };
    const strategyLabel = strategyInfoOf(record.metrics.strategy).shortLabel;
    this.status(`Loaded ${strategyLabel} (${record.metrics.totalDurationMs} ms, ${record.metrics.requestCount} req) · press Play to compare.`);
    this.controls();
    this.syncRoadControls();
    this.updatePosition();
  }

  private exportComparison(): void {
    if (this.runs.length === 0) return;
    const payload = {
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      count: this.runs.length,
      runs: this.runs.map(run => ({
        id: run.id,
        partId: run.partId,
        partLabel: run.partLabel,
        metrics: run.metrics,
        pitches: Object.fromEntries(run.overlay),
      })),
    };
    triggerBlobDownload(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), 'three-roads-comparison.json');
    this.status(`Downloaded ${this.runs.length} realization comparison run(s).`);
  }

  private syncRoadControls(): void {
    const el = this.roadControls();
    if (!el) return;
    el.state = this.state;
    el.config = this.config;
    el.staves = this.roadStaves;
    el.evalCount = this.evalRecorder.count();
    el.onsetWarning = this.onsetWarning;
    el.nonLoopbackWarning = this.nonLoopbackWarning;
    el.runs = this.runs;
    el.activeRunId = this.realization?.id ?? null;
    el.currentPartId = this.options.snapshot().partId;
  }

  private syncPracticeControls(): void {
    const snapshot = this.options.snapshot();
    const metronomeBtn = this.optionalControl('listen-metronome');
    if (metronomeBtn) {
      metronomeBtn.setAttribute('aria-pressed', String(this.metronome));
    }
    const trigger = this.optionalControl<HTMLButtonElement>('listen-parts-trigger');
    const list = this.optionalControl('listen-parts-list');
    const includeAll = this.optionalControl<HTMLButtonElement>('listen-parts-include-all');
    const parts = effectiveParts(snapshot.project, this.fullScore ?? this.currentScore);
    const multiPart = snapshot.partId === 'score' && parts.length > 1;
    if (trigger) {
      trigger.hidden = !multiPart;
      const mutedCount = multiPart ? this.excludedPartIds.size : 0;
      trigger.textContent = mutedCount > 0 ? `Parts · ${mutedCount} muted` : 'Parts';
      trigger.dataset.muted = String(mutedCount > 0);
    }
    if (includeAll) {
      setControlDisabled(includeAll, !multiPart || this.excludedPartIds.size === 0);
    }
    if (list && multiPart) {
      const partsKey = JSON.stringify(parts.map(part => [part.id, partLabel(part, parts)]));
      if (partsKey !== this.renderedPartsKey) {
        this.renderedPartsKey = partsKey;
        list.replaceChildren(...parts.map(part => {
          const row = document.createElement('label');
          row.className = 'check-field';
          const input = document.createElement('input');
          input.type = 'checkbox';
          input.dataset.listenPartId = part.id;
          input.checked = !this.excludedPartIds.has(part.id);
          const text = document.createElement('span');
          text.textContent = partLabel(part, parts);
          row.append(input, text);
          return row;
        }));
      } else {
        for (const input of list.querySelectorAll<HTMLInputElement>('input[data-listen-part-id]')) {
          input.checked = !this.excludedPartIds.has(input.dataset.listenPartId!);
        }
      }
    }
  }

  private status(message: string): void { this.options.control('listen-status').textContent = message; }
  private fail(error: unknown): void { this.status(error instanceof Error ? error.message : String(error)); }
  private controls(): void {
    const rendering = this.state.kind === 'rendering';
    const preparing = this.state.kind === 'preparing';
    const enabled = !!this.plan && !rendering && !preparing && this.options.snapshot().active;
    setControlDisabled(this.options.control<HTMLButtonElement>('listen-play'), !enabled);
    this.options.control('listen-play').textContent = this.source ? 'Pause' : this.offset > 0 ? 'Resume' : 'Play';
    setControlDisabled(this.options.control<HTMLButtonElement>('listen-stop'), !this.source && this.offset === 0 && !rendering);
    setControlDisabled(this.options.control<HTMLButtonElement>('listen-download'), !enabled);
    this.syncPracticeControls();
  }
  private position(): number { return this.source && this.context ? Math.min(this.plan?.duration ?? 0, this.offset + this.context.currentTime - this.started) : this.offset; }
  private updatePosition(): void {
    const position = this.position();
    this.options.control('listen-time').textContent = `${clock(position)} / ${clock(this.plan?.duration ?? 0)}`;
    const ids = this.source || this.offset > 0 ? this.plan?.cues.filter(cue => cue.start <= position && position < cue.end).map(cue => cue.id) ?? [] : [];
    const key = ids.join('|');
    if (key !== this.highlighted) { this.highlighted = key; this.options.highlight(ids); }
  }
  private tick = (): void => {
    this.updatePosition();
    if (this.source) this.frame = requestAnimationFrame(this.tick);
  };
  private async prepareAudio(): Promise<AudioBuffer | undefined> {
    if (this.buffer) return this.buffer;
    if (!this.plan) return;
    const generation = this.generation;
    const realizationId = this.realization?.id ?? 'pitched';
    const isEphemeralRoad = !!this.realization;
    this.state = { kind: 'rendering', realizationId };
    this.status('Preparing audio…');
    this.controls();
    this.syncRoadControls();
    this.pending ??= renderPlayback(this.plan);
    try {
      const buffer = await this.pending;
      if (this.disposed || generation !== this.generation || !this.options.snapshot().active) return;
      this.buffer = buffer;
      this.state = { kind: 'ready', realizationId, isEphemeralRoad };
      this.status(isEphemeralRoad ? 'Ready · ephemeral realization (score unchanged).' : 'Ready · current accepted music.');
      return buffer;
    } finally {
      if (generation === this.generation) {
        this.pending = undefined;
        if (this.state.kind === 'rendering') {
          this.state = { kind: 'ready', realizationId, isEphemeralRoad };
        }
        this.controls();
        this.syncRoadControls();
      }
    }
  }
  private async play(): Promise<void> {
    this.refresh();
    if (!this.plan || this.state.kind === 'rendering' || this.state.kind === 'preparing' || this.source) return;
    const action = ++this.action;
    try {
      if (typeof AudioContext === 'undefined') throw new Error('This browser does not support audio playback.');
      this.context ??= new AudioContext();
      // Resume while still inside the deliberate user gesture, before rendering.
      await this.context.resume();
      const buffer = await this.prepareAudio();
      if (!buffer || action !== this.action || !this.options.snapshot().active) return;
      if (this.context.state !== 'running') throw new Error('Audio is suspended. Press Play again to resume audio in this browser.');
      if (this.offset >= this.plan.duration) this.offset = 0;
      const source = this.context.createBufferSource(); source.buffer = buffer; source.connect(this.context.destination);
      this.source = source; this.started = this.context.currentTime;
      const realizationId = this.realization?.id ?? 'pitched';
      const isEphemeralRoad = !!this.realization;
      this.state = { kind: 'playing', realizationId, isEphemeralRoad };
      source.onended = () => {
        if (this.source === source) {
          source.disconnect(); this.source = undefined; this.offset = 0; cancelAnimationFrame(this.frame);
          this.state = { kind: 'ready', realizationId, isEphemeralRoad };
          this.updatePosition(); this.controls(); this.syncRoadControls(); this.status('Finished.');
        }
      };
      source.start(0, this.offset); this.controls(); this.syncRoadControls(); this.status('Playing.'); this.tick();
    } catch (error) { if (action === this.action && !this.disposed) { this.fail(error); this.controls(); this.syncRoadControls(); } }
  }
  private disconnect(): void {
    const source = this.source; this.source = undefined;
    if (source) { source.onended = null; source.stop(); source.disconnect(); }
    cancelAnimationFrame(this.frame);
  }
  private pause(): void {
    this.offset = this.position(); this.action++; this.disconnect();
    const realizationId = this.realization?.id ?? 'pitched';
    this.state = { kind: 'paused', realizationId, isEphemeralRoad: !!this.realization };
    this.updatePosition(); this.controls(); this.syncRoadControls(); this.status('Paused.');
  }
  stop(): void {
    this.action++; this.disconnect(); this.offset = 0;
    if (this.plan && (this.state.kind === 'playing' || this.state.kind === 'paused')) {
      this.state = { kind: 'ready', realizationId: this.realization?.id ?? 'pitched', isEphemeralRoad: !!this.realization };
    }
    this.updatePosition(); this.controls(); this.syncRoadControls();
    if (this.plan && this.state.kind !== 'rendering' && this.state.kind !== 'preparing') this.status('Stopped.');
  }
  private async download(): Promise<void> {
    this.refresh(); if (!this.plan || this.state.kind === 'rendering' || this.state.kind === 'preparing') return;
    const generation = this.generation;
    try {
      const buffer = await this.prepareAudio();
      if (!buffer || this.disposed || generation !== this.generation || !this.options.snapshot().active) return;
      const { project, partId } = this.options.snapshot();
      const part = partId === 'score' ? '' : `-${project.parts.find(part => part.id === partId)?.label ?? 'part'}`;
      const name = `${project.metadata.title || 'score'}${part}`.replace(/[^a-z0-9_-]+/gi, '-');
      triggerBlobDownload(new Blob([encodeWav(buffer)], { type: 'audio/wav' }), `${name}-${this.plan.startBpm}bpm.wav`);
      this.status('WAV download requested · same audio as this preview.');
    } catch (error) { if (generation === this.generation && !this.disposed) this.fail(error); }
  }
  dispose(): void {
    this.disposed = true; this.generation++; this.cancelRoadPrepare(true); this.stop(); this.abort.abort();
    void this.context?.close(); this.buffer = undefined; this.pending = undefined;
  }
}
