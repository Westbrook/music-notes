import { phArrowUUpLeft, phArrowUUpRight, phCode, phFile, phStackSimple, phWarning } from '../../ui/icons/phosphor.js';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { buttonContent } from '../../ui/button-content.js';
import type { ViewMode } from '../types.js';

/** Document identity, workspace views, and persistent navigation controls. */
export function workspaceHeader(mode: ViewMode = 'write'): TemplateResult {
  return html`
    <a id="skip-to-score" class="skip-link nonprinting" href="#score-editor">Skip to the score</a>
    <header class="app-header nonprinting">
      <div class="header-document"><a class="brand" href=${`${import.meta.env.BASE_URL}index.html`} aria-label="Music Notes notation workbook">Music Notes</a>
        <div class="document-identity">
          <span id="document-title" class="document-name">Untitled composition</span>
          <div class="document-subline">
            <span id="save-status" class="save-status">Opening…</span>
            <span id="workspace-feedback-label" class="workspace-feedback-label" role="status" aria-live="polite" aria-atomic="true"></span>
          </div>
        </div>
        <en-button id="active-part-label" class="part-navigation" variant="secondary" popovertarget="location-panel" aria-describedby="part-navigation-help" title="Choose part and location">${buttonContent(phStackSimple, html`<span data-control-label>Full score</span>`, { layout: "inline" })}</en-button>
        <span id="part-navigation-help" class="visually-hidden">Choose the part or musical location to view.</span>
        <label id="header-part-focus" class="header-part-focus" for="header-part-select" hidden>
          <span class="visually-hidden">Focus instrument</span>
          <select id="header-part-select" name="header-part-select" class="author-select header-part-select" aria-label="Focus instrument or full score">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="score">Full score</option>
          </select>
        </label>
      </div>
      <music-view-switch id="view-switch" class="view-switch" .mode=${mode}></music-view-switch>
      <div class="header-actions">
        <div id="screen-zoom-group" class="page-zoom-group screen-zoom-group" role="group" aria-label="Screen notation zoom" ?hidden=${mode === 'pages'}>
          <en-button id="screen-zoom-out" class="quiet-button page-zoom-step" variant="ghost" title="Smaller notation on screen (visual only)" aria-label="Decrease screen notation size">−</en-button>
          <span id="screen-zoom-value" class="page-zoom-value" title="Visual zoom only (does not change print size)">100%</span>
          <en-button id="screen-zoom-in" class="quiet-button page-zoom-step" variant="ghost" title="Larger notation on screen (visual only)" aria-label="Increase screen notation size">+</en-button>
        </div>
        <div class="history-actions" aria-label="Edit history">
          <en-button id="undo" class="quiet-button" title="Undo (Command or Control + Z)" disabled="" variant="ghost">${buttonContent(phArrowUUpLeft, "Undo")}</en-button>
          <en-button id="redo" class="quiet-button" title="Redo (Command or Control + Shift + Z)" disabled="" variant="ghost">${buttonContent(phArrowUUpRight, "Redo")}</en-button>
          <div id="workspace-review-slot" class="workspace-review-slot">
            <en-button id="workspace-review-trigger" class="quiet-button" variant="ghost" popovertarget="workspace-review" hidden>${buttonContent(phWarning, html`<span data-control-label>Review</span>`)}</en-button>
          </div>
        </div>
        <div class="document-actions">
          <en-button id="source-trigger" class="quiet-button" variant="ghost" popovertarget="source-panel">${buttonContent(phCode, "Source")}</en-button>
          <en-button id="document-menu-trigger" class="document-menu-trigger" variant="secondary" popovertarget="document-menu">${buttonContent(phFile, "Document")}</en-button>
        </div>
      </div>
    </header>
  `;
}
