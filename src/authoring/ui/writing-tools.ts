import { phArrowLeft, phArrowsOut, phLink, phSlidersHorizontal, phX } from '../../ui/icons/phosphor.js';
import { bravuraBarlineSingle, bravuraDynamicForte } from '../../ui/icons/bravura.js';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { buttonContent } from '../../ui/button-content.js';
import { eventProperties } from './event-properties.js';
import { passageTools } from './passage-tools.js';
import { annotationTools } from './annotation-tools.js';
import { measureTools } from './measure-tools.js';

/** Composes the independent native tool panes without extra layout wrappers. */
export function writingTools(): TemplateResult {
  return html`
    <aside slot="tools" id="workspace-tools" class="workspace-tools nonprinting" data-tools-view="properties" data-tools-presentation="closed" aria-labelledby="workspace-tools-heading" hidden>
      <div class="tools-header">
        <h2 id="workspace-tools-heading" class="visually-hidden">Writing tools</h2>
        <h2 id="properties-heading">Properties</h2>
        <en-button id="other-tools" class="quiet-button" variant="ghost">${buttonContent(phSlidersHorizontal, 'Other tools')}</en-button>
        <en-button id="back-to-properties" class="quiet-button" variant="ghost" hidden>${buttonContent(phArrowLeft, 'Back to properties')}</en-button>
        <en-button id="tools-hide" class="quiet-button" variant="ghost" aria-label="Hide writing tools">${buttonContent(phX, 'Hide')}</en-button>
      </div>
      <div id="tools-tablist" class="tools-tablist" role="tablist" aria-label="Other writing tools" hidden>
        <button id="tool-tab-rhythm" type="button" role="tab" aria-controls="passage-inspector" aria-selected="true" tabindex="0">${buttonContent(phLink, 'Relationships')}</button>
        <button id="tool-tab-markings" type="button" role="tab" aria-controls="annotation-inspector" aria-selected="false" tabindex="-1">${buttonContent(bravuraDynamicForte, 'Instructions')}</button>
        <button id="tool-tab-measure" type="button" role="tab" aria-controls="measure-inspector" aria-selected="false" tabindex="-1">${buttonContent(bravuraBarlineSingle, 'Measure')}</button>
      </div>
      ${eventProperties()}
      ${passageTools()}
      ${annotationTools()}
      ${measureTools()}
      <div class="tools-footer">
        <en-button id="tools-expand" class="quiet-button" aria-pressed="false" variant="ghost">${buttonContent(phArrowsOut, html`<span data-tools-expand-label>Expand task</span>`)}</en-button>
      </div>
    </aside>
  `;
}
