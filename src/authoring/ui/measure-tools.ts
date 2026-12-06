import { phArrowCounterClockwise, phArrowLeft, phArrowRight, phArrowUUpLeft, phCheck, phCheckCircle, phCopy, phEraser, phMagnifyingGlass, phPlus, phTrash } from '../../ui/icons/phosphor.js';
import { bravuraCClef, bravuraFClef, bravuraGClef, bravuraRestQuarter } from '../../ui/icons/bravura.js';
import { nativeOptionTemplate } from '../../ui/option-content.js';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { buttonContent } from '../../ui/button-content.js';

/** Measure editing, structural commands, and empty-voice completion. */
export function measureTools(): TemplateResult {
  return html`
    <section id="measure-inspector" class="tool-panel" role="tabpanel" aria-labelledby="tool-tab-measure" tabindex="0" hidden>
      <div class="panel-heading">
        <h2>Measure</h2>
        <p>Changes apply here. Following measures keep their context; meter and pickup changes align across staves.</p>
      </div>
      <div class="draft-notice">
        <p id="measure-draft-status" class="draft-status" role="status" aria-live="polite"></p>
        <div class="draft-actions">
          <en-button id="discard-measure-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowCounterClockwise, html`<span id="discard-measure-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
          <en-button id="return-measure-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowUUpLeft, html`<span id="return-measure-draft-label" data-control-label>Return to target</span>`)}</en-button>
          <en-button id="review-measure-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phMagnifyingGlass, 'Review current changes')}</en-button>
        </div>
      </div>
      <div class="field-grid">
        <label class="field" for="measure-meter">Meter<input id="measure-meter" name="measure-meter" type="text" value="4/4" placeholder="7/8 or 2+2+3/8">
        </label>
        <label class="field" for="measure-groups">Beat groups<input id="measure-groups" name="measure-groups" type="text" placeholder="Automatic, or 2+2+3">
        </label>
        <label class="field" for="measure-key">Key signature<input id="measure-key" name="measure-key" type="text" value="C" placeholder="C, Bb, F#m">
        </label>
        <label class="field" for="measure-clef">Clef<select id="measure-clef" name="measure-clef" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            ${nativeOptionTemplate({ value: "treble", label: "Treble", icon: bravuraGClef })}
            ${nativeOptionTemplate({ value: "bass", label: "Bass", icon: bravuraFClef })}
            ${nativeOptionTemplate({ value: "alto", label: "Alto", icon: bravuraCClef })}
            ${nativeOptionTemplate({ value: "tenor", label: "Tenor", icon: bravuraCClef })}
          </select>
        </label>
      </div>
      <section class="subsection" aria-labelledby="measure-repeats-heading">
        <h3 id="measure-repeats-heading">Repeats &amp; navigation</h3>
        <div class="field-grid">
          <label class="field" for="measure-repeat-start">Starting barline<select id="measure-repeat-start" name="measure-repeat-start" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="default">Default</option>
              <option value="repeat-start">Repeat start</option>
            </select>
          </label>
          <label class="field" for="measure-end-bar">Ending barline<select id="measure-end-bar" name="measure-end-bar" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="single">Single</option>
              <option value="double">Double</option>
              <option value="final">Final</option>
              <option value="repeat-end">Repeat end</option>
              <option value="none">None</option>
            </select>
          </label>
          <label class="field" for="measure-repeat-count">Repeats at barline
            <input id="measure-repeat-count" name="measure-repeat-count" type="number" min="1" max="99" step="1" value="1" title="Number of times to repeat (1 = play twice; 2 = 2×, plays 3 times)">
          </label>
          <label class="field" for="measure-ending">Ending bracket
            <input id="measure-ending" name="measure-ending" type="text" value="" placeholder="1, 2, or 1, 2" list="measure-ending-presets" autocomplete="off">
            <datalist id="measure-ending-presets">
              <option value="1"></option>
              <option value="2"></option>
              <option value="1, 2"></option>
              <option value="3"></option>
            </datalist>
          </label>
          <label class="field" for="measure-nav-marker">Start marker<select id="measure-nav-marker" name="measure-nav-marker" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">None</option>
              <option value="segno">Segno (𝄋)</option>
              <option value="coda">Coda (𝄌)</option>
            </select>
          </label>
          <label class="field" for="measure-nav-jump">Jump / ending<select id="measure-nav-jump" name="measure-nav-jump" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">None</option>
              <option value="fine">Fine</option>
              <option value="to-coda">To Coda</option>
              <option value="dc">D.C.</option>
              <option value="dc-al-fine">D.C. al Fine</option>
              <option value="dc-al-coda">D.C. al Coda</option>
              <option value="ds">D.S.</option>
              <option value="ds-al-fine">D.S. al Fine</option>
              <option value="ds-al-coda">D.S. al Coda</option>
            </select>
          </label>
        </div>
      </section>
      <div class="check-row">
        <label class="check-field" for="measure-pickup">
          <input id="measure-pickup" name="measure-pickup" type="checkbox"> Pickup</label>
        <label class="check-field" for="measure-incomplete">
          <input id="measure-incomplete" name="measure-incomplete" type="checkbox"> Incomplete draft</label>
      </div>
      <div class="button-row">
        <en-button id="apply-measure" class="primary-button" variant="primary">${buttonContent(phCheck, 'Apply measure settings')}</en-button>
        <en-button id="add-voice" variant="secondary">${buttonContent(phPlus, 'Add voice')}</en-button>
      </div>
      <div class="subsection">
        <p id="short-ending-help" class="field-help">A deliberate short ending must be reviewed before publishing; marking a draft does not approve it.</p>
        <p id="short-ending-empty-help" class="field-help" hidden>This measure has unwritten voices. Write each empty voice or use Fill remainder with rests below before approving a short ending.</p>
        <div class="button-row">
          <en-button id="review-short-measure" aria-describedby="measure-draft-status short-ending-help" variant="secondary">${buttonContent(phCheckCircle, 'Approve intentional short ending', { layout: 'inline' })}</en-button>
          <en-button id="clear-short-review" class="quiet-button" variant="ghost">${buttonContent(phEraser, 'Clear approval')}</en-button>
        </div>
      </div>
      <div class="subsection button-row">
        <en-button id="move-measure-earlier" variant="secondary">${buttonContent(phArrowLeft, 'Move measure earlier')}</en-button>
        <en-button id="move-measure-later" variant="secondary">${buttonContent(phArrowRight, 'Move measure later')}</en-button>
        <en-button id="remove-measure" class="danger-button" variant="danger">${buttonContent(phTrash, 'Remove measure')}</en-button>
      </div>
      <section class="subsection" aria-labelledby="duplicate-bars-heading">
        <h3 id="duplicate-bars-heading">Duplicate a section</h3>
        <div class="field-grid two-fields">
          <label class="field" for="duplicate-from-measure">From bar<select id="duplicate-from-measure" name="duplicate-from-measure" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Selected bar</option>
            </select>
          </label>
          <label class="field" for="duplicate-through-measure">Through bar<select id="duplicate-through-measure" name="duplicate-through-measure" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Selected bar</option>
            </select>
          </label>
        </div>
        <p class="field-help">Copies the aligned bars across the score, including hidden staves.</p>
        <en-button id="duplicate-measures" variant="secondary">${buttonContent(phCopy, 'Duplicate selected measures')}</en-button>
      </section>
      <section class="subsection" aria-labelledby="measure-rests-heading">
        <h3 id="measure-rests-heading">Complete this voice</h3>
        <p class="field-help">Add explicit rests only after reviewing the current voice’s remaining time.</p>
        <en-button id="fill-rests" variant="secondary">${buttonContent(bravuraRestQuarter, 'Fill remainder with rests')}</en-button>
      </section>
    </section>
  `;
}
