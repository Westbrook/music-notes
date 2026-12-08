import { describe, expect, it } from 'vitest';
import { readScore } from '../src/dom/index.js';
import { createPlaybackPlan } from '../src/authoring/playback-plan.js';
import { createProject } from '../src/authoring/project.js';
import { ListenController } from '../src/authoring/listen-controller.js';
import { mountAuthorFixture } from './author-fixture.js';

function parseScore(html: string) {
  const host = document.createElement('div');
  host.innerHTML = html.trim();
  const root = host.firstElementChild!;
  return readScore(root).score;
}

const duetHtml = `<music-system id="sys">
  <music-staff id="tpt" label="Trumpet" instrument="trumpet" clef="treble" key="C" meter="4/4">
    <music-measure id="tpt-m1">
      <music-tempo bpm="120"></music-tempo>
      <music-note id="tpt-n1" pitch="C5" duration="half"></music-note>
      <music-note id="tpt-n2" pitch="D5" duration="half"></music-note>
    </music-measure>
  </music-staff>
  <music-staff id="bass" label="Bass" instrument="bass" clef="bass" key="C" meter="4/4">
    <music-measure id="bass-m1">
      <music-note id="bass-n1" pitch="C3" duration="whole"></music-note>
    </music-measure>
  </music-staff>
</music-system>`;

describe('Listen play-along part exclusion and metronome', () => {
  it('excludes sounding notes for muted staves while preserving cues and tempos', () => {
    const score = parseScore(duetHtml);
    const full = createPlaybackPlan(score);
    expect(full.notes).toHaveLength(3);
    expect(full.baseBpm).toBe(120);

    const mutedTrumpet = createPlaybackPlan(score, undefined, undefined, [], {
      excludedStaffIds: new Set(['tpt']),
    });
    expect(mutedTrumpet.notes).toHaveLength(1);
    expect(mutedTrumpet.notes[0].instrument).toBe('bass');
    // Tempo written on the muted Trumpet staff still governs the ensemble.
    expect(mutedTrumpet.baseBpm).toBe(120);
    expect(mutedTrumpet.duration).toBeCloseTo(2.0, 5);
    // Visual cues for the muted Trumpet notes remain present so the player can read along.
    expect(mutedTrumpet.cues.map(cue => cue.id)).toContain('tpt-n1');
    expect(mutedTrumpet.cues.map(cue => cue.id)).toContain('tpt-n2');
    expect(mutedTrumpet.cues.map(cue => cue.id)).toContain('bass-n1');
  });

  it('generates beat-accurate metronome clicks for simple, compound, additive, and pickup meters', () => {
    const simple = createPlaybackPlan(parseScore(duetHtml), 120, undefined, [], { metronome: true });
    expect(simple.clicks).toEqual([
      { time: 0, accent: true },
      { time: 0.5, accent: false },
      { time: 1.0, accent: false },
      { time: 1.5, accent: false },
    ]);

    const compound = createPlaybackPlan(parseScore(`
      <music-staff id="s1" label="Solo" clef="treble" key="C" meter="6/8">
        <music-measure id="m1">
          <music-note id="n1" pitch="C4" duration="quarter" dots="1"></music-note>
          <music-note id="n2" pitch="G4" duration="quarter" dots="1"></music-note>
        </music-measure>
      </music-staff>`), 120, undefined, [], { metronome: true });
    // 6/8 clicks on dotted-quarter beats (1.5 quarter notes = 0.75s at 120 BPM).
    expect(compound.clicks).toHaveLength(2);
    expect(compound.clicks![0]).toEqual({ time: 0, accent: true });
    expect(compound.clicks![1].time).toBeCloseTo(0.75, 5);
    expect(compound.clicks![1].accent).toBe(false);

    const additive = createPlaybackPlan(parseScore(`
      <music-staff id="s1" label="Solo" clef="treble" key="C" meter="7/8" groups="2+2+3">
        <music-measure id="m1">
          <music-note id="n1" pitch="C4" duration="quarter"></music-note>
          <music-note id="n2" pitch="D4" duration="quarter"></music-note>
          <music-note id="n3" pitch="E4" duration="quarter" dots="1"></music-note>
        </music-measure>
      </music-staff>`), 120, undefined, [], { metronome: true });
    // 2+2+3 in 7/8 clicks on group starts: 0, 1.0q (0.5s), 2.0q (1.0s).
    expect(additive.clicks).toEqual([
      { time: 0, accent: true },
      { time: 0.5, accent: false },
      { time: 1.0, accent: false },
    ]);

    const pickup = createPlaybackPlan(parseScore(`
      <music-staff id="s1" label="Solo" clef="treble" key="C" meter="4/4">
        <music-measure id="m0" pickup="true">
          <music-note id="n0" pitch="G4" duration="quarter"></music-note>
        </music-measure>
        <music-measure id="m1">
          <music-note id="n1" pitch="C5" duration="whole"></music-note>
        </music-measure>
      </music-staff>`), 120, undefined, [], { metronome: true });
    // Pickup beat is unaccented; bar 1 downbeat at 0.5s is accented.
    expect(pickup.clicks![0]).toEqual({ time: 0, accent: false });
    expect(pickup.clicks![1]).toEqual({ time: 0.5, accent: true });
  });

  it('wires Parts mute checkboxes and Metronome toggle in ListenController for multi-part scores', () => {
    const shell = mountAuthorFixture();
    try {
      const project = createProject(duetHtml, 'Duet');
      let partId = 'score';
      const controller = new ListenController({
        control: <T extends HTMLElement>(id: string) => shell.querySelector<T>(`#${id}`)!,
        snapshot: () => ({ project, partId, active: true, hasDrafts: false }),
        highlight: () => {},
      });
      controller.refresh();

      const partsTrigger = shell.querySelector<HTMLElement>('#listen-parts-trigger')!;
      const partsList = shell.querySelector<HTMLElement>('#listen-parts-list')!;
      const includeAll = shell.querySelector<HTMLButtonElement>('#listen-parts-include-all')!;
      const metronomeBtn = shell.querySelector<HTMLElement>('#listen-metronome')!;

      expect(partsTrigger.hidden).toBe(false);
      expect(partsTrigger.textContent).toBe('Parts');
      const checkboxes = [...partsList.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
      expect(checkboxes).toHaveLength(2);
      expect(checkboxes.every(box => box.checked)).toBe(true);

      // Mute the first part (Trumpet)
      checkboxes[0].checked = false;
      checkboxes[0].dispatchEvent(new Event('change', { bubbles: true }));
      expect(partsTrigger.textContent).toBe('Parts · 1 muted');
      expect(partsTrigger.dataset.muted).toBe('true');
      expect(includeAll.disabled).toBe(false);

      // Restore all parts
      includeAll.click();
      expect(partsTrigger.textContent).toBe('Parts');
      expect(partsTrigger.dataset.muted).toBe('false');
      expect(checkboxes[0].checked).toBe(true);

      // Toggle Metronome on and off
      expect(metronomeBtn.getAttribute('aria-pressed')).toBe('false');
      metronomeBtn.click();
      expect(metronomeBtn.getAttribute('aria-pressed')).toBe('true');
      metronomeBtn.click();
      expect(metronomeBtn.getAttribute('aria-pressed')).toBe('false');

      // Focusing a single part hides the multi-part exclusion trigger
      partId = project.parts[0].id;
      controller.refresh();
      expect(partsTrigger.hidden).toBe(true);

      controller.dispose();
    } finally {
      document.body.replaceChildren();
    }
  });
});
