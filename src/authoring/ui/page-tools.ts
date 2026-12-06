import { phArrowCounterClockwise, phArrowUUpLeft, phCheck, phCheckCircle, phEraser, phMagnifyingGlass, phPrinter, phX } from '../../ui/icons/phosphor.js';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { buttonContent } from '../../ui/button-content.js';

/** Paper, page layout, and publication review controls. */
export function pageTools(): TemplateResult {
  return html`
    <section id="pages-tools" class="pages-tools nonprinting" aria-label="Paper and publishing" hidden="">
      <div class="page-controls">
        <en-button id="print-score" class="primary-button" variant="primary">${buttonContent(phPrinter, 'Print / Save as PDF')}</en-button>
        <div class="page-zoom-group" role="group" aria-label="Printed notation zoom">
          <en-button id="page-zoom-out" class="quiet-button page-zoom-step" variant="ghost" title="Smaller notation on paper" aria-label="Decrease printed notation size">−</en-button>
          <span id="page-zoom-value" class="page-zoom-value" aria-live="polite">100%</span>
          <en-button id="page-zoom-in" class="quiet-button page-zoom-step" variant="ghost" title="Larger notation on paper" aria-label="Increase printed notation size">+</en-button>
        </div>
      </div>
      <div class="tool-disclosures page-disclosures">
        <en-button id="paper-inspector-trigger" class="page-panel-trigger" variant="secondary" popovertarget="paper-inspector">Paper &amp; spacing</en-button>
        <en-button id="break-inspector-trigger" class="page-panel-trigger" variant="secondary" popovertarget="break-inspector">Lines &amp; page boundaries</en-button>
        <en-button id="turn-inspector-trigger" class="page-panel-trigger" variant="secondary" popovertarget="turn-inspector">Review a page turn</en-button>
      </div>
      <section class="preflight-panel" aria-label="Publication checks">
        <div id="page-preflight" role="status"></div>
        <en-button id="print-options-trigger" class="quiet-button print-options-trigger" variant="ghost" popovertarget="print-options-panel">Print options</en-button>
      </section>

      <section id="paper-inspector" class="surface-popover page-settings-popover nonprinting" popover="auto" aria-labelledby="paper-inspector-heading">
        <div class="popover-heading">
          <h2 id="paper-inspector-heading">Paper &amp; spacing</h2>
          <en-button id="close-paper-inspector" class="quiet-button" variant="ghost" popovertarget="paper-inspector" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
        </div>
        <div class="popover-body inspector-content">
          <div class="draft-notice">
            <p id="page-draft-status" class="draft-status" role="status" aria-live="polite"></p>
            <div class="draft-actions">
              <en-button id="discard-page-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowCounterClockwise, html`<span id="discard-page-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
              <en-button id="return-page-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowUUpLeft, html`<span id="return-page-draft-label" data-control-label>Return to target</span>`)}</en-button>
              <en-button id="review-page-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phMagnifyingGlass, 'Review current changes')}</en-button>
            </div>
          </div>
          <div class="field-grid">
            <label class="field" for="page-paper">Paper<select id="page-paper" name="page-paper" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="letter">US Letter</option>
                <option value="a4">A4</option>
              </select>
            </label>
            <label class="field" for="page-orientation">Orientation<select id="page-orientation" name="page-orientation" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>
            <label class="field" for="page-margin">Margins (mm)<input id="page-margin" name="page-margin" type="number" value="15" min="5" max="50" step="1">
            </label>
            <label class="field page-scale-field" for="page-scale">
              <span class="field-label-row">Notation zoom <span id="page-scale-percent" class="scale-percent">100%</span></span>
              <div class="page-scale-inputs">
                <input id="page-scale-range" type="range" value="1" min="0.5" max="2" step="0.05" aria-label="Printed notation zoom slider">
                <input id="page-scale" name="page-scale" type="number" value="1" min="0.5" max="2" step="0.05">
              </div>
              <div class="page-scale-presets" role="group" aria-label="Notation zoom presets">
                <en-button type="button" class="quiet-button" variant="ghost" data-page-scale-preset="0.75">75%</en-button>
                <en-button type="button" class="quiet-button" variant="ghost" data-page-scale-preset="1">100%</en-button>
                <en-button type="button" class="quiet-button" variant="ghost" data-page-scale-preset="1.25">125%</en-button>
                <en-button type="button" class="quiet-button" variant="ghost" data-page-scale-preset="1.5">150%</en-button>
              </div>
            </label>
            <label class="field" for="page-max-measures">Max. measures per line<input id="page-max-measures" name="page-max-measures" type="number" min="1" max="32" step="1" placeholder="Automatic">
            </label>
            <label class="field" for="page-measure-numbers">Measure numbers<select id="page-measure-numbers" name="page-measure-numbers" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="system">Start of system</option>
                <option value="all">Every measure</option>
                <option value="none">None</option>
              </select>
            </label>
          </div>
          <label class="check-field" for="page-justify-last">
            <input id="page-justify-last" name="page-justify-last" type="checkbox"> Stretch the final system to the available width</label>
          <en-button id="apply-pages" class="primary-button" variant="primary">${buttonContent(phCheck, 'Apply page settings')}</en-button>
        </div>
      </section>

      <section id="break-inspector" class="surface-popover page-settings-popover nonprinting" popover="auto" aria-labelledby="break-inspector-heading">
        <div class="popover-heading">
          <h2 id="break-inspector-heading">Lines &amp; page boundaries</h2>
          <en-button id="close-break-inspector" class="quiet-button" variant="ghost" popovertarget="break-inspector" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
        </div>
        <div class="popover-body inspector-content">
          <div class="draft-notice">
            <p id="boundary-draft-status" class="draft-status" role="status" aria-live="polite"></p>
            <div class="draft-actions">
              <en-button id="discard-boundary-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowCounterClockwise, html`<span id="discard-boundary-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
              <en-button id="return-boundary-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phArrowUUpLeft, html`<span id="return-boundary-draft-label" data-control-label>Return to target</span>`)}</en-button>
              <en-button id="review-boundary-draft" class="quiet-button" hidden="" variant="ghost">${buttonContent(phMagnifyingGlass, 'Review current changes')}</en-button>
            </div>
          </div>
          <label class="field" for="page-measure-select">Measure boundary<select id="page-measure-select" name="page-measure-select" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Choose a measure</option>
            </select>
          </label>
          <p id="page-selection-context" class="page-selection-context field-help" role="status">Choose the measure where this line or page should begin.</p>
          <div class="field-grid two-fields">
            <label class="field" for="layout-break">Start this measure<select id="layout-break" name="layout-break" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="auto">Automatically</option>
                <option value="line">On a new line</option>
                <option value="page">On a new page</option>
              </select>
            </label>
            <label class="check-field align-end" for="layout-keep">
              <input id="layout-keep" name="layout-keep" type="checkbox"> Prefer to keep with the next measure</label>
          </div>
          <p class="field-help">A keep preference can yield to fit or an explicit break. A page break does not certify a safe turn.</p>
          <en-button id="apply-break" class="primary-button" variant="primary">${buttonContent(phCheck, 'Apply boundary choices')}</en-button>
        </div>
      </section>

      <section id="turn-inspector" class="surface-popover page-settings-popover nonprinting" popover="auto" aria-labelledby="turn-inspector-heading">
        <div class="popover-heading">
          <h2 id="turn-inspector-heading">Review a page turn</h2>
          <en-button id="close-turn-inspector" class="quiet-button" variant="ghost" popovertarget="turn-inspector" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
        </div>
        <div class="popover-body inspector-content">
          <label class="field" for="turn-boundary">Page boundary<select id="turn-boundary" name="turn-boundary" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Choose a page boundary</option>
            </select>
          </label>
          <div id="turn-preview" class="turn-preview"></div>
          <p class="field-help">Check both sides of the turn for the whole part. Open improvisation and one resting voice do not establish time to turn.</p>
          <div class="button-row">
            <en-button id="mark-turn-reviewed" variant="secondary">${buttonContent(phCheckCircle, 'Mark reviewed')}</en-button>
            <en-button id="clear-turn-review" class="quiet-button" variant="ghost">${buttonContent(phEraser, 'Clear review')}</en-button>
          </div>
        </div>
      </section>

      <section id="print-options-panel" class="surface-popover nonprinting" popover="auto" aria-labelledby="print-options-heading">
        <div class="popover-heading">
          <h2 id="print-options-heading">Print options</h2>
          <en-button id="close-print-options" class="quiet-button" variant="ghost" popovertarget="print-options-panel" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
        </div>
        <div class="popover-body">
          <label class="check-field" for="ack-layout-warnings">
            <input id="ack-layout-warnings" name="ack-layout-warnings" type="checkbox"> I have inspected the reported layout warnings on these pages.</label>
          <label class="check-field" for="print-draft">
            <input id="print-draft" name="print-draft" type="checkbox"> Print a clearly marked draft if musical work remains</label>
          <p class="field-help">A print request opens the browser dialog; it does not confirm that a PDF was saved. Match the preview’s paper settings and turn off browser headers and footers.</p>
        </div>
      </section>
    </section>
  `;
}
