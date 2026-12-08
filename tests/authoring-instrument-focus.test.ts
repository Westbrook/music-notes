import { describe, expect, it } from 'vitest';
import {
  buildViewUrl,
  partUrlParam,
  readPartFromUrl,
  readViewFromUrl,
  resolvePartIdFromParam,
  slugifyPartParam,
  VIEW_MODES,
} from '../src/authoring/view-router.js';
import type { PartDefinition } from '../src/authoring/types.js';
import { EditorSession } from '../src/authoring/editor.js';
import { createProject } from '../src/authoring/project.js';
import { effectiveParts } from '../src/authoring/part-label.js';
import { buildProjection } from '../src/authoring/projection.js';
import { mountAuthorFixture } from './author-fixture.js';

const ensembleParts: PartDefinition[] = [
  { id: 'part-tpt', label: 'Trumpet', instrument: 'trumpet', staffIds: ['s-tpt'] },
  { id: 'part-tsax', label: 'Tenor Sax', instrument: 'tenor-sax', staffIds: ['s-tsax'] },
  { id: 'part-pno', label: 'Piano', instrument: 'piano', staffIds: ['s-pno-rh', 's-pno-lh'] },
];

describe('single-instrument focus URL routing across all four Author sections', () => {
  it('reads and builds optional ?part= URLs for Write, Read, Listen, and Pages', () => {
    for (const mode of VIEW_MODES) {
      const focused = buildViewUrl(mode, '/music-notes/', `https://example.test/music-notes/author/${mode}/`, 'tenor-sax');
      expect(focused).toBe(`/music-notes/author/${mode}/?part=tenor-sax`);
      expect(readViewFromUrl(`https://example.test${focused}`)).toBe(mode);
      expect(readPartFromUrl(`https://example.test${focused}`)).toBe('tenor-sax');

      const cleared = buildViewUrl(mode, '/music-notes/', `https://example.test${focused}`, null);
      expect(cleared).toBe(`/music-notes/author/${mode}/`);
      expect(readPartFromUrl(`https://example.test${cleared}`)).toBeNull();
    }
  });

  it('preserves focused ?part= when switching between sections', () => {
    const start = 'https://example.test/author/write/?part=trumpet';
    expect(buildViewUrl('read', '/', start)).toBe('/author/read/?part=trumpet');
    expect(buildViewUrl('listen', '/', start)).toBe('/author/listen/?part=trumpet');
    expect(buildViewUrl('pages', '/', start)).toBe('/author/pages/?part=trumpet');
  });

  it('accepts ?instrument= alias and trailing section path segment when reading URLs', () => {
    expect(readPartFromUrl('https://example.test/author/listen/?instrument=piano')).toBe('piano');
    expect(readViewFromUrl('https://example.test/author/read/trumpet')).toBe('read');
    expect(readPartFromUrl('https://example.test/author/read/trumpet')).toBe('trumpet');
    expect(readPartFromUrl('https://example.test/author/pages/index.html')).toBeNull();
  });

  it('resolves part IDs, label slugs, and instrument names with safe fallback to Full score', () => {
    expect(resolvePartIdFromParam(null, ensembleParts)).toBe('score');
    expect(resolvePartIdFromParam('score', ensembleParts)).toBe('score');
    expect(resolvePartIdFromParam('part-tpt', ensembleParts)).toBe('part-tpt');
    expect(resolvePartIdFromParam('PART-TSAX', ensembleParts)).toBe('part-tsax');
    expect(resolvePartIdFromParam('tenor-sax', ensembleParts)).toBe('part-tsax');
    expect(resolvePartIdFromParam('Trumpet', ensembleParts)).toBe('part-tpt');
    expect(resolvePartIdFromParam('unknown-horn', ensembleParts)).toBe('score');
  });

  it('produces clean unique slugs and falls back to part.id when labels collide', () => {
    expect(slugifyPartParam('Tenor Sax')).toBe('tenor-sax');
    expect(partUrlParam('score', ensembleParts)).toBeNull();
    expect(partUrlParam('part-tsax', ensembleParts)).toBe('tenor-sax');

    const duplicateLabels: PartDefinition[] = [
      { id: 'horn-1', label: 'Horn', staffIds: ['s1'] },
      { id: 'horn-2', label: 'Horn', staffIds: ['s2'] },
    ];
    expect(partUrlParam('horn-1', duplicateLabels)).toBe('horn-1');
    expect(partUrlParam('horn-2', duplicateLabels)).toBe('horn-2');
  });

  it('mounts the direct header instrument focus select outside Write-only containers', () => {
    const shell = mountAuthorFixture();
    try {
      const wrapper = shell.querySelector<HTMLElement>('#header-part-focus');
      const select = shell.querySelector<HTMLSelectElement>('#header-part-select');
      expect(wrapper).not.toBeNull();
      expect(wrapper!.closest('header.app-header')).not.toBeNull();
      expect(wrapper!.closest('#pointer-tools, #write-tools, #author-workbench')).toBeNull();
      expect(wrapper!.hidden).toBe(true);
      expect(select?.classList.contains('author-select')).toBe(true);
      expect(select?.querySelector('button > selectedcontent')).not.toBeNull();
    } finally {
      document.body.replaceChildren();
    }
  });

  it('mounts visual-only screen zoom controls in the header for Write, Read, and Listen', () => {
    const shell = mountAuthorFixture();
    try {
      const group = shell.querySelector<HTMLElement>('#screen-zoom-group');
      const out = shell.querySelector<HTMLElement>('#screen-zoom-out');
      const inc = shell.querySelector<HTMLElement>('#screen-zoom-in');
      const readout = shell.querySelector<HTMLElement>('#screen-zoom-value');
      expect(group).not.toBeNull();
      expect(group!.closest('header.app-header')).not.toBeNull();
      expect(group!.hidden).toBe(false);
      expect(out).not.toBeNull();
      expect(inc).not.toBeNull();
      expect(readout?.textContent?.trim()).toBe('100%');
      expect(readout?.hasAttribute('aria-live')).toBe(false);
    } finally {
      document.body.replaceChildren();
    }
  });

  it('exposes a newly added staff via effectiveParts immediately and removes it on Undo', () => {
    const project = createProject(`<music-staff id="s1" label="Trumpet" instrument="trumpet" clef="treble" key="C" meter="4/4">
      <music-measure id="m1"><music-note id="n1" pitch="C5" duration="whole"></music-note></music-measure>
    </music-staff>`, 'Combo');
    const session = new EditorSession(project);
    expect(effectiveParts(session.project, session.score)).toHaveLength(1);

    const added = session.execute({ type: 'add-staff', label: 'Bass', clef: 'bass', key: 'C', instrument: 'bass' });
    const parts = effectiveParts(session.project, session.score);
    expect(parts).toHaveLength(2);
    const bassPart = parts[1];
    expect(bassPart.label).toBe('Bass');
    expect(bassPart.instrument).toBe('bass');
    expect(bassPart.staffIds).toEqual([added.selectionId]);

    const bassProjection = buildProjection(session.project, bassPart.id);
    expect(bassProjection.score.staves.map(s => s.id)).toEqual([added.selectionId]);

    session.undo();
    expect(effectiveParts(session.project, session.score)).toHaveLength(1);
    expect(session.score.staves).toHaveLength(1);
  });

  it('exposes and projects uncovered staves in existing multi-staff compositions as implicit parts', () => {
    const multiStaffHtml = `<music-system id="sys">
      <music-staff id="s1" label="Trumpet" instrument="trumpet" clef="treble" key="C" meter="4/4">
        <music-measure id="m1"><music-note id="n1" pitch="C5" duration="whole"></music-note></music-measure>
      </music-staff>
      <music-staff id="s2" label="Bass" instrument="bass" clef="bass" key="C" meter="4/4">
        <music-measure id="m2"><music-note id="n2" pitch="C3" duration="whole"></music-note></music-measure>
      </music-staff>
    </music-system>`;
    // Simulate a legacy saved project where only the first staff had a PartDefinition.
    const project = createProject(multiStaffHtml, 'Legacy Duet', [
      { id: 'part-1', label: 'Trumpet', instrument: 'trumpet', staffIds: ['s1'] },
    ]);
    const score = buildProjection(project, 'score').score;
    const parts = effectiveParts(project, score);
    expect(parts.map(p => [p.id, p.label])).toEqual([
      ['part-1', 'Trumpet'],
      ['staff:s2', 'Bass'],
    ]);
    const bassProjection = buildProjection(project, 'staff:s2');
    expect(bassProjection.score.staves.map(s => s.id)).toEqual(['s2']);
    expect(resolvePartIdFromParam('bass', parts)).toBe('staff:s2');
    expect(partUrlParam('staff:s2', parts)).toBe('bass');
  });
});
