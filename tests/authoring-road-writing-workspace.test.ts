// @vitest-environment happy-dom
/**
 * ROAD-CONTEXTUAL through the real Author shell, session and controls. Engraving
 * dispatch alone is stubbed. Widths exercise application policy, not native
 * layout, popover geometry, trusted keyboard input, touch or publication.
 */
import { mountAuthorFixture } from './author-fixture.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthorWorkspace } from '../src/authoring/main.js';
import { createProject } from '../src/authoring/project.js';
import { RecoveryStore } from '../src/authoring/storage.js';
import { add, rational } from '../src/model/index.js';
import type { PitchDirection } from '../src/model/types.js';

const emptyRoadBar = `<music-staff id="roads" label="Roads" notation="three-roads" meter="4/4">
  <music-measure id="road-bar" incomplete><music-voice id="road-voice"></music-voice></music-measure>
</music-staff>`;
const phrase: readonly PitchDirection[] = ['same', 'higher', 'lower', 'same'];
const actions: string[] = [];
let app: AuthorWorkspace | undefined;
let sequence = 0;
let widthDescriptor: PropertyDescriptor | undefined;

function el<T extends HTMLElement = HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing actual Author control #${id}.`);
  return element as T;
}

function available(element: HTMLElement): boolean {
  if (element.closest('[hidden],[inert],[aria-hidden="true"]') || element.matches(':disabled')) return false;
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement && !parent.open
      && !parent.querySelector(':scope > summary')?.contains(element)) return false;
  }
  return true;
}

async function flush(): Promise<void> {
  await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
}

async function click(id: string): Promise<void> {
  const target = el<HTMLButtonElement>(id);
  expect(available(target), `#${id} is available`).toBe(true);
  actions.push(`click:${id}`); target.click(); await flush();
}

async function chooseValue(id: string, value: string): Promise<void> {
  const target = el<HTMLSelectElement>(id);
  expect(available(target), `#${id} is available`).toBe(true);
  expect([...target.options].some(option => option.value === value && !option.disabled)).toBe(true);
  actions.push(`field:${id}`); target.value = value;
  target.dispatchEvent(new Event('input', { bubbles: true }));
  target.dispatchEvent(new Event('change', { bubbles: true }));
  await flush();
}

async function press(key: string, options: KeyboardEventInit = {}): Promise<KeyboardEvent> {
  // Focus must come from the actual chooser action, never from this helper.
  expect(document.activeElement).toBe(el('score-editor'));
  const event = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...options });
  actions.push(`key:${key}`); document.activeElement!.dispatchEvent(event); await flush();
  return event;
}

function controlType(element: Element): string | undefined {
  if (element.tagName === 'BUTTON') return (element as HTMLButtonElement).type;
  return element.shadowRoot?.querySelector('button')?.type;
}

function directionButton(direction: PitchDirection): HTMLButtonElement {
  const matches = [...el('entry-direction-chooser').querySelectorAll<HTMLButtonElement>('en-button, button')]
    .filter(button => new RegExp(`^${direction}(?:\\s|$)`, 'i').test(button.textContent?.trim() ?? ''));
  expect(matches, `One explicitly labelled ${direction} button`).toHaveLength(1);
  return matches[0];
}

function recipe(): Record<string, string | boolean> {
  return {
    ...Object.fromEntries(['event-kind', 'event-pitch', 'event-pitches', 'event-alteration', 'event-direction', 'event-duration',
      'event-dots', 'event-accidental-display', 'event-stem', 'event-beam', 'insert-position']
      .map(id => [id, el<HTMLInputElement | HTMLSelectElement>(id).value])),
    measureRest: el<HTMLInputElement>('event-measure-rest').checked,
    rhythmic: el<HTMLInputElement>('event-rhythmic').checked,
  };
}

function accepted() {
  return { source: app!.session.project.sourceHtml, revision: app!.session.revision,
    undo: app!.session.canUndo, redo: app!.session.canRedo, cursor: app!.session.cursor,
    selection: app!.session.selection, pending: app!.session.project.pendingSource };
}

function events() { return app!.session.score.staves[0].measures[0].voices[0].events; }

function writing(): void {
  expect(document.body.dataset.entryMode).toBe('true');
  expect(el('toggle-entry').getAttribute('aria-pressed')).toBe('true');
  expect(el('select-mode').getAttribute('aria-pressed')).toBe('false');
}

function noGeneralTask(): void {
  for (const id of ['entry-settings', 'workspace-tools', 'source-panel', 'selection-pitch-chooser',
    'selection-value-chooser', 'selection-shared-chooser']) {
    expect(el(id).hidden, `The road phrase does not visit #${id}`).toBe(true);
  }
  expect(el<HTMLDialogElement>('author-confirmation').open).toBe(false);
}

function mount(): void {
  const stored = new Map<string, string>();
  const recovery = new RecoveryStore({ key: `road-writing-workspace-${++sequence}`, writerId: 'road-writing-test',
    storage: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => { stored.set(key, value); },
      removeItem: key => { stored.delete(key); } },
    locks: { request: async (_name, action) => action() },
  });
  app = new AuthorWorkspace({ project: createProject(emptyRoadBar, 'Direct road writing'), recovery });
}

beforeEach(() => {
  widthDescriptor = Object.getOwnPropertyDescriptor(window, 'innerWidth');
  for (const attribute of [...document.body.attributes]) document.body.removeAttribute(attribute.name);
  mountAuthorFixture(); actions.length = 0;
  vi.spyOn(AuthorWorkspace.prototype as unknown as { requestRender(): void }, 'requestRender').mockImplementation(() => {});
  vi.spyOn(window.navigator, 'platform', 'get').mockReturnValue('Linux x86_64');
});

afterEach(async () => {
  app?.dispose(); app = undefined; await flush(); vi.restoreAllMocks(); document.body.replaceChildren();
  if (widthDescriptor) Object.defineProperty(window, 'innerWidth', widthDescriptor);
});

describe('ROAD-CONTEXTUAL direct writing retains relative musical semantics', () => {
  it.each([1180, 390])('writes Same → Higher → Lower → Same without repeated general options at width policy %s', async width => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
    mount(); const initial = accepted();
    expect(events()).toEqual([]); expect(app!.session.source.querySelector('music-rest')).toBeNull();
    await click('toggle-entry'); writing();
    expect(el<HTMLSelectElement>('event-kind').value).toBe('road');
    await click('entry-value-trigger'); await chooseValue('event-duration', 'quarter'); await chooseValue('event-dots', '0');
    await click('close-entry-value');
    expect(accepted()).toEqual(initial);
    const initialRecipe = recipe();
    const snapshots = [initial.source];
    const cursors: ReturnType<typeof accepted>['cursor'][] = [];
    const ids: string[] = [];
    actions.length = 0;

    for (const [index, direction] of phrase.entries()) {
      const beforeChoice = accepted(), previousRecipe = recipe();
      expect(el('entry-direction-trigger').closest('#entry-slot-options')).not.toBeNull();
      expect(el('entry-direction-trigger').getAttribute('popovertarget')
        ?? el('entry-direction-trigger').dataset.surfaceTarget).toBe('entry-direction-chooser');
      await click('entry-direction-trigger');
      expect(el('entry-direction-chooser').hidden).toBe(false); writing(); noGeneralTask();
      expect(accepted()).toEqual(beforeChoice);
      const choice = directionButton(direction);
      expect(controlType(choice)).toBe('button'); expect(available(choice)).toBe(true);
      actions.push(`direction:${direction}`); choice.click(); await flush();
      expect(el('entry-direction-chooser').hidden).toBe(true);
      expect(document.activeElement).toBe(el('score-editor')); writing(); noGeneralTask();
      expect(accepted()).toEqual(beforeChoice);
      expect(recipe()).toEqual({ ...previousRecipe, 'event-direction': direction });
      expect(recipe()['event-duration']).toBe('quarter'); expect(recipe()['event-dots']).toBe('0');
      cursors.push(app!.session.cursor);

      expect((await press('Enter')).defaultPrevented).toBe(true); writing(); noGeneralTask();
      expect(app!.session.revision).toBe(beforeChoice.revision + 1);
      expect(app!.session.score.staves).toHaveLength(1); expect(app!.session.score.staves[0].measures).toHaveLength(1);
      expect(events()).toHaveLength(index + 1);
      const event = events()[index]; ids.push(event.id);
      expect(event).toMatchObject({ kind: 'road', pitchDirection: direction, duration: 'quarter', dots: 0,
        pitches: [], onset: rational(index, 4), time: rational(1, 4), tupletIds: [], tie: 'none', measureRest: false });
      expect(events().map(item => item.pitchDirection)).toEqual(phrase.slice(0, index + 1));
      expect(app!.session.cursor).toEqual({ staffId: 'roads', measureId: 'road-bar', voiceIndex: 0, eventId: event.id });
      expect(app!.session.source.querySelector('[pitch], [pitches], music-note, music-rest, music-slash')).toBeNull();
      expect(recipe()).toEqual({ ...initialRecipe, 'event-direction': direction });
      snapshots.push(app!.session.project.sourceHtml);
    }

    expect(new Set(ids).size).toBe(4);
    expect(events().map(event => event.id)).toEqual(ids);
    expect(add(events()[3].onset, events()[3].time)).toEqual(rational(1));
    expect(app!.session.revision).toBe(initial.revision + 4);
    expect(actions).toEqual(phrase.flatMap(direction => ['click:entry-direction-trigger', `direction:${direction}`, 'key:Enter']));
    const finalRecipe = recipe();
    for (let index = 3; index >= 0; index--) {
      expect((await press('z', { ctrlKey: true })).defaultPrevented).toBe(true);
      expect(app!.session.project.sourceHtml).toBe(snapshots[index]);
      expect(app!.session.cursor).toEqual(cursors[index]);
      expect(events().map(event => event.id)).toEqual(ids.slice(0, index));
      expect(recipe()).toEqual(finalRecipe); writing(); noGeneralTask();
      expect(app!.session.canUndo).toBe(index > 0); expect(app!.session.canRedo).toBe(true);
    }
    // Even a changed next direction must retain the four musical Redo steps.
    const afterUndo = accepted(); await click('entry-direction-trigger');
    directionButton('lower').click(); await flush();
    expect(accepted()).toEqual(afterUndo); expect(recipe()).toEqual({ ...finalRecipe, 'event-direction': 'lower' });
    expect(document.activeElement).toBe(el('score-editor'));
    expect(events()).toEqual([]); expect(app!.session.source.querySelector('music-rest')).toBeNull();
    const nextRecipe = recipe();
    for (let index = 0; index < phrase.length; index++) {
      expect((await press('z', { ctrlKey: true, shiftKey: true })).defaultPrevented).toBe(true);
      expect(app!.session.project.sourceHtml).toBe(snapshots[index + 1]);
      expect(events().map(event => event.id)).toEqual(ids.slice(0, index + 1));
      expect(events().map(event => event.pitchDirection)).toEqual(phrase.slice(0, index + 1));
      expect(app!.session.cursor).toEqual({ staffId: 'roads', measureId: 'road-bar', voiceIndex: 0, eventId: ids[index] });
      expect(recipe()).toEqual(nextRecipe); writing(); noGeneralTask();
      expect(app!.session.canUndo).toBe(true); expect(app!.session.canRedo).toBe(index < phrase.length - 1);
    }
  });
});

describe('multi-part and multi-staff three-roads writing cursor', () => {
  const multiPartRoads = `<music-system id="trio">
  <music-staff id="part-1" label="Voice 1" notation="three-roads" meter="4/4">
    <music-measure id="p1-m1" incomplete><music-voice id="p1-v1"></music-voice></music-measure>
  </music-staff>
  <music-staff id="part-2" label="Voice 2" notation="three-roads" meter="4/4">
    <music-measure id="p2-m1"><music-rest id="p2-r1" measure></music-rest></music-measure>
  </music-staff>
  <music-staff id="part-3" label="Voice 3" notation="three-roads" meter="4/4">
    <music-measure id="p3-m1"><music-rest id="p3-r1" measure></music-rest></music-measure>
  </music-staff>
</music-system>`;

  function mountMultiPart(): void {
    const stored = new Map<string, string>();
    const recovery = new RecoveryStore({ key: `road-multipart-${++sequence}`, writerId: 'road-multipart-test',
      storage: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => { stored.set(key, value); },
        removeItem: key => { stored.delete(key); } },
      locks: { request: async (_name, action) => action() },
    });
    const project = createProject(multiPartRoads, 'Three-roads trio');
    app = new AuthorWorkspace({ project, recovery });
  }

  it('writes into second and third parts when switching parts via part-select and pressing Write notes', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1180 });
    mountMultiPart();
    const parts = app!.session.project.parts;
    expect(parts.map(part => part.staffIds)).toEqual([['part-1'], ['part-2'], ['part-3']]);

    await click('toggle-entry'); writing();
    expect(app!.session.cursor?.staffId).toBe('part-1');
    expect((await press('Enter')).defaultPrevented).toBe(true);
    expect(app!.session.score.staves[0].measures[0].voices[0].events).toHaveLength(1);

    // Switch to Part 2, then press Write notes: must write in Part 2, not snap back to Part 1.
    await click('location-trigger');
    await chooseValue('part-select', parts[1].id);
    await click('close-location');
    await click('toggle-entry'); writing();
    expect(el<HTMLSelectElement>('part-select').value).toBe(parts[1].id);
    expect(app!.session.cursor?.staffId).toBe('part-2');
    expect((await press('Enter')).defaultPrevented).toBe(true);
    expect(app!.session.score.staves[1].measures[0].voices[0].events).toMatchObject([{ kind: 'road', pitchDirection: 'same' }]);

    // Switch to Part 3, then press Write notes: must write in Part 3.
    await click('location-trigger');
    await chooseValue('part-select', parts[2].id);
    await click('close-location');
    await click('toggle-entry'); writing();
    expect(el<HTMLSelectElement>('part-select').value).toBe(parts[2].id);
    expect(app!.session.cursor?.staffId).toBe('part-3');
    expect((await press('Enter')).defaultPrevented).toBe(true);
    expect(app!.session.score.staves[2].measures[0].voices[0].events).toMatchObject([{ kind: 'road', pitchDirection: 'same' }]);
  });

  it('writes into second and third staves in Full score after selecting them via click or staff-select', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1180 });
    mountMultiPart();

    await click('toggle-entry'); writing();
    expect((await press('Enter')).defaultPrevented).toBe(true);
    expect(app!.session.score.staves[0].measures[0].voices[0].events).toHaveLength(1);

    // Select Staff 2's rest in Select mode, then press Write notes.
    await click('select-mode');
    el('score-host').dispatchEvent(new CustomEvent('notation-select', { bubbles: true, composed: true, detail: {
      sourceId: 'p2-r1', sourceElement: app!.session.source.querySelector('#p2-r1'),
      shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, clickCount: 1, pointerType: 'mouse',
    } }));
    await flush();
    await click('toggle-entry'); writing();
    expect(app!.session.cursor?.staffId).toBe('part-2');
    expect((await press('Enter')).defaultPrevented).toBe(true);
    expect(app!.session.score.staves[1].measures[0].voices[0].events).toMatchObject([{ kind: 'road', pitchDirection: 'same' }]);

    // Choose Staff 3 via Location -> staff-select, then press Write notes.
    await click('location-trigger');
    await chooseValue('staff-select', 'part-3');
    await click('close-location');
    await click('toggle-entry'); writing();
    expect(app!.session.cursor?.staffId).toBe('part-3');
    expect((await press('Enter')).defaultPrevented).toBe(true);
    expect(app!.session.score.staves[2].measures[0].voices[0].events).toMatchObject([{ kind: 'road', pitchDirection: 'same' }]);
  });

  it('switches from Select back to Write after wrapping a tuplet in an implicit voice without opening Location', async () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 1180 });
    const implicitRoadBar = `<music-staff id="roads" label="3 roads" notation="three-roads" meter="4/4">
  <music-measure id="road-bar" incomplete></music-measure>
</music-staff>`;
    const stored = new Map<string, string>();
    const recovery = new RecoveryStore({ key: `road-tuplet-${++sequence}`, writerId: 'road-tuplet-test',
      storage: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => { stored.set(key, value); },
        removeItem: key => { stored.delete(key); } },
      locks: { request: async (_name, action) => action() },
    });
    app = new AuthorWorkspace({ project: createProject(implicitRoadBar, 'Tuplet write resume'), recovery });

    await click('toggle-entry'); writing();
    await click('entry-value-trigger'); await chooseValue('event-duration', 'eighth'); await chooseValue('event-dots', '0'); await click('close-entry-value');
    await click('toggle-entry');
    for (let i = 0; i < 3; i++) expect((await press('Enter')).defaultPrevented).toBe(true);
    const written = app!.session.score.staves[0].measures[0].voices[0].events;
    expect(written).toHaveLength(3);

    await click('select-mode');
    for (const [index, event] of written.entries()) {
      el('score-host').dispatchEvent(new CustomEvent('notation-select', { bubbles: true, composed: true, detail: {
        sourceId: event.id, sourceElement: app!.session.source.querySelector(`[id="${event.id}"]`),
        shiftKey: index > 0, ctrlKey: false, metaKey: false, altKey: false, clickCount: 1, pointerType: 'mouse',
      } }));
      await flush();
    }
    await click('edit-selected-event');
    await click('wrap-tuplet');
    expect(app!.session.score.staves[0].measures[0].voices[0].tuplets).toHaveLength(1);

    await click('toggle-entry');
    writing();
    expect(el('location-panel').hidden).toBe(true);
    expect(el('entry-mode-reason').hidden).toBe(true);
    expect(app!.session.cursor).toEqual({ staffId: 'roads', measureId: 'road-bar', voiceIndex: 0, eventId: written[2].id });

    // Next note after a complete tuplet must be inserted OUTSIDE the tuplet.
    await click('entry-value-trigger'); await chooseValue('event-duration', 'quarter'); await chooseValue('event-dots', '0'); await click('close-entry-value');
    await click('toggle-entry');
    expect((await press('Enter')).defaultPrevented).toBe(true);
    const afterTuplet = app!.session.score.staves[0].measures[0].voices[0].events;
    expect(afterTuplet).toHaveLength(4);
    expect(afterTuplet[3].tupletIds).toEqual([]);
    expect(afterTuplet[3].onset).toEqual(rational(1, 4));

    // Fill the remainder of bar 1 with a quarter note + a complete 3:2 quarter triplet (total = 1/4 + 1/4 + 1/4 + 1/4 = 1? Wait: 1/4 + 1/4 + 2/4 = 1!).
    // Write 1 quarter (onset 1/4 -> 1/2), then 3 eighths wrapped in a triplet? Let's write 1 quarter (total 3/4) + 2 eighths (total 4/4), wrap 2 eighths as 3:2, add 3rd eighth inside -> bar 1 full ending in a complete tuplet!
    expect((await press('Enter')).defaultPrevented).toBe(true); // beat 3 (quarter, total 3/4)
    await click('entry-value-trigger'); await chooseValue('event-duration', 'eighth'); await click('close-entry-value');
    await click('toggle-entry');
    expect((await press('Enter')).defaultPrevented).toBe(true); // beat 4 eighth 1
    expect((await press('Enter')).defaultPrevented).toBe(true); // beat 4 eighth 2
    const bar1Events = app!.session.score.staves[0].measures[0].voices[0].events;
    expect(bar1Events).toHaveLength(7);

    // Wrap the last 2 eighths into an incomplete 3:2 triplet, then add the 3rd eighth inside to complete both the triplet and bar 1.
    await click('select-mode');
    for (const [index, event] of bar1Events.slice(-2).entries()) {
      el('score-host').dispatchEvent(new CustomEvent('notation-select', { bubbles: true, composed: true, detail: {
        sourceId: event.id, sourceElement: app!.session.source.querySelector(`[id="${event.id}"]`),
        shiftKey: index === 1, ctrlKey: false, metaKey: false, altKey: false, clickCount: 1, pointerType: 'mouse',
      } }));
      await flush();
    }
    await click('wrap-tuplet');
    await click('toggle-entry'); writing();
    expect((await press('Enter')).defaultPrevented).toBe(true); // 3rd eighth completes the 3:2 triplet and fills bar 1 (4/4)
    const completedBar1 = app!.session.score.staves[0].measures[0];
    expect(completedBar1.voices[0].events).toHaveLength(8);
    expect(completedBar1.voices[0].events[7].tupletIds).toHaveLength(1);
    expect(app!.session.score.staves[0].measures).toHaveLength(1);

    // Adding the next note must recognize bar 1 as full and flow to bar 2 outside the tuplet!
    expect((await press('Enter')).defaultPrevented).toBe(true);
    expect(app!.session.score.staves[0].measures).toHaveLength(2);
    const bar2Events = app!.session.score.staves[0].measures[1].voices[0].events;
    expect(bar2Events).toHaveLength(1);
    expect(bar2Events[0]).toMatchObject({ kind: 'road', duration: 'eighth', onset: rational(0), tupletIds: [] });
  });
});
