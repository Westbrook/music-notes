import '@en-reve/elements/define/context-menu.js';
import '@en-reve/elements/define/menu.js';
import '@en-reve/elements/define/menu-item.js';
import type { EnContextMenu } from '@en-reve/elements/context-menu.js';
import { add, compare, durationTime, multiply, pitchText, rational } from '../model/index.js';
import type { Duration, Measure, MusicEvent, Rational, Score, Staff, Voice } from '../model/types.js';
import type { AuthorCommand } from './types.js';

export interface DurationSegment {
  readonly duration: Duration;
  readonly dots: number;
}

export type ScoreContextMenuAction =
  | { readonly id: string; readonly label: string; readonly command: AuthorCommand }
  | { readonly id: string; readonly label: string; readonly uiAction: 'open-tuplet' };

export interface ScoreContextMenuSubmenu {
  readonly id: string;
  readonly label: string;
  readonly items: readonly ScoreContextMenuAction[];
}

export type ScoreContextMenuEntry =
  | ({ readonly kind: 'item' } & ScoreContextMenuAction)
  | ({ readonly kind: 'submenu' } & ScoreContextMenuSubmenu);

interface LocatedEvent {
  readonly staff: Staff;
  readonly measure: Measure;
  readonly measureIndex: number;
  readonly voice: Voice;
  readonly voiceIndex: number;
  readonly event: MusicEvent;
  readonly eventIndex: number;
}

const ZERO = rational(0);
const BEAMABLE_DURATIONS = new Set<Duration>(['eighth', 'sixteenth', 'thirty-second', 'sixty-fourth', '128th']);
const MERGE_DURATIONS: readonly Duration[] = ['whole', 'half', 'quarter', 'eighth', 'sixteenth', 'thirty-second', 'sixty-fourth'];

const DURATION_LABELS: Readonly<Record<Duration, string>> = {
  breve: 'breve',
  whole: 'whole',
  half: 'half',
  quarter: 'quarter',
  eighth: 'eighth',
  sixteenth: '16th',
  'thirty-second': '32nd',
  'sixty-fourth': '64th',
  '128th': '128th',
};

function segmentLabel(segment: DurationSegment): string {
  const base = DURATION_LABELS[segment.duration];
  if (segment.dots === 1) return `dotted ${base}`;
  if (segment.dots === 2) return `double-dotted ${base}`;
  if (segment.dots === 3) return `triple-dotted ${base}`;
  return base;
}

function splitOptionLabel(segments: readonly DurationSegment[], isRest: boolean): string {
  const allSame = segments.every(seg => seg.duration === segments[0].duration && seg.dots === segments[0].dots);
  const body = allSame
    ? `${segments.length} × ${segmentLabel(segments[0])}`
    : segments.map(segmentLabel).join(' + ');
  return isRest ? `Split: ${body}` : `Split: ${body} (tied)`;
}

function isBeamableEvent(event: MusicEvent): boolean {
  return !event.measureRest && BEAMABLE_DURATIONS.has(event.duration) && !(event.kind === 'slash' && !event.rhythmic);
}

function isBeamableAttack(event: MusicEvent): boolean {
  return event.kind !== 'rest' && isBeamableEvent(event);
}

function pitchSignature(event: MusicEvent): string {
  return event.pitches.map(pitch => pitchText({ ...pitch, display: 'auto' })).join(' ');
}

function tupletSignature(event: MusicEvent): string {
  return event.tupletIds.join('/');
}

function locateSelectedEvents(score: Score, selectedIds: readonly string[]): LocatedEvent[] {
  if (!selectedIds.length) return [];
  const wanted = new Set(selectedIds);
  const found: LocatedEvent[] = [];
  for (const staff of score.staves) {
    staff.measures.forEach((measure, measureIndex) => {
      measure.voices.forEach((voice, voiceIndex) => {
        voice.events.forEach((event, eventIndex) => {
          if (wanted.has(event.id)) {
            found.push({ staff, measure, measureIndex, voice, voiceIndex, event, eventIndex });
          }
        });
      });
    });
  }
  return found;
}

function areContiguousInSameMeasureVoice(selected: readonly LocatedEvent[]): boolean {
  if (selected.length < 2) return false;
  const first = selected[0];
  if (!selected.every(loc => loc.staff.id === first.staff.id && loc.measure.id === first.measure.id && loc.voiceIndex === first.voiceIndex)) {
    return false;
  }
  const start = first.eventIndex;
  return selected.every((loc, index) => loc.eventIndex === start + index);
}

function areContiguousInVoiceTimeline(selected: readonly LocatedEvent[]): boolean {
  if (selected.length < 2) return false;
  const first = selected[0];
  if (!selected.every(loc => loc.staff.id === first.staff.id && loc.voiceIndex === first.voiceIndex)) return false;
  const timeline = first.staff.measures.flatMap(measure => measure.voices[first.voiceIndex]?.events ?? []);
  const order = new Map(timeline.map((event, index) => [event.id, index]));
  const start = order.get(selected[0].event.id);
  if (start === undefined) return false;
  return selected.every((loc, index) => order.get(loc.event.id) === start + index);
}

function canTieSelection(selected: readonly LocatedEvent[]): boolean {
  if (!areContiguousInVoiceTimeline(selected)) return false;
  const first = selected[0].event;
  if (first.kind === 'rest' || first.kind === 'slash') return false;
  if (first.kind === 'rhythm') {
    if (!selected.every(loc => loc.event.kind === 'rhythm')) return false;
  } else if (first.kind === 'road') {
    if (!selected.every(loc => loc.event.kind === 'road' && loc.event.pitchDirection === first.pitchDirection)) return false;
  } else {
    const sig = pitchSignature(first);
    if (!sig || !selected.every(loc => (loc.event.kind === 'note' || loc.event.kind === 'chord') && pitchSignature(loc.event) === sig)) {
      return false;
    }
  }
  const alreadyCompletelyTied = selected.every((loc, index) => {
    if (index === 0) return loc.event.tie === 'start' || loc.event.tie === 'continue';
    if (index === selected.length - 1) return loc.event.tie === 'end' || loc.event.tie === 'continue';
    return loc.event.tie === 'continue';
  });
  return !alreadyCompletelyTied;
}

const SPLIT_TABLE: Readonly<Record<string, readonly (readonly DurationSegment[])[]>> = {
  'whole:0': [
    [{ duration: 'half', dots: 0 }, { duration: 'half', dots: 0 }],
    [{ duration: 'half', dots: 1 }, { duration: 'quarter', dots: 0 }],
    [{ duration: 'quarter', dots: 0 }, { duration: 'half', dots: 1 }],
    [{ duration: 'quarter', dots: 0 }, { duration: 'quarter', dots: 0 }, { duration: 'quarter', dots: 0 }, { duration: 'quarter', dots: 0 }],
  ],
  'half:1': [
    [{ duration: 'half', dots: 0 }, { duration: 'quarter', dots: 0 }],
    [{ duration: 'quarter', dots: 0 }, { duration: 'half', dots: 0 }],
    [{ duration: 'quarter', dots: 0 }, { duration: 'quarter', dots: 0 }, { duration: 'quarter', dots: 0 }],
    [{ duration: 'quarter', dots: 1 }, { duration: 'quarter', dots: 1 }],
  ],
  'half:0': [
    [{ duration: 'quarter', dots: 0 }, { duration: 'quarter', dots: 0 }],
    [{ duration: 'quarter', dots: 1 }, { duration: 'eighth', dots: 0 }],
    [{ duration: 'eighth', dots: 0 }, { duration: 'quarter', dots: 1 }],
    [{ duration: 'eighth', dots: 0 }, { duration: 'eighth', dots: 0 }, { duration: 'eighth', dots: 0 }, { duration: 'eighth', dots: 0 }],
  ],
  'quarter:1': [
    [{ duration: 'quarter', dots: 0 }, { duration: 'eighth', dots: 0 }],
    [{ duration: 'eighth', dots: 0 }, { duration: 'quarter', dots: 0 }],
    [{ duration: 'eighth', dots: 0 }, { duration: 'eighth', dots: 0 }, { duration: 'eighth', dots: 0 }],
  ],
  'quarter:0': [
    [{ duration: 'eighth', dots: 0 }, { duration: 'eighth', dots: 0 }],
    [{ duration: 'eighth', dots: 1 }, { duration: 'sixteenth', dots: 0 }],
    [{ duration: 'sixteenth', dots: 0 }, { duration: 'eighth', dots: 1 }],
    [{ duration: 'sixteenth', dots: 0 }, { duration: 'sixteenth', dots: 0 }, { duration: 'sixteenth', dots: 0 }, { duration: 'sixteenth', dots: 0 }],
  ],
  'eighth:1': [
    [{ duration: 'eighth', dots: 0 }, { duration: 'sixteenth', dots: 0 }],
    [{ duration: 'sixteenth', dots: 0 }, { duration: 'eighth', dots: 0 }],
    [{ duration: 'sixteenth', dots: 0 }, { duration: 'sixteenth', dots: 0 }, { duration: 'sixteenth', dots: 0 }],
  ],
  'eighth:0': [
    [{ duration: 'sixteenth', dots: 0 }, { duration: 'sixteenth', dots: 0 }],
    [{ duration: 'thirty-second', dots: 0 }, { duration: 'thirty-second', dots: 0 }, { duration: 'thirty-second', dots: 0 }, { duration: 'thirty-second', dots: 0 }],
  ],
  'sixteenth:1': [
    [{ duration: 'sixteenth', dots: 0 }, { duration: 'thirty-second', dots: 0 }],
    [{ duration: 'thirty-second', dots: 0 }, { duration: 'sixteenth', dots: 0 }],
    [{ duration: 'thirty-second', dots: 0 }, { duration: 'thirty-second', dots: 0 }, { duration: 'thirty-second', dots: 0 }],
  ],
  'sixteenth:0': [
    [{ duration: 'thirty-second', dots: 0 }, { duration: 'thirty-second', dots: 0 }],
  ],
};

function findMatchingSingleSegment(targetTime: Rational, tupletScale: Rational): DurationSegment | undefined {
  for (const duration of MERGE_DURATIONS) {
    for (const dots of [0, 1, 2]) {
      const candidate = multiply(durationTime(duration, dots), tupletScale);
      if (compare(candidate, targetTime) === 0) return { duration, dots };
    }
  }
  return undefined;
}

function buildRestructureItems(selected: readonly LocatedEvent[]): ScoreContextMenuAction[] {
  if (selected.length === 0) return [];
  const first = selected[0];
  const eventIds = selected.map(loc => loc.event.id);

  if (selected.length === 1) {
    const event = first.event;
    if (event.measureRest || event.kind === 'slash') return [];
    const splits = SPLIT_TABLE[`${event.duration}:${event.dots}`];
    if (!splits?.length) return [];
    const isRest = event.kind === 'rest';
    return splits.slice(0, 5).map((segments, index) => ({
      id: `restructure-split-${index}`,
      label: splitOptionLabel(segments, isRest),
      command: { type: 'restructure-events', eventIds, segments },
    }));
  }

  // Merge N -> 1: must be contiguous in same measure, voice, and tuplet container.
  if (!areContiguousInSameMeasureVoice(selected)) return [];
  const tupletKey = tupletSignature(first.event);
  if (!selected.every(loc => tupletSignature(loc.event) === tupletKey)) return [];

  const allRests = selected.every(loc => loc.event.kind === 'rest' && !loc.event.measureRest);
  if (!allRests) {
    const kind = first.event.kind;
    if (kind !== 'note' && kind !== 'chord' && kind !== 'rhythm' && kind !== 'road') return [];
    if (!selected.every(loc => loc.event.kind === kind)) return [];
    if (kind === 'note' || kind === 'chord') {
      const sig = pitchSignature(first.event);
      if (!sig || !selected.every(loc => pitchSignature(loc.event) === sig)) return [];
    } else if (kind === 'road') {
      if (!selected.every(loc => loc.event.pitchDirection === first.event.pitchDirection)) return [];
    }
    for (let i = 0; i < selected.length; i++) {
      const tie = selected[i].event.tie;
      if (i < selected.length - 1 && tie !== 'start' && tie !== 'continue') return [];
      if (i > 0 && tie !== 'continue' && tie !== 'end') return [];
    }
  }

  let tupletScale = rational(1);
  for (const tupletId of first.event.tupletIds) {
    const tuplet = first.voice.tuplets.find(t => t.id === tupletId);
    if (tuplet) tupletScale = multiply(tupletScale, rational(tuplet.normal, tuplet.actual));
  }
  const total = selected.reduce((sum, loc) => add(sum, loc.event.time), ZERO);
  const merged = findMatchingSingleSegment(total, tupletScale);
  if (!merged) return [];

  return [{
    id: 'restructure-merge',
    label: `Combine into ${segmentLabel(merged)}`,
    command: { type: 'restructure-events', eventIds, segments: [merged] },
  }];
}

const BEAM_GROUP_PRESETS: Readonly<Record<number, readonly (readonly number[])[]>> = {
  4: [[2, 2]],
  5: [[2, 3], [3, 2]],
  6: [[3, 3], [2, 2, 2]],
  7: [[2, 2, 3], [3, 2, 2], [2, 3, 2]],
  8: [[4, 4], [2, 2, 2, 2]],
};

function canApplyBeamGroups(selected: readonly LocatedEvent[], groups: readonly number[]): boolean {
  let offset = 0;
  for (const size of groups) {
    if (size >= 2) {
      if (!isBeamableAttack(selected[offset].event) || !isBeamableAttack(selected[offset + size - 1].event)) {
        return false;
      }
    }
    offset += size;
  }
  return true;
}

function buildBeamingItems(selected: readonly LocatedEvent[]): ScoreContextMenuAction[] {
  if (!areContiguousInSameMeasureVoice(selected)) return [];
  if (!selected.every(loc => isBeamableEvent(loc.event))) return [];
  const attacks = selected.filter(loc => isBeamableAttack(loc.event)).length;
  if (attacks < 2) return [];

  const eventIds = selected.map(loc => loc.event.id);
  const items: ScoreContextMenuAction[] = [];

  if (canApplyBeamGroups(selected, [selected.length])) {
    items.push({
      id: 'beam-together',
      label: `Beam together (${selected.length})`,
      command: { type: 'rebeam-events', eventIds, mode: 'groups', groups: [selected.length] },
    });
  }
  for (const groups of BEAM_GROUP_PRESETS[selected.length] ?? []) {
    if (canApplyBeamGroups(selected, groups)) {
      items.push({
        id: `beam-groups-${groups.join('-')}`,
        label: `Group ${groups.join(' + ')}`,
        command: { type: 'rebeam-events', eventIds, mode: 'groups', groups },
      });
    }
  }
  items.push({
    id: 'beam-auto',
    label: 'Follow meter (Auto)',
    command: { type: 'rebeam-events', eventIds, mode: 'auto' },
  });
  items.push({
    id: 'beam-none',
    label: 'Break beams (No beam)',
    command: { type: 'rebeam-events', eventIds, mode: 'none' },
  });
  return items;
}

/**
 * Pure planner for the score canvas context menu. Returns the short, scannable
 * top-level items and contextual submenus for the active selection.
 */
export function buildScoreContextMenuModel(score: Score, selectedIds: readonly string[]): readonly ScoreContextMenuEntry[] {
  const selected = locateSelectedEvents(score, selectedIds);
  if (!selected.length) return [];

  const entries: ScoreContextMenuEntry[] = [];
  const eventIds = selected.map(loc => loc.event.id);
  const allUntied = selected.every(loc => loc.event.tie === 'none');
  const anyMeasureRest = selected.some(loc => loc.event.measureRest);
  const allRests = selected.every(loc => loc.event.kind === 'rest');

  // 1. Convert to Rest / Convert to Note (or Road / Rhythm on pitchless staves)
  if (allUntied && !anyMeasureRest) {
    if (!allRests) {
      entries.push({
        kind: 'item',
        id: 'convert-to-rest',
        label: 'Convert to Rest',
        command: { type: 'convert-events', eventIds, kind: 'rest', rhythmic: false, pitch: '' },
      });
    } else {
      const notations = new Set(selected.map(loc => loc.staff.notation ?? 'standard'));
      if (notations.size === 1) {
        const notation = [...notations][0];
        if (notation === 'standard') {
          entries.push({
            kind: 'item',
            id: 'convert-to-note',
            label: 'Convert to Note',
            command: { type: 'convert-events', eventIds, kind: 'note', rhythmic: false, pitch: '', pitchPlacement: 'staff-middle' },
          });
        } else if (notation === 'three-roads') {
          entries.push({
            kind: 'item',
            id: 'convert-to-road',
            label: 'Convert to Road',
            command: { type: 'convert-events', eventIds, kind: 'road', rhythmic: false, pitch: '', pitchDirection: 'same' },
          });
        } else if (notation === 'rhythm') {
          entries.push({
            kind: 'item',
            id: 'convert-to-rhythm',
            label: 'Convert to Rhythm',
            command: { type: 'convert-events', eventIds, kind: 'rhythm', rhythmic: false, pitch: '' },
          });
        }
      }
    }
  }

  // 2. Tie / Untie
  if (canTieSelection(selected)) {
    entries.push({
      kind: 'item',
      id: 'tie-events',
      label: 'Tie',
      command: { type: 'tie-events', eventIds },
    });
  }
  if (selected.some(loc => loc.event.tie !== 'none')) {
    entries.push({
      kind: 'item',
      id: 'untie-events',
      label: 'Untie',
      command: { type: 'clear-ties', eventIds },
    });
  }

  // 3. Tuplet… (when >= 2 contiguous events in the same measure and voice are selected)
  if (areContiguousInSameMeasureVoice(selected)) {
    entries.push({
      kind: 'item',
      id: 'open-tuplet',
      label: 'Tuplet…',
      uiAction: 'open-tuplet',
    });
  }

  // 4. Restructure duration submenu
  const restructureItems = buildRestructureItems(selected);
  if (restructureItems.length > 0) {
    entries.push({
      kind: 'submenu',
      id: 'ctx-restructure',
      label: 'Restructure duration',
      items: restructureItems,
    });
  }

  // 5. Beaming submenu
  const beamingItems = buildBeamingItems(selected);
  if (beamingItems.length > 0) {
    entries.push({
      kind: 'submenu',
      id: 'ctx-beaming',
      label: 'Beaming',
      items: beamingItems,
    });
  }

  return entries;
}

export interface ScoreContextMenuOptions {
  readonly menu: EnContextMenu;
  readonly scoreEditor: HTMLElement;
  readonly canOpen: () => boolean;
  readonly getScore: () => Score | undefined;
  readonly getSelectedIds: () => readonly string[];
  readonly isSelectableEvent: (id: string) => boolean;
  readonly selectEvent: (id: string) => void;
  readonly onCommand: (command: AuthorCommand) => void;
  readonly onOpenTuplet: () => void;
  readonly onFocusScore: () => void;
}

/**
 * Wires an En Reve `<en-context-menu>` to `#score-editor` for right-click,
 * touch long-press, Shift+F10 / ContextMenu keyboard invocation, and explicit
 * touch-fallback opening from the selection dock.
 */
export class ScoreContextMenuController {
  private readonly abort = new AbortController();
  private readonly actions = new Map<string, ScoreContextMenuAction>();
  private readonly options: ScoreContextMenuOptions;
  private lastSignature = '';

  constructor(options: ScoreContextMenuOptions) {
    this.options = options;
    const { menu, scoreEditor } = options;

    // Capture-phase handlers select any right-clicked/long-pressed event,
    // dismiss an open menu when clicking/tapping the canvas, and ensure newly
    // created <en-menu-item> children finish their first Lit render before
    // EnContextMenu measures row height during showFor().
    scoreEditor.addEventListener('contextmenu', this.onContextMenu, { capture: true, signal: this.abort.signal });
    scoreEditor.addEventListener('keydown', this.onContextKey, { capture: true, signal: this.abort.signal });
    scoreEditor.addEventListener('pointerdown', this.onCanvasPointerDown, { capture: true, signal: this.abort.signal });

    // Cancel opening if not in Write mode or nothing actionable is selected.
    menu.addEventListener('en-change', this.onMenuChange, { signal: this.abort.signal });

    // Execute commands through Author's single atomic, validated, undoable transaction.
    menu.addEventListener('en-action', this.onMenuAction, { signal: this.abort.signal });
  }

  private resolveHitEventId(event: Event): string | undefined {
    for (const node of event.composedPath()) {
      if (!(node instanceof Element)) continue;
      if (node === this.options.scoreEditor) break;
      const sourceId = node.getAttribute('data-source-id');
      if (sourceId && this.options.isSelectableEvent(sourceId)) return sourceId;
    }
    return undefined;
  }

  private selectHitIfNeeded(hitId: string | undefined): void {
    if (!hitId) return;
    const current = this.options.getSelectedIds();
    if (!current.includes(hitId)) {
      this.options.selectEvent(hitId);
    }
  }

  private async openPrepared(entries: readonly ScoreContextMenuEntry[], point?: { x: number; y: number }): Promise<void> {
    this.populate(entries);
    const items = [...this.options.menu.querySelectorAll<HTMLElement & { updateComplete?: Promise<unknown> }>('en-menu-item, en-menu')];
    await Promise.all(items.map(el => el.updateComplete ?? Promise.resolve()));
    if (this.abort.signal.aborted || !this.options.canOpen()) return;
    this.options.menu.showFor(this.options.scoreEditor, point);
  }

  private onContextMenu = (event: Event): void => {
    const pointer = event as MouseEvent;
    if (!this.options.canOpen()) return;
    const hitId = this.resolveHitEventId(event);
    this.selectHitIfNeeded(hitId);
    const score = this.options.getScore();
    const entries = score ? buildScoreContextMenuModel(score, this.options.getSelectedIds()) : [];
    if (entries.length === 0) return;
    pointer.preventDefault();
    pointer.stopImmediatePropagation();
    void this.openPrepared(entries, { x: pointer.clientX, y: pointer.clientY });
  };

  private onContextKey = (event: Event): void => {
    const key = event as KeyboardEvent;
    if (key.defaultPrevented || !(key.key === 'ContextMenu' || (key.key === 'F10' && key.shiftKey))) return;
    if (!this.options.canOpen()) return;
    const score = this.options.getScore();
    const entries = score ? buildScoreContextMenuModel(score, this.options.getSelectedIds()) : [];
    if (entries.length === 0) return;
    key.preventDefault();
    key.stopImmediatePropagation();
    void this.openPrepared(entries);
  };

  private onCanvasPointerDown = (event: PointerEvent): void => {
    if (this.options.menu.open && event.button !== 2 && !event.composedPath().includes(this.options.menu)) {
      this.options.menu.hide('outside');
    }
    if (event.pointerType !== 'touch' || !event.isPrimary || !this.options.canOpen()) return;
    const hitId = this.resolveHitEventId(event);
    if (hitId) this.selectHitIfNeeded(hitId);
    const score = this.options.getScore();
    const entries = score ? buildScoreContextMenuModel(score, this.options.getSelectedIds()) : [];
    if (entries.length > 0) this.populate(entries);
  };

  private onMenuChange = (event: Event): void => {
    const custom = event as CustomEvent<{ previous: boolean; proposed: boolean; reason?: string }>;
    if (event.composedPath()[0] !== this.options.menu || !custom.detail?.proposed) return;
    if (!this.options.canOpen()) {
      event.preventDefault();
      return;
    }
    const score = this.options.getScore();
    const entries = score ? buildScoreContextMenuModel(score, this.options.getSelectedIds()) : [];
    if (entries.length === 0) {
      event.preventDefault();
      return;
    }
    this.populate(entries);
  };

  private onMenuAction = (event: Event): void => {
    const custom = event as CustomEvent<{ action: string }>;
    const item = event.composedPath()[0];
    if (event.defaultPrevented || !(item instanceof HTMLElement) || item.localName !== 'en-menu-item') return;
    const actionKey = custom.detail?.action;
    if (!actionKey) return;
    const action = this.actions.get(actionKey);
    if (!action) return;
    const menu = this.options.menu;
    queueMicrotask(async () => {
      if (event.defaultPrevented) return;
      await menu.updateComplete;
      if (menu.open) return;
      if ('uiAction' in action) {
        this.options.onOpenTuplet();
      } else {
        this.options.onCommand(action.command);
        this.options.onFocusScore();
      }
    });
  };

  private populate(entries: readonly ScoreContextMenuEntry[]): void {
    const { menu } = this.options;
    const signature = JSON.stringify(entries);
    if (signature === this.lastSignature && menu.childElementCount > 0) return;
    this.lastSignature = signature;

    const doc = menu.ownerDocument;
    this.actions.clear();
    const nodes: Node[] = [];
    let sawDirectItem = false;
    let addedSubmenuSeparator = false;

    for (const entry of entries) {
      if (entry.kind === 'item') {
        sawDirectItem = true;
        this.actions.set(entry.id, entry);
        const item = doc.createElement('en-menu-item');
        item.setAttribute('action', entry.id);
        item.setAttribute('size', 'inherit');
        item.textContent = entry.label;
        nodes.push(item);
      } else {
        if (sawDirectItem && !addedSubmenuSeparator) {
          const sep = doc.createElement('hr');
          sep.setAttribute('role', 'separator');
          nodes.push(sep);
          addedSubmenuSeparator = true;
        }
        const triggerId = `${entry.id}-trigger`;
        const trigger = doc.createElement('en-menu-item');
        trigger.id = triggerId;
        trigger.setAttribute('size', 'inherit');
        trigger.textContent = entry.label;
        nodes.push(trigger);

        const submenu = doc.createElement('en-menu');
        submenu.setAttribute('for', triggerId);
        submenu.setAttribute('label', entry.label);
        for (const subAction of entry.items) {
          this.actions.set(subAction.id, subAction);
          const subItem = doc.createElement('en-menu-item');
          subItem.setAttribute('action', subAction.id);
          subItem.setAttribute('size', 'inherit');
          subItem.textContent = subAction.label;
          submenu.append(subItem);
        }
        nodes.push(submenu);
      }
    }
    menu.replaceChildren(...nodes);
  }

  /** Opens the context menu for the active selection anchored near the given point or score editor. */
  openForSelection(point?: { x: number; y: number }): boolean {
    if (!this.options.canOpen()) return false;
    const score = this.options.getScore();
    const entries = score ? buildScoreContextMenuModel(score, this.options.getSelectedIds()) : [];
    if (entries.length === 0) return false;
    void this.openPrepared(entries, point);
    return true;
  }

  hide(): void {
    if (this.options.menu.open) this.options.menu.hide();
  }

  dispose(): void {
    this.hide();
    this.abort.abort();
  }
}
