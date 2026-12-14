import { phArrowCounterClockwise, phArrowUUpLeft, phCheck, phCode, phDownloadSimple, phEye, phFilePlus, phFolderOpen, phPlus, phSlidersHorizontal, phTrash, phX } from '../../ui/icons/phosphor.js';
import { bravuraCClef, bravuraFClef, bravuraGClef } from '../../ui/icons/bravura.js';
import { nativeOptionTemplate } from '../../ui/option-content.js';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { buttonContent } from '../../ui/button-content.js';
import './source-editor.js';
import '../../ui/offline-status.js';

const instrumentOptions = html`
  <button type="button"><selectedcontent></selectedcontent></button>
  <option value="">Default (neutral)</option>
  <option value="piano">Piano</option>
  <option value="guitar">Guitar</option>
  <option value="bass">Bass</option>
  <option value="trumpet">Trumpet</option>
  <option value="trombone">Trombone</option>
  <option value="tenor-sax">Tenor sax</option>
`;

/** Composition metadata and portable project file actions. */
export function documentMenu(): TemplateResult {
  return html`
    <section id="document-menu" class="document-menu surface-popover nonprinting" popover="auto" aria-labelledby="document-menu-heading">
      <div class="document-menu-heading">
        <h2 id="document-menu-heading">Document</h2>
        <en-button id="close-document-menu" class="document-menu-close quiet-button" variant="ghost" popovertarget="document-menu" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
      </div>
      <div class="document-menu-content popover-body">
        <label class="field" for="project-title">Composition title<input id="project-title" name="project-title" type="text" value="" maxlength="240" placeholder="Untitled composition" autocomplete="off" />
        </label>
        <label class="field" for="project-composer">Composer<input id="project-composer" name="project-composer" type="text" value="" maxlength="160" placeholder="Composer" autocomplete="off" />
        </label>
        <label class="field" for="project-subtitle">Subtitle<input id="project-subtitle" name="project-subtitle" type="text" maxlength="240" placeholder="Optional performance note">
        </label>
        <en-button id="score-setup-trigger" variant="secondary" popovertarget="score-setup">${buttonContent(phSlidersHorizontal, 'Score setup…', { layout: 'inline' })}</en-button>
        <div class="menu-divider"></div>
        <label class="field" for="new-template">Start with
          <select id="new-template" name="new-template" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="blank">Single staff</option>
            <option value="rhythm">Single-line rhythm staff</option>
            <option value="three-roads">3 roads music</option>
            <option value="lead">Lead sheet study</option>
            <option value="piano">Piano</option>
            <option value="ensemble">Ensemble</option>
          </select>
        </label>
        <en-button id="new-project" variant="secondary">${buttonContent(phFilePlus, 'New composition', { layout: 'inline' })}</en-button>
        <en-button id="open-project" variant="secondary">${buttonContent(phFolderOpen, 'Open project or musical HTML…', { layout: 'inline' })}</en-button>
        <input id="project-file" type="file" accept=".json,.html,.htm,application/json,text/html" hidden="">
        <en-button id="save-project" variant="secondary" hidden="">${buttonContent(phCheck, html`<span id="save-project-label">Save project</span>`, { layout: 'inline' })}</en-button>
        <en-button id="save-project-as" variant="secondary" hidden="">${buttonContent(phDownloadSimple, 'Save project as…', { layout: 'inline' })}</en-button>
        <en-button id="download-project" variant="secondary">${buttonContent(phDownloadSimple, 'Download project', { layout: 'inline' })}</en-button>
        <en-button id="export-html" variant="secondary">${buttonContent(phCode, 'Export musical HTML', { layout: 'inline' })}</en-button>
        <p class="field-help">Local recovery stays on this device. Download a project for a portable copy.</p>
        <details class="install-help">
          <summary>Install Music Notes</summary>
          <p class="field-help">On iPad or iPhone, open this page in Safari, choose Share → Add to Home Screen, leave Open as Web App on if shown, then tap Add. Launch Music Notes from that icon for a workspace without browser tabs or an address bar.</p>
          <p class="field-help">On other devices, use your browser’s Install app command if available. To move existing work from Safari, Download project here, then use Open project in the installed app.</p>
          <p class="field-help">Open the installed app online once and wait for offline setup below. Then you can reopen, compose, listen, and export without a connection. Keep downloaded project backups; the system can clear website storage.</p>
          <music-offline-status class="field-help"></music-offline-status>
        </details>
      </div>
    </section>
  `;
}

/** Staff and part forms with separate recoverable drafts. */
export function scoreSetup(): TemplateResult {
  return html`
    <section id="score-setup" class="surface-popover score-setup nonprinting" popover="auto" aria-labelledby="score-setup-heading">
      <div class="popover-heading">
        <h2 id="score-setup-heading">Score setup</h2>
        <en-button id="close-score-setup" class="quiet-button" variant="ghost" popovertarget="score-setup" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
      </div>
      <div class="popover-body">
        <section id="staff-inspector" class="setup-section" aria-label="Staves and parts">
          <div class="panel-heading">
            <h2>Staves</h2>
            <p>Keep players together. Parts may include several staves; pitches stay as authored.</p>
          </div>
          <div class="draft-notice">
            <p id="staff-draft-status" class="draft-status" role="status" aria-live="polite"></p>
            <div class="draft-actions">
              <en-button id="discard-staff-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowCounterClockwise, html`<span id="discard-staff-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
              <en-button id="return-staff-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowUUpLeft, html`<span id="return-staff-draft-label" data-control-label>Return to target</span>`)}</en-button>
              <en-button id="review-staff-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phEye, 'Review current changes')}</en-button>
            </div>
          </div>
          <div class="field-grid">
            <label class="field" for="staff-label">Staff label<input id="staff-label" name="staff-label" type="text" placeholder="Flute, piano upper…">
            </label>
            <label class="field" for="staff-instrument">Instrument<select id="staff-instrument" name="staff-instrument" class="author-select">
                ${instrumentOptions}
              </select>
            </label>
            <label class="field" for="staff-transpose">Transpose (semitones)<input id="staff-transpose" name="staff-transpose" type="number" min="-24" max="24" step="1" value="0" placeholder="0 (e.g. -2 for B♭)">
            </label>
            <label class="field" for="staff-notation">Notation<select id="staff-notation" name="staff-notation" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="pitched">Pitched · five lines</option>
                <option value="rhythm">Rhythm · one line</option>
                <option value="three-roads">3 roads music · three lines</option>
              </select>
            </label>
            <label class="field" for="staff-clef">Initial clef<select id="staff-clef" name="staff-clef" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                ${nativeOptionTemplate({ value: "treble", label: "Treble", icon: bravuraGClef })}
                ${nativeOptionTemplate({ value: "bass", label: "Bass", icon: bravuraFClef })}
                ${nativeOptionTemplate({ value: "alto", label: "Alto", icon: bravuraCClef })}
                ${nativeOptionTemplate({ value: "tenor", label: "Tenor", icon: bravuraCClef })}
              </select>
            </label>
            <label class="field" for="staff-key">Initial key<input id="staff-key" name="staff-key" type="text" value="C">
            </label>
          </div>
          <p id="staff-notation-help" class="field-help">Rhythm uses one line; 3 roads uses three lines for higher, same, or lower than the previous main pitch. Both omit clef and key. Changing notation does not convert existing events. For pitched ↔ rhythm, use rhythmic slashes to preserve prescribed attacks; remove incompatible attached marks deliberately. 3 roads needs authored directions, not inferred pitches.</p>
          <div class="button-row">
            <en-button id="apply-staff" variant="secondary">${buttonContent(phCheck, 'Apply to current staff')}</en-button>
            <en-button id="add-staff" variant="secondary">${buttonContent(phPlus, 'Add new staff')}</en-button>
          </div>
          <div class="subsection">
            <div class="draft-notice">
              <p id="part-draft-status" class="draft-status" role="status" aria-live="polite"></p>
              <div class="draft-actions">
                <en-button id="discard-part-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowCounterClockwise, html`<span id="discard-part-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
                <en-button id="return-part-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowUUpLeft, html`<span id="return-part-draft-label" data-control-label>Return to target</span>`)}</en-button>
                <en-button id="review-part-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phEye, 'Review current changes')}</en-button>
              </div>
            </div>
            <h3>Parts</h3>
            <div class="field-grid two-fields">
              <label class="field" for="part-label">Part name<input id="part-label" name="part-label" type="text" placeholder="Piano, rhythm section…">
              </label>
              <label class="field" for="part-instrument">Instrument<select id="part-instrument" name="part-instrument" class="author-select">
                  ${instrumentOptions}
                </select>
              </label>
            </div>
            <fieldset class="plain-fieldset">
              <legend>Staves in this part</legend>
              <div id="part-staves" class="check-row"></div>
            </fieldset>
            <div class="button-row">
              <en-button id="add-part" class="primary-button" variant="primary">${buttonContent(phPlus, 'Create part')}</en-button>
              <en-button id="update-part" variant="secondary">${buttonContent(phCheck, 'Update selected part')}</en-button>
              <en-button id="remove-part" class="danger-button" variant="danger">${buttonContent(phTrash, 'Remove part')}</en-button>
            </div>
          </div>
        </section>
      </div>
    </section>
  `;
}

/** Unapplied musical HTML remains an explicit native text draft. */
export function sourcePanel(): TemplateResult {
  return html`
    <section id="source-panel" class="surface-popover source-panel nonprinting" popover="auto" aria-labelledby="source-heading">
      <music-panel-frame>
        <div slot="header" class="popover-heading">
          <h2 id="source-heading">Musical HTML</h2>
          <en-button id="close-source" class="quiet-button" variant="ghost" popovertarget="source-panel" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
        </div>
        <div slot="body" class="source-content popover-body">
          <music-source-editor id="source-editor"></music-source-editor>
        </div>
      </music-panel-frame>
    </section>
  `;
}
