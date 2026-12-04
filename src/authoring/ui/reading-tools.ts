import { phArrowLeft, phArrowRight, phArrowsOut } from '../../ui/icons/phosphor.js';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { buttonContent } from '../../ui/button-content.js';

/** Native navigation controls for the reading view. */
export function readingTools(): TemplateResult {
  return html`
    <section slot="read" id="read-tools" class="read-tools nonprinting" aria-label="Reading controls" hidden="">
      <div>
        <p class="panel-kicker">Stay with the music</p>
        <p id="read-location" class="field-help" role="status">Reading at authored pitch.</p>
      </div>
      <div class="read-navigation">
        <en-button id="read-previous" variant="secondary">${buttonContent(phArrowLeft, 'Previous')}</en-button>
        <label class="field" for="read-measure">Go to measure<select id="read-measure" name="read-measure" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="">Choose a measure</option>
          </select>
        </label>
        <en-button id="read-go" variant="secondary">${buttonContent(phArrowRight, 'Go')}</en-button>
        <en-button id="read-next" variant="secondary">${buttonContent(phArrowRight, 'Next')}</en-button>
        <en-button id="read-refit" class="quiet-button" variant="ghost">${buttonContent(phArrowsOut, 'Refit this window')}</en-button>
      </div>
    </section>
  `;
}
