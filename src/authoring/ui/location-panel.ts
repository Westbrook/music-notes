import { phArrowRight, phArrowUUpLeft, phEye, phListChecks, phPencilSimple, phPlus, phX } from '../../ui/icons/phosphor.js';
import { bravuraNoteheadBlack } from '../../ui/icons/bravura.js';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { buttonContent } from '../../ui/button-content.js';

/** Native location selectors and actions at the current musical destination. */
export function locationPanel(): TemplateResult {
  return html`
    <section id="location-panel" class="surface-popover location-panel nonprinting" popover="auto" aria-labelledby="location-heading">
      <div class="popover-heading">
        <h2 id="location-heading">Location & actions</h2>
        <en-button id="close-location" class="quiet-button" variant="ghost" popovertarget="location-panel" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
      </div>
      <div class="popover-body">
        <p id="location-context" class="target-context">Actions use the selected staff, bar, and voice.</p>
        <p class="field-help" id="entry-mode-reason" hidden>Your previous writing location was removed or changed. Choose Start writing here to use the location shown, or choose another staff, measure, or voice below.</p>
        <span id="entry-destination" class="entry-destination target-context" hidden></span>
        <span id="remaining-time" class="remaining-time" role="status"></span>
        <div class="local-action-grid">
          <en-button id="next-measure"  variant="secondary">${buttonContent(phArrowRight, 'Next measure')}</en-button>
          <en-button id="add-measure" class="quiet-button" variant="ghost">${buttonContent(phPlus, html`<span id="add-measure-label" data-control-label>Add measure</span>`)}</en-button>
          <en-button id="add-chord-symbol" class="primary-button" variant="primary">${buttonContent(bravuraNoteheadBlack, 'Add chord symbol')}</en-button>
          <en-button id="start-entry-here"  variant="secondary">${buttonContent(phPencilSimple, 'Start writing here')}</en-button>
          <en-button id="resume-entry" class="quiet-button" variant="ghost" hidden>${buttonContent(phPencilSimple, html`<span id="resume-entry-label" data-control-label>Resume writing</span>`)}</en-button>
          <en-button id="selection-review" class="quiet-button" variant="ghost" popovertarget="workspace-review" hidden>${buttonContent(phEye, 'Review')}</en-button>
          <en-button id="continue-piece" hidden variant="secondary">${buttonContent(phArrowRight, 'Continue this piece…')}</en-button>
          <en-button id="return-to-selection" class="quiet-button" hidden variant="ghost">${buttonContent(phArrowUUpLeft, 'Return to selection')}</en-button>
          <en-button id="selection-review-history" class="quiet-button" variant="ghost" popovertarget="workspace-review" hidden>${buttonContent(phListChecks, 'Review last editing problem')}</en-button>
        </div>
        <label class="field part-picker" for="part-select">Viewing
          <select id="part-select" name="part-select" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="score">Full score</option>
          </select>
          <span class="field-help">Pitched parts keep their authored pitches; 3 roads parts keep their directions.</span>
        </label>
        <div id="selection-toolbar" class="selection-toolbar">
          <div class="cursor-controls">
            <label class="field" for="staff-select">Staff<select id="staff-select" name="staff-select" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="">Choose a staff</option>
              </select>
            </label>
            <label class="field" for="measure-select">Measure<select id="measure-select" name="measure-select" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="">Choose a measure</option>
              </select>
            </label>
            <label class="field" for="event-voice">Voice<select id="event-voice" name="event-voice" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="0">Voice 1</option>
              </select>
            </label>
          </div>
        </div>
        <p class="field-help">Add measure inserts an aligned bar across all staves, including hidden parts.</p>
      </div>
    </section>
  `;
}
