const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/view-router-BPTXKc0C.js","assets/button-content-8g0n30W-.js","assets/ui-runtime-CKSTW9tP.js","assets/button-content-CB62cQHJ.css"])))=>i.map(i=>d[i]);
import{i as m,a as g,b as o,A as Ce,c as N,D as qe}from"./ui-runtime-CKSTW9tP.js";import{_ as Oe,b as e,p as se,a as He,f as me,S as We}from"./button-content-8g0n30W-.js";import{p as Be,a as Ae,b as Te,c as je,d as Qe,e as p,f as Ke,g as Ge,h as Ve,i as r,j as le,k as u,l as _e,m as h,n as f,o as c,q as Re,r as Pe,s as fe,t as Ye,u as Ze,v as Je,w as Ne,x as d,y as D,z as Xe,A as et,B as y,C as tt,D as t,E as $,F as k,G as x,H as S,I as C,J as q,K as A,L as T,M as w,N as R,O as j,P as at,Q as De,R as b,S as P,T as F,U as ge,V as ot,W as nt,X as it,Y as Ee,Z as re,_ as Me,$ as U,a0 as st,a1 as ce,a2 as lt,a3 as rt,a4 as ct,a5 as dt,a6 as ut,a7 as ze,a8 as z,a9 as I,aa as pt,ab as ht,ac as bt,ad as ye,ae as vt,af as mt,ag as ft,ah as gt,ai as yt,aj as J,ak as X,al as Ie,am as Z,an as Q,ao as K,ap as E,aq as G,ar as M,as as V,at as _,au as Y,av as wt,aw as $t,ax as kt,ay as xt,az as St,aA as Ct}from"./offline-status-CCU3eCVM.js";const H=class H extends m{constructor(){super(...arguments),this.mode="write",this.toolsPresentation="closed"}render(){return o`<slot name="score"></slot><slot name="tools"></slot><slot name="palette"></slot><slot name="listen"></slot><slot name="read"></slot>`}mount(){this.performUpdate()}};H.properties={mode:{reflect:!0},toolsPresentation:{attribute:"tools-presentation",reflect:!0}},H.styles=g`
    :host {
      box-sizing: border-box;
      display: grid;
      position: relative;
      container: author-workbench / inline-size;
      flex: 1;
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr) auto;
      grid-template-areas: "score" "dock";
      gap: 0;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
      --tools-pane-width: 320px;
      --writing-frame-gap: 16px;
    }
    :host([hidden]), :host([mode="pages"]) { display: none !important; }
    slot { display: contents; }
    ::slotted([slot="score"]) {
      grid-area: score;
      display: grid;
      grid-template-rows: minmax(0, 1fr);
      justify-self: start;
      align-self: stretch;
      width: var(--writing-frame-width, min(960px, 100%));
      max-width: none;
      min-width: 0;
      min-height: 0;
      padding: 0;
      overflow: hidden;
      border: 1px solid var(--author-divider, #c8cfd6);
      border-radius: 4px 4px 0 0;
      background: var(--author-paper, #fff);
      color: var(--author-ink, #20252b);
      box-shadow: none;
    }
    ::slotted([slot="score"]:focus-visible) { outline-offset: -3px; }
    ::slotted([slot="tools"]) { grid-area: score; justify-self: start; z-index: 1; }
    ::slotted([slot="palette"]), ::slotted([slot="listen"]), ::slotted([slot="read"]) { grid-area: dock; }
    /* Keep the score mounted and visible beneath the hovering narrow-screen panel. */
    :host([tools-presentation="sheet"]) ::slotted([slot="score"]) { pointer-events: none; }
    :host([tools-presentation="side"]) ::slotted([slot="tools"]) {
      width: var(--tools-pane-width);
      margin-inline-start: calc(var(--writing-frame-width) + var(--writing-frame-gap));
    }
    :host([tools-presentation="sheet"]) ::slotted([slot="tools"]) {
      justify-self: end;
      width: min(420px, calc(100% - 20px));
      margin-inline-start: 0;
      margin-inline-end: calc(10px + var(--music-ui-safe-right, 0px));
    }
    :host([tools-presentation="closed"]) ::slotted([slot="tools"]) { display: none !important; }
    :host([mode="listen"]) ::slotted([slot="score"]) { width: min(960px, 100%); }
    :host(:not([mode="write"])) ::slotted([slot="tools"]),
    :host(:not([mode="write"])) ::slotted([slot="palette"]) { display: none !important; }
    :host(:not([mode="listen"])) ::slotted([slot="listen"]) { display: none !important; }
    :host(:not([mode="read"])) ::slotted([slot="read"]) { display: none !important; }
    @media (forced-colors: active) {
      ::slotted([slot="score"]) { border-color: CanvasText; }
    }
    @media print { :host { display: none !important; } }
  `;let ee=H;customElements.get("music-workspace-frame")||customElements.define("music-workspace-frame",ee);const ue=class ue extends m{render(){return o`<slot name="header" part="header"></slot><slot name="body" part="body"></slot><slot name="footer" part="footer"></slot>`}mount(){this.performUpdate()}};ue.styles=g`
    :host {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-width: 0;
      min-height: 0;
      max-height: inherit;
      box-sizing: border-box;
    }
    :host([hidden]) { display: none !important; }
    slot { display: contents; }
    ::slotted([slot="header"]), ::slotted([slot="footer"]) { flex: none; }
    ::slotted([slot="body"]) { flex: 1; min-width: 0; min-height: 0; overflow: auto; }
    ::slotted([slot="footer"]) { padding: 0 14px 12px; }
    @media (max-width: 760px) { ::slotted([slot="footer"]) { padding: 0 11px 12px; } }
    @media (max-height: 480px) { ::slotted([slot="footer"]) { padding-bottom: 7px; } }
  `;let te=ue;customElements.get("music-panel-frame")||customElements.define("music-panel-frame",te);const W=class W extends m{constructor(){super(...arguments),this.mode="write",this.requestWrite=()=>this.requestMode("write"),this.requestRead=()=>this.requestMode("read"),this.requestListen=()=>this.requestMode("listen"),this.requestPages=()=>this.requestMode("pages"),this.preloadListen=()=>{Oe(async()=>{const{preloadViewAssets:a}=await import("./view-router-BPTXKc0C.js").then(n=>n.f);return{preloadViewAssets:a}},__vite__mapDeps([0,1,2,3])).then(({preloadViewAssets:a})=>a("listen"))}}requestMode(a){this.dispatchEvent(new CustomEvent("view-request",{detail:{mode:a},bubbles:!0,composed:!0}))}render(){return o`
      <nav part="group" aria-label="Workspace view">
        <en-button part="button" id="view-write" variant="ghost" aria-pressed=${this.mode==="write"} @click=${this.requestWrite}>${e(Be,"Write")}</en-button>
        <en-button part="button" id="view-read" variant="ghost" aria-pressed=${this.mode==="read"} @click=${this.requestRead}>${e(Ae,"Read")}</en-button>
        <en-button part="button" id="view-listen" variant="ghost" aria-pressed=${this.mode==="listen"} @pointerenter=${this.preloadListen} @focus=${this.preloadListen} @click=${this.requestListen}>${e(Te,"Listen")}</en-button>
        <en-button part="button" id="view-pages" variant="ghost" aria-pressed=${this.mode==="pages"} @click=${this.requestPages}>${e(je,"Pages")}</en-button>
      </nav>
    `}mount(){this.performUpdate();for(const a of this.renderRoot.querySelectorAll("en-button"))a.performUpdate?.()}};W.properties={mode:{attribute:!1}},W.styles=g`
    :host {
      display: inline-flex;
      min-width: 0;
      max-width: 100%;
      font: inherit;
    }
    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }
    nav {
      display: inline-flex;
      align-items: center;
      gap: var(--music-ui-group-gap);
      padding: var(--music-ui-group-padding);
      border-radius: var(--music-ui-group-radius);
      background: var(--music-ui-color-paper);
      box-shadow: inset 0 0 0 var(--music-ui-border-width) var(--music-ui-color-divider);
    }
    en-button {
      flex: none;
      max-width: 100%;
    }
    en-button::part(control) {
      min-width: var(--music-ui-control-size);
      min-height: var(--music-ui-control-size);
      padding: var(--music-ui-control-padding-block) var(--music-ui-control-padding-inline);
      border: var(--music-ui-border-width) solid transparent;
      border-radius: var(--music-ui-control-radius);
      background: transparent;
      color: var(--music-ui-color-ink);
      font-size: var(--music-ui-label-size);
      font-weight: var(--music-ui-control-weight);
      line-height: var(--music-ui-label-line-height);
    }
    en-button:hover::part(control) {
      border-color: var(--music-ui-color-border);
      background: var(--music-ui-color-active);
    }
    en-button[aria-pressed='true']::part(control) {
      border-color: var(--music-ui-color-ink);
      background: var(--music-ui-color-active);
      color: var(--music-ui-color-ink);
    }
    en-button::part(control):focus-visible {
      outline: var(--music-ui-focus-width) solid var(--music-ui-color-focus);
      outline-offset: calc(-1 * var(--music-ui-focus-width));
    }
    @media (forced-colors: active) {
      nav {
        background: Canvas;
        box-shadow: none;
        outline: var(--music-ui-border-width) solid GrayText;
        outline-offset: calc(-1 * var(--music-ui-border-width));
      }
      en-button::part(control) { color: ButtonText; }
      en-button:hover::part(control) { border-color: ButtonText; }
      en-button[aria-pressed='true']::part(control) {
        border-color: Highlight;
        background: Canvas;
        color: ButtonText;
        outline: 2px solid Highlight;
        outline-offset: calc(-1 * var(--music-ui-focus-width));
      }
      en-button::part(control):focus-visible { outline: var(--music-ui-focus-width) dashed Highlight; }
    }
    @media print { :host { display: none !important; } }
  `;let ae=W;customElements.get("music-view-switch")||customElements.define("music-view-switch",ae);function qt(i="write"){return o`
    <a id="skip-to-score" class="skip-link nonprinting" href="#score-editor">Skip to the score</a>
    <header class="app-header nonprinting">
      <div class="header-document"><a class="brand" href=${"/music-notes/index.html"} aria-label="Music Notes notation workbook">Music Notes</a>
        <div class="document-identity">
          <span id="document-title" class="document-name">Untitled composition</span>
          <div class="document-subline">
            <span id="save-status" class="save-status">Opening…</span>
            <span id="workspace-feedback-label" class="workspace-feedback-label" role="status" aria-live="polite" aria-atomic="true"></span>
          </div>
        </div>
        <en-button id="active-part-label" class="part-navigation" variant="secondary" popovertarget="location-panel" aria-describedby="part-navigation-help" title="Choose part and location">${e(Qe,o`<span data-control-label>Full score</span>`,{layout:"inline"})}</en-button>
        <span id="part-navigation-help" class="visually-hidden">Choose the part or musical location to view.</span>
        <label id="header-part-focus" class="header-part-focus" for="header-part-select" hidden>
          <span class="visually-hidden">Focus instrument</span>
          <select id="header-part-select" name="header-part-select" class="author-select header-part-select" aria-label="Focus instrument or full score">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="score">Full score</option>
          </select>
        </label>
      </div>
      <music-view-switch id="view-switch" class="view-switch" .mode=${i}></music-view-switch>
      <div class="header-actions">
        <div id="screen-zoom-group" class="page-zoom-group screen-zoom-group" role="group" aria-label="Screen notation zoom" ?hidden=${i==="pages"}>
          <en-button id="screen-zoom-out" class="quiet-button page-zoom-step" variant="ghost" title="Smaller notation on screen (visual only)" aria-label="Decrease screen notation size">−</en-button>
          <span id="screen-zoom-value" class="page-zoom-value" title="Visual zoom only (does not change print size)">100%</span>
          <en-button id="screen-zoom-in" class="quiet-button page-zoom-step" variant="ghost" title="Larger notation on screen (visual only)" aria-label="Increase screen notation size">+</en-button>
        </div>
        <div class="history-actions" aria-label="Edit history">
          <en-button id="undo" class="quiet-button" title="Undo (Command or Control + Z)" disabled="" variant="ghost">${e(p,"Undo")}</en-button>
          <en-button id="redo" class="quiet-button" title="Redo (Command or Control + Shift + Z)" disabled="" variant="ghost">${e(Ke,"Redo")}</en-button>
          <div id="workspace-review-slot" class="workspace-review-slot">
            <en-button id="workspace-review-trigger" class="quiet-button" variant="ghost" popovertarget="workspace-review" hidden>${e(Ge,o`<span data-control-label>Review</span>`)}</en-button>
          </div>
        </div>
        <div class="document-actions">
          <en-button id="source-trigger" class="quiet-button" variant="ghost" popovertarget="source-panel">${e(se,"Source")}</en-button>
          <en-button id="document-menu-trigger" class="document-menu-trigger" variant="secondary" popovertarget="document-menu">${e(Ve,"Document")}</en-button>
        </div>
      </div>
    </header>
  `}function At(){return o`
    <section slot="listen" id="listen-tools" class="listen-tools nonprinting" aria-label="Listening controls" hidden>
      <div class="listen-transport">
        <en-button id="listen-play" disabled variant="secondary">Play</en-button>
        <en-button id="listen-stop" disabled variant="secondary">Stop</en-button>
        <output id="listen-time" aria-label="Playback position" aria-live="off">0:00 / 0:00</output>
        <label class="field" for="listen-tempo"><span>Starting tempo<br>♩ / min</span>
          <input id="listen-tempo" type="number" min="20" max="300" step="1" value="80" inputmode="numeric" aria-describedby="listen-tempo-help">
        </label>
        <en-button id="listen-score-tempo" class="quiet-button" variant="ghost">Use score tempo</en-button>
        <en-button id="listen-metronome" class="quiet-button" variant="ghost" aria-pressed="false" title="Toggle metronome click during playback">Metronome</en-button>
        <en-button id="listen-parts-trigger" class="quiet-button" variant="ghost" popovertarget="listen-parts-panel" hidden title="Choose which parts sound during playback">Parts</en-button>
        <en-button id="listen-download" disabled variant="secondary">Download WAV</en-button>
      </div>
      <music-road-listen-controls id="listen-road-controls" hidden></music-road-listen-controls>
      <div class="listen-feedback">
        <p id="listen-status" class="field-help" role="status">Preparing Listen…</p>
        <p id="listen-notices" class="field-help"></p>
        <en-button id="listen-details-trigger" class="quiet-button listen-details-trigger" variant="ghost" popovertarget="listen-details-panel">Playback details</en-button>
      </div>
      <section id="listen-parts-panel" class="surface-popover listen-parts-panel nonprinting" popover="auto" aria-labelledby="listen-parts-heading">
        <div class="popover-heading">
          <h2 id="listen-parts-heading">Parts in playback</h2>
          <en-button id="close-listen-parts" class="quiet-button" variant="ghost" popovertarget="listen-parts-panel" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
        </div>
        <div class="popover-body">
          <p class="field-help">Uncheck any part to mute it and play along. Muted parts still highlight on the score.</p>
          <div id="listen-parts-list" class="listen-parts-list" role="group" aria-label="Sounding parts"></div>
          <div class="button-row">
            <en-button id="listen-parts-include-all" class="quiet-button" variant="ghost" disabled>Include all parts</en-button>
          </div>
        </div>
      </section>
      <section id="listen-details-panel" class="surface-popover listen-details-panel nonprinting" popover="auto" aria-labelledby="listen-details-heading">
        <div class="popover-heading">
          <h2 id="listen-details-heading">Playback details</h2>
          <en-button id="close-listen-details" class="quiet-button" variant="ghost" popovertarget="listen-details-panel" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
        </div>
        <div class="popover-body">
          <p id="listen-tempo-help">Tempo changes keep their proportions. Without a written tempo, playback starts at 80 BPM. Tempo controls affect playback only.</p>
          <p>Plays the current score or selected part using per-instrument Web Audio synthesis. Turn on Metronome or mute individual parts in Parts to practice along. WAV downloads contain the same audio. Built-in playback stays in this browser; selecting a local endpoint sends Three Roads score context to the configured URL only when you click Prepare.</p>
        </div>
      </section>
    </section>
  `}function Tt(){return o`
    <section slot="read" id="read-tools" class="read-tools nonprinting" aria-label="Reading controls" hidden="">
      <div>
        <p class="panel-kicker">Stay with the music</p>
        <p id="read-location" class="field-help" role="status">Reading at authored pitch.</p>
      </div>
      <div class="read-navigation">
        <en-button id="read-previous" variant="secondary">${e(le,"Previous")}</en-button>
        <label class="field" for="read-measure">Go to measure<select id="read-measure" name="read-measure" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="">Choose a measure</option>
          </select>
        </label>
        <en-button id="read-go" variant="secondary">${e(u,"Go")}</en-button>
        <en-button id="read-next" variant="secondary">${e(u,"Next")}</en-button>
        <en-button id="read-refit" class="quiet-button" variant="ghost">${e(_e,"Refit this window")}</en-button>
      </div>
    </section>
  `}function Rt(){return o`
    <section id="pages-tools" class="pages-tools nonprinting" aria-label="Paper and publishing" hidden="">
      <div class="page-controls">
        <en-button id="print-score" class="primary-button" variant="primary">${e(He,"Print / Save as PDF")}</en-button>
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
          <en-button id="close-paper-inspector" class="quiet-button" variant="ghost" popovertarget="paper-inspector" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
        </div>
        <div class="popover-body inspector-content">
          <div class="draft-notice">
            <p id="page-draft-status" class="draft-status" role="status" aria-live="polite"></p>
            <div class="draft-actions">
              <en-button id="discard-page-draft" class="quiet-button" hidden="" variant="ghost">${e(h,o`<span id="discard-page-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
              <en-button id="return-page-draft" class="quiet-button" hidden="" variant="ghost">${e(p,o`<span id="return-page-draft-label" data-control-label>Return to target</span>`)}</en-button>
              <en-button id="review-page-draft" class="quiet-button" hidden="" variant="ghost">${e(f,"Review current changes")}</en-button>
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
          <en-button id="apply-pages" class="primary-button" variant="primary">${e(c,"Apply page settings")}</en-button>
        </div>
      </section>

      <section id="break-inspector" class="surface-popover page-settings-popover nonprinting" popover="auto" aria-labelledby="break-inspector-heading">
        <div class="popover-heading">
          <h2 id="break-inspector-heading">Lines &amp; page boundaries</h2>
          <en-button id="close-break-inspector" class="quiet-button" variant="ghost" popovertarget="break-inspector" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
        </div>
        <div class="popover-body inspector-content">
          <div class="draft-notice">
            <p id="boundary-draft-status" class="draft-status" role="status" aria-live="polite"></p>
            <div class="draft-actions">
              <en-button id="discard-boundary-draft" class="quiet-button" hidden="" variant="ghost">${e(h,o`<span id="discard-boundary-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
              <en-button id="return-boundary-draft" class="quiet-button" hidden="" variant="ghost">${e(p,o`<span id="return-boundary-draft-label" data-control-label>Return to target</span>`)}</en-button>
              <en-button id="review-boundary-draft" class="quiet-button" hidden="" variant="ghost">${e(f,"Review current changes")}</en-button>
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
          <en-button id="apply-break" class="primary-button" variant="primary">${e(c,"Apply boundary choices")}</en-button>
        </div>
      </section>

      <section id="turn-inspector" class="surface-popover page-settings-popover nonprinting" popover="auto" aria-labelledby="turn-inspector-heading">
        <div class="popover-heading">
          <h2 id="turn-inspector-heading">Review a page turn</h2>
          <en-button id="close-turn-inspector" class="quiet-button" variant="ghost" popovertarget="turn-inspector" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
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
            <en-button id="mark-turn-reviewed" variant="secondary">${e(Re,"Mark reviewed")}</en-button>
            <en-button id="clear-turn-review" class="quiet-button" variant="ghost">${e(Pe,"Clear review")}</en-button>
          </div>
        </div>
      </section>

      <section id="print-options-panel" class="surface-popover nonprinting" popover="auto" aria-labelledby="print-options-heading">
        <div class="popover-heading">
          <h2 id="print-options-heading">Print options</h2>
          <en-button id="close-print-options" class="quiet-button" variant="ghost" popovertarget="print-options-panel" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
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
  `}const we="Staff, measure, voice, and event navigation";function Fe(i){const a=new Set(i.selectedIds);return o`
    ${N(i.measure.voices,n=>n.id,(n,s)=>o`
      <div class="event-voice-group">
        <p class="field-help">Voice ${s+1}</p>
        ${N(n.events,l=>l.id,l=>o`
          <en-button variant="secondary" data-source-id=${l.id}
            aria-pressed=${String(a.has(l.id))}
            class=${s===i.voiceIndex?"active-voice":""}>${e(Ye(l),`${fe(l)} · at ${me(l.onset)}`,{layout:"inline"})}</en-button>
          ${N(l.markings??[],v=>v.id,v=>o`
            <en-button variant="secondary" class="event-marking-link" data-source-id=${v.id}
              aria-current=${i.activeMarkingId===v.id?"true":Ce}>${e(Je(v),`${Ze(v)} · attached to ${fe(l)}`,{layout:"inline"})}</en-button>
          `)}
        `)}
      </div>
    `)}
    ${N(i.measure.annotations,n=>n.id,n=>o`
      <en-button variant="secondary" data-source-id=${n.id}>${e(n.kind==="dynamics"?Ne:n.kind==="tempo"?d:D,`${n.kind}: ${n.text||n.bpm} · at ${me(n.onset)}`,{layout:"inline"})}</en-button>
    `)}
  `}function de(i){if(!i.isConnected)return null;const a=i.getRootNode();return"host"in a&&de(a.host)!==a.host?null:a.activeElement??null}function Ue(i){const a=de(i);return a&&i.contains(a)&&a.dataset.sourceId?{element:a,sourceId:a.dataset.sourceId}:void 0}function Le(i,a,n){if(!a||!i.isConnected)return;if(i.contains(a.element)){de(i)!==a.element&&a.element.focus({preventScroll:!0});return}([...i.querySelectorAll("en-button[data-source-id], button[data-source-id]")].find(l=>l.dataset.sourceId===a.sourceId)??i.querySelector("en-button, button")??n)?.focus({preventScroll:!0})}const B=class B extends m{constructor(){super(...arguments),this.navigationLabel=we,this.navigate=a=>{const s=a.composedPath().find(l=>l instanceof Element&&(l.localName==="en-button"||l.localName==="button")&&this.renderRoot.contains(l))?.dataset.sourceId;s&&this.dispatchEvent(new CustomEvent("navigate-request",{bubbles:!0,composed:!0,detail:{sourceId:s,shiftKey:a.shiftKey===!0,metaKey:a.metaKey===!0,ctrlKey:a.ctrlKey===!0,altKey:a.altKey===!0}}))}}renderState(a,n){this.fallbackFocus=n,this.state=a,this.requestUpdate(),this.performUpdate()}willUpdate(){this.focused=Ue(this.renderRoot)}updated(){for(const a of this.renderRoot.querySelectorAll("en-button"))a.performUpdate?.();Le(this.renderRoot,this.focused,this.fallbackFocus??this.renderRoot.querySelector("nav")??void 0),this.focused=void 0}render(){return o`<nav role="navigation" aria-label=${this.navigationLabel||we}
      tabindex="-1" @click=${this.navigate}>${this.state?Fe(this.state):Ce}</nav>`}};B.properties={state:{attribute:!1},navigationLabel:{attribute:"aria-label"}},B.styles=g`
    :host {
      display: block;
      min-width: 0;
      max-height: 360px;
      margin: 14px 0 0;
      overflow: auto;
      color: var(--music-ui-color-ink);
      font: inherit;
    }
    :host([hidden]) { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }
    .field-help {
      margin: 0;
      color: var(--music-ui-color-muted);
      font-size: 0.75rem;
      font-weight: 400;
      line-height: 1.5;
    }
    en-button {
      max-width: calc(100% - 6px);
      margin: 3px;
    }
    en-button::part(control) {
      min-width: var(--music-ui-control-size);
      min-height: var(--music-ui-control-size);
      padding: 8px 13px;
      border: var(--music-ui-border-width) solid var(--music-ui-color-border);
      border-radius: var(--music-ui-control-radius);
      background: var(--music-ui-color-surface);
      color: var(--music-ui-color-ink);
      font-size: 0.78rem;
      font-weight: var(--music-ui-control-weight);
      line-height: 1.35;
      text-align: start;
      overflow-wrap: anywhere;
    }
    en-button:hover::part(control) {
      border-color: var(--music-ui-color-border);
      background: var(--music-ui-color-active);
    }
    en-button::part(control):focus-visible, nav:focus-visible {
      outline: var(--music-ui-focus-width) solid var(--music-ui-color-focus);
      outline-offset: calc(-1 * var(--music-ui-focus-width));
    }
    .event-marking-link {
      display: block;
      max-width: calc(100% - 22px);
      margin: 3px 3px 3px 19px;
    }
    .event-marking-link::part(control) {
      padding: 6px 9px;
      border-left-width: 3px;
      color: #596c50;
      background: #f7f9f3;
      font-size: 0.73rem;
      line-height: 1.3;
    }
    en-button[aria-pressed='true']::part(control), en-button[aria-current='true']::part(control) {
      border-color: var(--music-ui-color-border);
      color: var(--music-ui-color-ink);
      background: var(--music-ui-color-active);
    }
    @media (forced-colors: active) {
      en-button[aria-pressed='true']::part(control), en-button[aria-current='true']::part(control) {
        border-color: Highlight;
        color: ButtonText;
        background: Canvas;
        outline: 2px solid Highlight;
        outline-offset: calc(-1 * var(--music-ui-focus-width));
      }
      en-button::part(control):focus-visible, nav:focus-visible {
        outline: var(--music-ui-focus-width) dashed Highlight;
      }
    }
  `;let L=B;customElements.get("music-event-navigator")||customElements.define("music-event-navigator",L);const $e=new WeakSet;function oa(i,a,n){if(i instanceof L){i.renderState(a,n);return}const s=Ue(i);$e.has(i)||(i.replaceChildren(),$e.add(i)),qe(Fe(a),i);for(const l of i.querySelectorAll("en-button"))l.performUpdate?.();Le(i,s,n)}const pe=class pe extends m{constructor(){super(...arguments),this.onScroll=a=>{const n=a.composedPath()[0];!this.isConnected||!(n instanceof HTMLElement)||this.dispatchEvent(new CustomEvent("notation-viewport-change",{bubbles:!0,composed:!0,detail:{scroller:n,layout:this.surface?.getLayoutGeometry()}}))}}mount(){this.performUpdate()}get scoreMount(){return this.mount(),this.renderRoot.querySelector(".score-mount")}get overlayMount(){return this.mount(),this.renderRoot.querySelector(".author-overlays")}get previewMount(){return this.mount(),this.renderRoot.querySelector(".gesture-overlays")}get surface(){return this.scoreMount.querySelector("music-system,music-staff,music-measure")??void 0}getNativeControlBounds(){return this.isConnected?(this.mount(),[...this.renderRoot.querySelectorAll("slot")].flatMap(a=>a.assignedElements({flatten:!0})).filter(a=>a instanceof HTMLElement&&a.getClientRects().length>0).map(a=>a.getBoundingClientRect()).filter(a=>a.width>0&&a.height>0)):[]}render(){return o`
      <slot name="actions" part="actions" data-author-input="native"></slot>
      <div class="score-mount" part="score" @scroll=${this.onScroll}></div>
      <div class="author-overlays" part="selection" aria-hidden="true"></div>
      <div class="gesture-overlays" part="preview" aria-hidden="true"></div>
      <slot name="help" part="help" data-author-input="native"></slot>
    `}};pe.styles=g`
    :host { display: block; position: relative; min-width: 0; }
    *, *::before, *::after { box-sizing: border-box; }
    .score-mount { min-width: 0; overflow: auto; }
    .author-overlays, .gesture-overlays { position: absolute; inset: 0; pointer-events: none; overflow: hidden; }
    .gesture-overlays { overflow: visible; }
    .author-selection { position: absolute; border: 2px solid var(--author-selection, #175c96); border-radius: 3px;
      background: var(--author-selection-fill, rgba(23,92,150,.12)); }
    .author-playing { border-color: var(--music-ui-color-focus, #7037a0); background: rgba(112,55,160,.18); }
    .author-caret { position: absolute; width: 2px; background: var(--author-insertion, #087368);
      box-shadow: 0 0 0 2px var(--author-paper, #fff); }
    .author-measure-selection { border-style: dashed; background: transparent; }
    .author-event-focus { border: 2px dashed var(--author-focus, #7037a0); background: transparent;
      box-shadow: 0 0 0 1px var(--author-paper, #fff); }
    slot { display: block; }
    @media (forced-colors: active) {
      .author-selection { border-color: Highlight; background: transparent; }
      .author-caret { background: Highlight; box-shadow: 0 0 0 2px Canvas; }
      .author-event-focus { border-color: CanvasText; box-shadow: none; }
    }
    @media print { :host { display: none !important; } }
  `;let oe=pe;customElements.get("music-score-viewport")||customElements.define("music-score-viewport",oe);function Pt(){return o`
    <section slot="score" id="score-editor" class="score-editor" tabindex="0" aria-label="Music score editor" aria-describedby="keyboard-help">
      <div id="score-scroll" class="score-scroll" tabindex="0" aria-label="Notation viewport">
        <music-score-viewport id="score-host" class="score-host"></music-score-viewport>
        <details id="navigator-panel" class="navigator-panel nonprinting"><summary>${e(Xe,"Navigate the score as a list",{layout:"inline"})}</summary>
          <music-event-navigator id="event-navigator" class="event-navigator" aria-label="Staff, measure, voice, and event navigation"></music-event-navigator>
        </details>
        <details id="keyboard-shortcuts" class="keyboard-shortcuts nonprinting"><summary id="keyboard-shortcuts-summary">${e(et,"Keyboard shortcuts",{layout:"inline"})}</summary>
          <p id="keyboard-help" class="keyboard-help">With the score focused: in Write notes, N/R chooses a note or rest without inserting, Left/Right moves the writing point through existing music and bars, and Enter inserts the current recipe. A–G writes natural pitches in the configured octave on pitched staves. In Select, Left/Right selects music, Shift extends a range, Enter opens Properties, and Delete or Backspace removes the selection. Tap Select more in the palette, then tap notes to add or remove them. Tap Select more again to keep the selection and finish collecting. Relate opens From/Through selectors for a continuous passage. Escape cancels an active gesture or collection; when idle, it keeps the current mode. Command or Control + C copies selected notes; switch to Write notes and use Command or Control + V to paste at the writing cursor. Insertions continue through later bars as needed. Command or Control + Z undoes. Native fields and readable text keep their usual keys.</p>
        </details>
        <footer class="workspace-footer nonprinting"><a href=${"/music-notes/index.html"}>${e(Ae,"Notation workbook",{layout:"inline"})}</a>
          <span>Written in musical HTML</span>
        </footer>
      </div>
    </section>
  `}function Nt(){return o`
    <section id="selection-inspector" class="tool-panel properties-panel" role="region" aria-labelledby="properties-heading" tabindex="0">
      <p id="event-form-context" class="target-context">Select an event to edit its values.</p>
      <div class="draft-notice">
        <p id="selected-draft-status" class="draft-status" role="status" aria-live="polite" tabindex="-1"></p>
        <div class="draft-actions">
          <en-button id="load-event-values" class="quiet-button" hidden variant="ghost">${e(h,o`<span id="load-event-values-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
          <en-button id="return-selected-draft" class="quiet-button" hidden variant="ghost">${e(p,o`<span id="return-selected-draft-label" data-control-label>Return to target</span>`)}</en-button>
          <en-button id="review-selected-draft" class="quiet-button" hidden variant="ghost">${e(f,"Review current changes")}</en-button>
        </div>
      </div>
      <div class="properties-actions">
        <en-button id="properties-pitch" variant="secondary" popovertarget="selection-pitch-chooser" aria-label="Pitch spelling and quarter-tone alterations" disabled>${e(y,"Spelling…")}</en-button>
        <en-button id="selection-prepare-drag" disabled variant="secondary">${e(tt,"Prepare pitch drag")}</en-button>
      </div>
      ${Dt()}
      <details id="event-details" class="sub-disclosure event-details"><summary>Event details</summary>
        <div class="sub-disclosure-content">
          <p class="field-help">Changes here are staged. Apply event details when ready; common selection controls apply immediately.</p>
          <div class="field-grid two-fields">
            <label class="field" for="selected-kind">Event type<select id="selected-kind" name="selected-kind" class="author-select" >
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="note">Note</option>
                <option value="chord">Chord</option>
                <option value="rhythm">Rhythm note (no pitch)</option>
                <option value="road">3 roads note</option>
                <option value="rest">Rest</option>
                <option value="rhythmic-slash">Rhythmic slash</option>
                <option value="slash">Open slash</option>
              </select>
            </label>
            <label id="selected-pitch-field" class="field" for="selected-pitch">Pitch &amp; octave<input id="selected-pitch" name="selected-pitch" type="text" value="C4" autocomplete="off" spellcheck="false" aria-describedby="selected-pitch-help" />
            </label>
            <label id="selected-pitches-field" class="field" for="selected-pitches" hidden>Chord pitches<input id="selected-pitches" name="selected-pitches" type="text" value="C4 E4 G4" autocomplete="off" spellcheck="false" aria-describedby="selected-pitch-help" />
            </label>
          </div>
          <p id="selected-pitch-help" class="field-help">Spell pitches explicitly: F4 is natural, F#4 sharp, Fqs4 quarter-sharp, and Fqf4 quarter-flat. Use tqf or tqs for three-quarter tones, including in chord pitches. These are alterations from the natural letter, not increments from the current spelling.</p>
          <fieldset id="selected-nominal-span" aria-describedby="selected-nominal-help" hidden>
            <legend>Nominal span (open slash)</legend>
            <div class="field-grid two-fields">
              <label class="field" for="selected-duration">Nominal value<select id="selected-duration" name="selected-duration" class="author-select" aria-describedby="selected-nominal-help">
                  <button type="button"><selectedcontent></selectedcontent></button>
                  ${t({value:"breve",label:"Breve",icon:$})}
                  ${t({value:"whole",label:"Whole",icon:k})}
                  ${t({value:"half",label:"Half",icon:x})}
                  ${t({value:"quarter",label:"Quarter",icon:d,selected:!0})}
                  ${t({value:"eighth",label:"Eighth",icon:S})}
                  ${t({value:"sixteenth",label:"Sixteenth",icon:C})}
                  ${t({value:"thirty-second",label:"32nd",icon:q})}
                  ${t({value:"sixty-fourth",label:"64th",icon:A})}
                  ${t({value:"128th",label:"128th",icon:T})}
                  ${w("quarter")}
                </select>
              </label>
              <label class="field" for="selected-dots">Nominal dots<select id="selected-dots" name="selected-dots" class="author-select" aria-describedby="selected-nominal-help">
                  <button type="button"><selectedcontent></selectedcontent></button>
                  <option value="0">None</option>
                  <option value="1">1 dot</option>
                  <option value="2">2 dots</option>
                  <option value="3">3 dots</option>
                </select>
              </label>
            </div>
            <p id="selected-nominal-help" class="field-help">The time reserved by this open slash; its rhythm stays unwritten. Apply event details to accept the span.</p>
          </fieldset>
          <label class="check-field" for="selected-measure-rest" id="selected-measure-rest-field" hidden>
            <input id="selected-measure-rest" name="selected-measure-rest" type="checkbox" />Full-measure rest</label>
          <en-button id="update-event" class="primary-button" disabled variant="primary">${e(c,"Apply event details")}</en-button>
        </div>
      </details>
      <details id="event-engraving" class="sub-disclosure"><summary>Engraving</summary>
        <div class="sub-disclosure-content">
          <div class="field-grid two-fields">
            <label class="field" for="selected-accidental-display">Show accidental<select id="selected-accidental-display" name="selected-accidental-display" class="author-select" >
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="auto">When needed</option>
                <option value="always">Always</option>
                <option value="courtesy">Courtesy (parentheses)</option>
              </select>
            </label>
            <label class="field" for="selected-stem">Stem<select id="selected-stem" name="selected-stem" class="author-select" >
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="auto">Automatic</option>
                <option value="up">Up</option>
                <option value="down">Down</option>
              </select>
            </label>
          </div>
          <p class="field-help">
            <span id="selected-accidental-help">Show accidental changes the printed sign, not the spelling. </span>These choices apply immediately; Undo restores each change.</p>
        </div>
      </details>
      <div id="selected-common-compat" hidden>
        <label id="selected-direction-field" class="field" for="selected-direction" hidden>Pitch direction<select id="selected-direction" name="selected-direction" class="author-select" aria-describedby="selected-direction-help">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="higher">Higher (top)</option>
            <option value="same">Same (middle)</option>
            <option value="lower">Lower (bottom)</option>
          </select>
        </label>
        <p id="selected-direction-help" class="field-help" hidden>Higher, same, and lower refer to the previous main pitch in this voice, including across rests and barlines. Harmony and ornament notes do not change that reference. Tied continuations use Same (middle). Changing direction does not change the written rhythm.</p>
        <label id="selected-slash-field" class="check-field compatibility-field" for="selected-rhythmic" hidden>
          <input id="selected-rhythmic" name="selected-rhythmic" type="checkbox" />Write slash rhythm</label>
      </div>
      <div class="button-row panel-actions">
        <en-button id="remove-event" class="danger-button" variant="danger">${e(R,"Remove event")}</en-button>
      </div>
    </section>
  `}function Dt(){return o`
    <section id="event-markings-editor" class="subsection" aria-labelledby="event-markings-heading">
      <div class="panel-heading">
        <h3 id="event-markings-heading">Attached marks</h3>
        <p>These marks belong to this event and add no written duration. Chord symbols and instructions at a musical position stay in Instructions.</p>
      </div>
      <p id="event-markings-target" class="target-context">Select one event to edit its attached marks.</p>
      <div class="draft-notice">
        <p id="event-markings-draft-status" class="draft-status" role="status" aria-live="polite" tabindex="-1"></p>
        <div class="draft-actions">
          <en-button id="discard-event-markings" class="quiet-button" hidden variant="ghost">${e(h,o`<span id="discard-event-markings-label" data-control-label>Discard changes</span>`)}</en-button>
          <en-button id="return-event-markings" class="quiet-button" hidden variant="ghost">${e(p,o`<span id="return-event-markings-label" data-control-label>Return to target</span>`)}</en-button>
          <en-button id="review-event-markings" class="quiet-button" hidden variant="ghost">${e(f,"Review current changes")}</en-button>
        </div>
      </div>
      <div id="event-markings-tie-options" class="event-markings-tie-options" hidden>
        <label class="check-field" for="event-markings-tie-scope">
          <input id="event-markings-tie-scope" name="event-markings-tie-scope" type="checkbox" aria-describedby="event-markings-tie-help">Apply interval edits to the complete tie chain</label>
        <p id="event-markings-tie-help" class="field-help">This scope changes harmony intervals across the complete connected tie chain in one edit. Articulations and ornaments stay on the selected segment. Leave it off to edit this segment only; no intervals are inherited automatically.</p>
      </div>
      <p id="event-markings-empty" class="field-help">No marks attached to this event.</p>
      <div id="event-markings-rows"></div>
      <div class="button-row">
        <en-button id="add-event-articulation" variant="secondary">${e(j,"Add articulation")}</en-button>
        <en-button id="add-event-ornament" variant="secondary">${e(at,"Add ornament")}</en-button>
        <en-button id="add-event-interval" variant="secondary">${e(De,"Add harmony interval")}</en-button>
        <en-button id="add-event-lyric" variant="secondary">${e(b,"Add lyric")}</en-button>
        <en-button id="add-event-fingering" variant="secondary">${e(P,"Add fingering")}</en-button>
      </div>
      <p id="event-markings-availability" class="field-help"></p>
      <p id="event-markings-placement-help" class="field-help">Articulations and ornaments are placed automatically opposite the drawn stem, or above when there is no stem. Harmony direction stays above or below the main pitch.</p>
      <p id="event-markings-interval-help" class="field-help" hidden>Use intervals 1–13 with optional b or #. For example, 5 above F is C; b3 below B♭ is G. Alter the interval’s distance before applying above or below. Every tied road segment must list the same full set of harmony intervals; nothing is inherited.</p>
      <p id="event-markings-ornament-help" class="field-help" hidden>Ornaments are printed instructions, not written auxiliary notes. In 3 roads music, choose ornament notes freely. Harmony and ornament notes never replace the main pitch used by higher, same, and lower.</p>
      <div class="button-row panel-actions">
        <en-button id="apply-event-markings" class="primary-button" disabled variant="primary">${e(c,"Apply attached marks")}</en-button>
      </div>
    </section>
  `}function Et(){return o`
    <section id="passage-inspector" class="tool-panel" role="tabpanel" aria-labelledby="tool-tab-rhythm" tabindex="0" hidden>
      <div class="panel-heading">
        <h2>Relationships &amp; passages</h2>
        <p>Choose events in one voice. Each operation stays together in one undo step.</p>
      </div>
      <div class="field-grid two-fields">
        <label class="field" for="range-start">From event<select id="range-start" name="range-start" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="">Current selection</option>
          </select>
        </label>
        <label class="field" for="range-end">Through event<select id="range-end" name="range-end" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="">Current selection</option>
          </select>
        </label>
      </div>
      <p id="range-status" class="field-help" role="status" tabindex="-1">Select events from one voice for ties, tuplets, or conversion.</p>
      <div class="button-row">
        <en-button id="tie-events" variant="secondary">${e(F,"Tie selected notes")}</en-button>
        <en-button id="clear-ties" variant="secondary">${e(ge,o`<span id="clear-ties-label" data-control-label>Clear connected ties</span>`)}</en-button>
      </div>
      <div class="button-row">
        <en-button id="slur-events" variant="secondary">${e(F,"Slur selected notes")}</en-button>
        <en-button id="clear-slurs" variant="secondary">${e(ge,o`<span id="clear-slurs-label" data-control-label>Remove slurs</span>`)}</en-button>
      </div>
      <section id="tuplet-inspector" class="subsection tuplet-section" aria-label="Tuplets">
        <div class="panel-heading">
          <h2>Tuplets</h2>
          <p>Written values retain their exact ratio, including nested groups.</p>
        </div>
        <div class="draft-notice">
          <p id="tuplet-draft-status" class="draft-status" role="status" aria-live="polite"></p>
          <div class="draft-actions">
            <en-button id="discard-tuplet-draft" class="quiet-button" hidden="" variant="ghost">${e(h,o`<span id="discard-tuplet-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
            <en-button id="return-tuplet-draft" class="quiet-button" hidden="" variant="ghost">${e(p,o`<span id="return-tuplet-draft-label" data-control-label>Return to target</span>`)}</en-button>
            <en-button id="review-tuplet-draft" class="quiet-button" hidden="" variant="ghost">${e(f,"Review current changes")}</en-button>
          </div>
        </div>
        <label class="field" for="tuplet-select">Existing group<select id="tuplet-select" name="tuplet-select" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="">New tuplet around selection</option>
          </select>
        </label>
        <div class="field-grid">
          <label class="field" for="tuplet-actual">Written units<input id="tuplet-actual" name="tuplet-actual" type="number" value="3" min="2" max="64" step="1">
          </label>
          <label class="field" for="tuplet-normal">In the time of<input id="tuplet-normal" name="tuplet-normal" type="number" value="2" min="1" max="64" step="1">
          </label>
          <label class="field" for="tuplet-bracket">Bracket<select id="tuplet-bracket" name="tuplet-bracket" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="auto">Automatic</option>
              <option value="yes">Show</option>
              <option value="no">Hide</option>
            </select>
          </label>
        </div>
        <label class="check-field" for="tuplet-ratio">
          <input id="tuplet-ratio" name="tuplet-ratio" type="checkbox"> Print the full ratio</label>
        <p id="tuplet-preview" class="field-help" role="status" aria-live="polite"></p>
        <div class="button-row">
          <en-button id="wrap-tuplet" class="primary-button" variant="primary">${e(ot,"Make tuplet")}</en-button>
          <en-button id="update-tuplet" variant="secondary">${e(c,"Apply group settings")}</en-button>
          <en-button id="unwrap-tuplet" class="danger-button" variant="danger">${e(R,"Remove tuplet grouping")}</en-button>
        </div>
      </section>
      <details id="beam-membership" class="sub-disclosure"><summary>Per-event beam membership</summary>
        <div class="sub-disclosure-content">
          <p id="beam-target-context" class="target-context">Uses the event held in Properties.</p>
          <label class="field" for="selected-beam">Per-event beam marker<select id="selected-beam" name="selected-beam" class="author-select" aria-describedby="beam-target-context beam-membership-help" >
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="auto">Follow beat groups</option>
              <option value="start">Start beam</option>
              <option value="continue">Continue beam</option>
              <option value="end">End beam</option>
              <option value="none">No beam</option>
            </select>
          </label>
          <p id="beam-membership-help" class="field-help">This marker applies immediately to the named event. It is not a whole-group beaming command. Return to Properties to change or review the held target.</p>
        </div>
      </details>
      <div class="subsection">
        <div class="field-grid">
          <label class="field" for="convert-kind">Convert passage to<select id="convert-kind" name="convert-kind" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="slash">Improvisation slashes</option>
              <option value="rest">Rests</option>
              <option value="note">Written notes</option>
              <option value="rhythm">Rhythm notes (rhythm staff)</option>
              <option value="road">3 roads notes (3 roads staff)</option>
            </select>
          </label>
          <label class="field" for="convert-pitch">Pitch for written notes<input id="convert-pitch" name="convert-pitch" type="text" value="C4" spellcheck="false">
          </label>
          <label class="field" for="convert-direction" hidden>Pitch direction<select id="convert-direction" name="convert-direction" class="author-select" .value=${"same"}>
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="higher">Higher (top)</option>
              <option value="same" selected="">Same (middle)</option>
              <option value="lower">Lower (bottom)</option>
            </select>
          </label>
          <label class="check-field align-end" for="convert-rhythmic">
            <input id="convert-rhythmic" name="convert-rhythmic" type="checkbox"> Specify slash rhythm</label>
        </div>
        <p id="conversion-help" class="field-help">Rhythm notes prescribe durations without pitches; 3 roads notes prescribe relative pitch direction and duration. To switch between pitched and rhythm staves, use rhythmic slashes to preserve the written attacks, change the staff notation, then convert to the intended events. Open slashes leave attacks improvised. Remove incompatible attached marks deliberately; a failed conversion changes nothing.</p>
        <en-button id="convert-events" variant="secondary">${e(nt,"Review conversion…")}</en-button>
      </div>
    </section>
  `}function Mt(){return o`
    <section id="annotation-inspector" class="tool-panel" role="tabpanel" aria-labelledby="tool-tab-markings" tabindex="0" hidden>
      <div class="panel-heading">
        <h2>Harmony &amp; instructions</h2>
        <p>Write a chord symbol or direction at an exact musical position.</p>
      </div>
      <div class="draft-notice">
        <p id="annotation-draft-status" class="draft-status" role="status" aria-live="polite"></p>
        <div class="draft-actions">
          <en-button id="discard-annotation-draft" class="quiet-button" hidden="" variant="ghost">${e(h,o`<span id="discard-annotation-draft-label" data-control-label>Discard/start here</span>`)}</en-button>
          <en-button id="return-annotation-draft" class="quiet-button" hidden="" variant="ghost">${e(p,o`<span id="return-annotation-draft-label" data-control-label>Return to target</span>`)}</en-button>
          <en-button id="review-annotation-draft" class="quiet-button" hidden="" variant="ghost">${e(f,"Review current changes")}</en-button>
        </div>
      </div>
      <p id="annotation-draft-target" class="target-context">Choose a musical location.</p>
      <div class="field-grid">
        <label class="field" for="annotation-select">Existing instruction<select id="annotation-select" name="annotation-select" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="">New instruction</option>
          </select>
        </label>
        <label class="field" for="annotation-kind">Kind<select id="annotation-kind" name="annotation-kind" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="harmony">Chord symbol</option>
            <option value="direction">Performance direction</option>
            <option value="rehearsal">Rehearsal mark</option>
            <option value="dynamics">Dynamics</option>
            <option value="tempo">Tempo</option>
          </select>
        </label>
        <label class="field" for="annotation-placement">Placement<select id="annotation-placement" name="annotation-placement" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="above">Above staff</option>
            <option value="below">Below staff</option>
          </select>
        </label>
      </div>
      <label class="field" for="annotation-text">Printed text<textarea id="annotation-text" name="annotation-text" rows="2" placeholder="Dm9, softly, or Solo until cue…"></textarea>
      </label>
      <div class="field-grid annotation-position-fields">
        <div class="onset-actions">
          <en-button id="annotation-at-start" class="quiet-button" variant="ghost">${e(it,"At bar start")}</en-button>
          <en-button id="annotation-at-selection" class="quiet-button" variant="ghost">${e(Ee,"Use selected position")}</en-button>
        </div>
        <label class="field" for="annotation-at">Position in whole notes<input id="annotation-at" name="annotation-at" type="text" value="0" placeholder="0, 1/4, 1/2…" aria-describedby="annotation-position-help">
        </label>
      </div>
      <div id="annotation-tempo-fields" class="field-grid tempo-fields" hidden="">
        <label class="field" for="annotation-bpm">Tempo BPM<input id="annotation-bpm" name="annotation-bpm" type="number" min="1" max="1000" step="1" placeholder="Optional">
        </label>
        <label class="field" for="annotation-beat">Tempo beat<select id="annotation-beat" name="annotation-beat" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            ${t({value:"breve",label:"Breve",icon:$})}
            ${t({value:"whole",label:"Whole",icon:k})}
            ${t({value:"half",label:"Half",icon:x})}
            ${t({value:"quarter",label:"Quarter",icon:d,selected:!0})}
            ${t({value:"eighth",label:"Eighth",icon:S})}
            ${t({value:"sixteenth",label:"Sixteenth",icon:C})}
            ${t({value:"thirty-second",label:"32nd",icon:q})}
            ${t({value:"sixty-fourth",label:"64th",icon:A})}
            ${t({value:"128th",label:"128th",icon:T})}
            ${w("quarter")}
          </select>
        </label>
        <label class="field" for="annotation-dots">Tempo beat dots<select id="annotation-dots" name="annotation-dots" class="author-select">
            <button type="button"><selectedcontent></selectedcontent></button>
            <option value="0">None</option>
            <option value="1">1 dot</option>
            <option value="2">2 dots</option>
            <option value="3">3 dots</option>
          </select>
        </label>
      </div>
      <p id="annotation-position-help" class="field-help">0 is the start of the bar; 1/2 is beat 3 in 4/4. Position is musical time, never a pixel offset.</p>
      <details class="sub-disclosure"><summary>Who sees this instruction?</summary>
        <div class="sub-disclosure-content">
          <label class="field" for="annotation-scope">Include in<select id="annotation-scope" name="annotation-scope" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="staff">This staff only</option>
              <option value="all">Score and all relevant parts</option>
              <option value="parts">Chosen parts</option>
            </select>
          </label>
          <div id="annotation-part-scopes" class="check-row"></div>
        </div>
      </details>
      <div class="button-row panel-actions annotation-actions">
        <en-button id="add-annotation" class="primary-button" variant="primary">${e(b,"Add instruction")}</en-button>
        <en-button id="add-annotation-next" variant="secondary">${e(u,"Add & next bar")}</en-button>
        <en-button id="update-annotation" hidden="" variant="secondary">${e(c,"Apply changes")}</en-button>
        <en-button id="update-annotation-next" hidden="" variant="secondary">${e(u,"Apply & next bar")}</en-button>
        <en-button id="new-annotation" class="quiet-button" hidden="" variant="ghost">${e(b,o`<span id="new-annotation-label" data-control-label>New instruction</span>`)}</en-button>
        <en-button id="remove-annotation" class="danger-button" hidden="" variant="danger">${e(R,"Remove instruction")}</en-button>
      </div>
    </section>
  `}function zt(){return o`
    <section id="measure-inspector" class="tool-panel" role="tabpanel" aria-labelledby="tool-tab-measure" tabindex="0" hidden>
      <div class="panel-heading">
        <h2>Measure</h2>
        <p>Changes apply here. Following measures keep their context; meter and pickup changes align across staves.</p>
      </div>
      <div class="draft-notice">
        <p id="measure-draft-status" class="draft-status" role="status" aria-live="polite"></p>
        <div class="draft-actions">
          <en-button id="discard-measure-draft" class="quiet-button" hidden="" variant="ghost">${e(h,o`<span id="discard-measure-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
          <en-button id="return-measure-draft" class="quiet-button" hidden="" variant="ghost">${e(p,o`<span id="return-measure-draft-label" data-control-label>Return to target</span>`)}</en-button>
          <en-button id="review-measure-draft" class="quiet-button" hidden="" variant="ghost">${e(f,"Review current changes")}</en-button>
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
            ${t({value:"treble",label:"Treble",icon:re})}
            ${t({value:"bass",label:"Bass",icon:Me})}
            ${t({value:"alto",label:"Alto",icon:U})}
            ${t({value:"tenor",label:"Tenor",icon:U})}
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
        <en-button id="apply-measure" class="primary-button" variant="primary">${e(c,"Apply measure settings")}</en-button>
        <en-button id="add-voice" variant="secondary">${e(b,"Add voice")}</en-button>
      </div>
      <div class="subsection">
        <p id="short-ending-help" class="field-help">A deliberate short ending must be reviewed before publishing; marking a draft does not approve it.</p>
        <p id="short-ending-empty-help" class="field-help" hidden>This measure has unwritten voices. Write each empty voice or use Fill remainder with rests below before approving a short ending.</p>
        <div class="button-row">
          <en-button id="review-short-measure" aria-describedby="measure-draft-status short-ending-help" variant="secondary">${e(Re,"Approve intentional short ending",{layout:"inline"})}</en-button>
          <en-button id="clear-short-review" class="quiet-button" variant="ghost">${e(Pe,"Clear approval")}</en-button>
        </div>
      </div>
      <div class="subsection button-row">
        <en-button id="move-measure-earlier" variant="secondary">${e(le,"Move measure earlier")}</en-button>
        <en-button id="move-measure-later" variant="secondary">${e(u,"Move measure later")}</en-button>
        <en-button id="remove-measure" class="danger-button" variant="danger">${e(R,"Remove measure")}</en-button>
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
        <en-button id="duplicate-measures" variant="secondary">${e(st,"Duplicate selected measures")}</en-button>
      </section>
      <section class="subsection" aria-labelledby="measure-rests-heading">
        <h3 id="measure-rests-heading">Complete this voice</h3>
        <p class="field-help">Add explicit rests only after reviewing the current voice’s remaining time.</p>
        <en-button id="fill-rests" variant="secondary">${e(ce,"Fill remainder with rests")}</en-button>
      </section>
    </section>
  `}function It(){return o`
    <aside slot="tools" id="workspace-tools" class="workspace-tools nonprinting" data-tools-view="properties" data-tools-presentation="closed" aria-labelledby="workspace-tools-heading" hidden>
      <div class="tools-header">
        <h2 id="workspace-tools-heading" class="visually-hidden">Writing tools</h2>
        <h2 id="properties-heading">Properties</h2>
        <en-button id="other-tools" class="quiet-button" variant="ghost">${e(P,"Other tools")}</en-button>
        <en-button id="back-to-properties" class="quiet-button" variant="ghost" hidden>${e(le,"Back to properties")}</en-button>
        <en-button id="tools-hide" class="quiet-button" variant="ghost" aria-label="Close writing tools">${e(r,"Close",{layout:"inline"})}</en-button>
      </div>
      <div id="tools-tablist" class="tools-tablist" role="tablist" aria-label="Other writing tools" hidden>
        <button id="tool-tab-rhythm" type="button" role="tab" aria-controls="passage-inspector" aria-selected="true" tabindex="0">${e(F,"Relationships")}</button>
        <button id="tool-tab-markings" type="button" role="tab" aria-controls="annotation-inspector" aria-selected="false" tabindex="-1">${e(Ne,"Instructions")}</button>
        <button id="tool-tab-measure" type="button" role="tab" aria-controls="measure-inspector" aria-selected="false" tabindex="-1">${e(lt,"Measure")}</button>
      </div>
      ${Nt()}
      ${Et()}
      ${Mt()}
      ${zt()}
    </aside>
  `}function Ft(){return o`
    <section slot="palette" id="workspace-dock" class="workspace-dock nonprinting" aria-label="Music palette">
      <div id="palette-musical-slots" class="palette-musical-slots">
        <div id="entry-toolbar" class="entry-toolbar" aria-label="New notes">
          <section id="write-tools" class="entry-tools" aria-label="New-note recipe">
            <div class="entry-quick-tools" data-toggle-group-row aria-label="Quick choices for new notes">
              <music-toggle-button-group id="entry-kind" label="Note or rest" .options=${[{value:"note",label:"Note",icon:d},{value:"rest",label:"Rest",icon:ce}]} .buttonIds=${{note:"entry-choose-note",rest:"entry-choose-rest"}} value="note" overflow-at="2" min-visible="2"></music-toggle-button-group>
              <music-toggle-button-group id="entry-accidentals" label="Accidentals" .options=${rt} value="0" overflow-at="3" aria-describedby="event-alteration-status"></music-toggle-button-group>
              <music-toggle-button-group id="entry-duration" label="Duration" .options=${ct} value="quarter" overflow-at="4"></music-toggle-button-group>
              <music-toggle-button-group id="entry-dots" label="Dots" .options=${dt} value="0" overflow-at="1" toggle-off-value="0"></music-toggle-button-group>
              <music-toggle-button-group id="entry-attack" label="Attack" .options=${ut} value="none" overflow-at="2" toggle-off-value="none" aria-describedby="entry-attack-status"></music-toggle-button-group>
            </div>
            <p id="entry-attack-status" class="visually-hidden" role="status" aria-live="polite"></p>
            <div id="entry-slot-options" class="palette-slot">
              <en-button id="entry-settings-trigger" class="entry-settings-trigger palette-action" variant="secondary" popovertarget="entry-settings" aria-label="New note options" aria-describedby="entry-options-help entry-destination">${e(d,o`<span id="entry-settings-label" class="control-caption">Note</span><span id="entry-recipe">C4</span>`,{layout:"inline"})}</en-button>
              <en-button id="entry-direction-trigger" class="palette-action" variant="secondary" popovertarget="entry-direction-chooser" aria-label="Direction for the next 3 roads note" aria-describedby="direction-help" hidden>${e(u,o`<span data-control-label>Same (middle)</span>`)}</en-button>
            </div>
            <div id="entry-slot-value" class="palette-slot">
              <en-button id="entry-value-trigger" class="palette-action entry-value-trigger" variant="secondary" popovertarget="entry-value-chooser" aria-label="Written value for new notes">${e(d,o`<span id="entry-value-label">Quarter</span><span id="entry-value-dots" class="control-caption">No dots</span>`,{layout:"inline"})}</en-button>
              <en-button id="cancel-entry-drag" class="quiet-button palette-action" variant="ghost" aria-label="Cancel prepared note drag" hidden>${e(c,"Done")}</en-button>
            </div>
            <div id="entry-slot-action" class="palette-slot">
              <en-button id="insert-event" class="quiet-button palette-action" variant="ghost" aria-describedby="entry-destination">${e(b,o`<span id="insert-event-label">Insert here</span><span id="insert-event-destination" class="control-caption" hidden></span>`,{layout:"inline"})}</en-button>
              <en-button id="drag-entry" variant="secondary" hidden class="gesture-handle entry-drag-handle palette-action" aria-label="Drag the configured note to the staff" aria-describedby="pointer-help pitch-help position-help" title="Drag the next note to the staff">${e(ze,o`<span data-control-label>Drag note</span><span id="drag-entry-value" class="visually-hidden">C4 quarter note</span>`)}</en-button>
            </div>
          </section>
        </div>
        <div id="pointer-tools" class="pointer-tools" data-selection-state="none" aria-label="Selected music">
          <div id="selection-controls-dock" class="selection-controls-dock">
            <div id="selection-controls" class="selection-controls" role="toolbar" aria-label="Selected music" aria-describedby="selection-controls-context" data-selection-placement="dock" data-selection-state="none" data-has-error="false">
              <div id="selection-quick-tools" class="selection-quick-tools" data-toggle-group-row aria-label="Quick choices for selected notes">
                <music-toggle-button-group id="selection-kind" label="Note or rest" overflow-at="2" min-visible="2"></music-toggle-button-group>
                <music-toggle-button-group id="selection-accidentals" label="Accidentals" .buttonIds=${{"-1":"selection-flat",0:"selection-natural",1:"selection-sharp"}} overflow-at="3"></music-toggle-button-group>
                <music-toggle-button-group id="selection-quick-duration" label="Duration" overflow-at="4"></music-toggle-button-group>
                <music-toggle-button-group id="selection-quick-dots" label="Dots" overflow-at="1" toggle-off-value="0"></music-toggle-button-group>
                <music-toggle-button-group id="selection-quick-attack" label="Attack" overflow-at="2" toggle-off-value="none" aria-describedby="selection-attack-help"></music-toggle-button-group>
              </div>
              <p id="selection-attack-help" class="visually-hidden">Toggle each articulation or ornament independently. A mixed choice applies it to all selected events; None clears attacks and ornaments.</p>
              <div id="selection-actions" class="selection-actions">
                <div id="selection-slot-1" class="palette-slot selection-pitch-slot">
                  <en-button id="selection-pitch" class="selection-action selection-pitch-action" variant="secondary" popovertarget="selection-pitch-chooser" hidden>${e(re,o`<span data-control-label>Pitch</span>`)}</en-button>
                  <en-button id="selection-shared" class="selection-action" variant="secondary" popovertarget="selection-shared-chooser" hidden>${e(P,o`<span data-control-label>Shared properties</span>`)}</en-button>
                  <en-button id="selection-mark-edit" class="selection-action" variant="secondary" hidden>${e(D,o`<span data-control-label>Edit mark</span>`)}</en-button>
                  <div class="selection-direct-choices">
                    <div id="selection-road-directions" class="selection-shortcuts" role="radiogroup" aria-label="Relative pitch direction" hidden>
                      <button id="selection-higher" type="button" role="radio" aria-checked="false" tabindex="-1">${e(z,"Higher")}</button>
                      <button id="selection-same" type="button" role="radio" aria-checked="false" tabindex="-1">${e(u,"Same")}</button>
                      <button id="selection-lower" type="button" role="radio" aria-checked="false" tabindex="-1">${e(I,"Lower")}</button>
                    </div>
                  </div>
                </div>
                <div id="selection-slot-2" class="palette-slot">
                  <en-button id="selection-value" class="selection-action" variant="secondary" popovertarget="selection-value-chooser" disabled>${e(d,o`<span data-control-label>Value</span>`)}</en-button>
                </div>
                <div id="selection-slot-3" class="palette-slot">
                  <en-button id="selection-attached-marks" class="selection-action" variant="secondary" aria-label="Attached marks for selected event" disabled>${e(j,"Marks")}</en-button>
                  <en-button id="selection-relationships" class="selection-action" variant="secondary" aria-label="Relationships for the selected events" hidden>${e(F,o`<span data-control-label>Relate</span>`)}</en-button>
                  <en-button id="drag-pitch" class="gesture-handle footer-drag-handle" variant="secondary" aria-label="Drag selected pitch" aria-describedby="drag-pitch-help pointer-help" title="Drag vertically to change the selected pitch" disabled hidden>${e(pt,"Drag pitch")}</en-button>
                </div>
                <div id="selection-collection" class="palette-slot selection-collection" role="group" aria-label="Build a selection">
                  <en-button id="selection-select-more" variant="secondary" aria-describedby="selection-context">${e(ht,"Select more")}</en-button>
                  <en-button id="selection-done" class="selection-done" variant="secondary" hidden>${e(c,"Done")}</en-button>
                </div>
                <div class="palette-slot">
                  <en-button id="selection-delete" class="selection-action danger-button" variant="danger" aria-label="Delete selected music" hidden>${e(R,"Delete")}</en-button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div id="workspace-mode-slot" class="workspace-mode-slot" role="group" aria-label="Editing mode">
        <en-button id="toggle-entry" variant="secondary" aria-pressed="false" aria-describedby="entry-destination">${e(bt,o`<span id="entry-mode-label">Write notes</span>`)}</en-button>
        <en-button id="select-mode" aria-pressed="true" variant="secondary">${e(Ee,"Select")}</en-button>
      </div>
      <div id="palette-more-slot" class="palette-more-slot">
        <en-button id="edit-selected-event" class="selection-action selection-more" variant="secondary" aria-controls="workspace-tools" aria-expanded="false" aria-describedby="edit-selected-help">${e(ye,o`<span id="edit-selected-label">More</span><span id="edit-selected-value" hidden></span>`)}</en-button>
        <en-button id="tools-toggle" class="tools-toggle" variant="secondary" aria-controls="workspace-tools" aria-expanded="false">${e(ye,o`<span data-tools-toggle-label>More</span>`)}</en-button>
      </div>
      <en-button id="location-trigger" class="location-trigger" variant="secondary" popovertarget="location-panel" aria-label="Location and musical actions" aria-describedby="selection-controls-context entry-destination">${e(vt,o`<span id="palette-owner-label" class="control-caption">Selected</span><span id="selection-context" class="visually-hidden">Choose a musical location</span><span id="selection-controls-context" class="visually-hidden">Choose music on the staff.</span><span class="location-compact" aria-hidden="true"><span id="selection-compact-staff" class="visually-hidden">Staff</span><span id="selection-compact-context">Bar 1 · V1</span></span>`,{layout:"inline"})}</en-button>
      <span id="drag-pitch-help" class="visually-hidden">Prepare an untied single note for dragging in Properties.</span>
      <p id="pointer-help" class="visually-hidden">In Write notes, click to place a single pitched note or an ordinary rest. Rest placement works on pitched, rhythm, and 3 roads staves; height never gives a rest a pitch. Full-measure rests use Insert here or Enter. Prepare a note or rest drag in the options before using its handle. Selection controls change existing music; pitch drags keep the rhythm. Escape cancels an active gesture.</p>
      <p id="edit-selected-help" class="visually-hidden">Show or hide Properties for the selected music. With the score focused in Select, Enter opens Properties.</p>
    </section>
  `}const he=class he extends m{constructor(){super(...arguments),this.view={documentId:"",status:"",readOnly:!0},this.changeSource=()=>{if(this.view.readOnly)return;const a=this.input.value;this.feedback.refresh(this.view.documentId,a),this.dispatchEvent(new CustomEvent("source-change",{detail:{value:a},bubbles:!0,composed:!0}))},this.applySource=()=>{this.view.readOnly||this.dispatchEvent(new CustomEvent("source-apply",{detail:{value:this.input.value},bubbles:!0,composed:!0}))},this.revertSource=()=>{this.view.readOnly||this.dispatchEvent(new CustomEvent("source-revert",{bubbles:!0,composed:!0}))}}mount(){this.performUpdate();for(const a of this.renderRoot.querySelectorAll("en-button"))a.performUpdate?.()}renderState(a,n={}){const s=a.status!==this.view.status||a.readOnly!==this.view.readOnly;this.view={documentId:a.documentId,status:a.status,readOnly:a.readOnly},s&&this.requestUpdate(),this.mount();const l=this.isConnected&&mt(this)===this.input;(n.forceValue||!l)&&this.input.value!==a.value&&(this.input.value=a.value),this.feedback.refresh(a.documentId,this.input.value)}get inputValue(){return this.mount(),this.input.value}get failureMessage(){return this.feedback?.message??""}focusInput(){this.mount(),this.input.focus({preventScroll:!0})}fail(a,n,s){this.mount(),this.feedback.fail(a,n,s)}clearFailure(){this.mount(),this.feedback.clear()}refreshFailure(a,n){this.mount(),this.feedback.refresh(a,n)}firstUpdated(){this.input=this.renderRoot.querySelector("#source-input"),this.feedback=new ft(this.renderRoot)}render(){return o`
      <p class="field-help source-description" part="description">Source is staged until Apply. Invalid drafts stay available without replacing accepted music.</p>
      <label class="visually-hidden" for="source-input">Musical HTML source</label>
      <textarea id="source-input" name="source-input" part="input" rows="15" spellcheck="false"
        autocapitalize="off" autocomplete="off" aria-describedby="source-status source-error"
        .readOnly=${this.view.readOnly} @input=${this.changeSource}></textarea>
      <p id="source-error" class="source-error" part="error" role="alert" tabindex="-1" hidden></p>
      <p id="source-status" class="field-help" part="status" role="status">${this.view.status}</p>
      <div class="button-row source-actions" part="actions">
        <en-button id="source-apply" class="primary-button" part="apply" variant="primary" .disabled=${this.view.readOnly} @click=${this.applySource}>${e(c,"Apply source")}</en-button>
        <en-button id="source-revert" part="revert" variant="secondary" .disabled=${this.view.readOnly} @click=${this.revertSource}>${e(h,"Revert to accepted score")}</en-button>
      </div>
    `}};he.styles=g`
    :host {
      display: flex;
      flex: 1;
      flex-direction: column;
      gap: 9px;
      min-width: 0;
      min-height: 0;
      color: var(--ink, var(--author-control-ink, #303942));
      font: inherit;
    }
    :host([hidden]), [hidden] { display: none !important; }
    *, *::before, *::after { box-sizing: border-box; }
    p { margin: 0; }
    .visually-hidden {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
      border: 0;
    }
    .field-help {
      color: var(--muted, var(--author-muted, #56616d));
      font-size: 0.73rem;
      font-weight: 400;
      line-height: 1.45;
    }
    textarea {
      flex: 1;
      width: 100%;
      min-width: 0;
      min-height: 150px;
      max-width: 100%;
      margin: 0;
      padding: 11px;
      border: 1px solid var(--author-divider, #c8cfd6);
      border-radius: 7px;
      background: var(--author-surface, #f7f8fa);
      color: var(--author-control-ink, #303942);
      font-family: ui-monospace, 'SFMono-Regular', Consolas, monospace;
      font-size: 0.82rem;
      line-height: 1.5;
      tab-size: 2;
      white-space: pre;
      overflow-wrap: normal;
      overflow-x: auto;
      resize: none;
    }
    #source-error {
      flex: none;
      min-width: 0;
      max-height: none;
      overflow: visible;
      padding: 8px 10px;
      border-inline-start: 2px solid var(--author-warning, #a86a4b);
      background: var(--author-warning-surface, #fff2df);
      color: var(--error, #7d3027);
      font-size: 0.77rem;
      line-height: 1.45;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    #source-status { font-size: 0.71rem; }
    .source-actions { display: flex; flex: none; flex-wrap: wrap; align-items: center; gap: 8px; }
    en-button { max-width: 100%; }
    en-button::part(control) {
      min-width: 44px;
      min-height: var(--author-control-size, 44px);
      padding: 8px 13px;
      font-size: 0.84rem;
      font-weight: 550;
      line-height: 1.35;
    }
    textarea:focus-visible, [tabindex]:focus-visible {
      outline: 3px solid var(--focus, var(--author-focus, #7037a0));
      outline-offset: 3px;
    }
    @media (max-width: 760px) { textarea { font-size: 0.84rem; } }
    @media (max-height: 480px) {
      :host { gap: 8px; }
      textarea { min-height: 90px; }
      .source-description { display: none; }
    }
    @media (forced-colors: active) {
      textarea { border-color: ButtonText; background: Canvas; color: CanvasText; }
      #source-error { border-color: CanvasText; background: Canvas; color: CanvasText; }
      textarea:focus-visible, [tabindex]:focus-visible { outline-color: Highlight; }
    }
    @media print { :host { display: none !important; } }
  `;let ne=he;customElements.get("music-source-editor")||customElements.define("music-source-editor",ne);const ke=o`
  <button type="button"><selectedcontent></selectedcontent></button>
  <option value="">Default (neutral)</option>
  <option value="piano">Piano</option>
  <option value="guitar">Guitar</option>
  <option value="bass">Bass</option>
  <option value="trumpet">Trumpet</option>
  <option value="trombone">Trombone</option>
  <option value="tenor-sax">Tenor sax</option>
`;function Ut(){return o`
    <section id="document-menu" class="document-menu surface-popover nonprinting" popover="auto" aria-labelledby="document-menu-heading">
      <div class="document-menu-heading">
        <h2 id="document-menu-heading">Document</h2>
        <en-button id="close-document-menu" class="document-menu-close quiet-button" variant="ghost" popovertarget="document-menu" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
      </div>
      <div class="document-menu-content popover-body">
        <label class="field" for="project-title">Composition title<input id="project-title" name="project-title" type="text" value="" maxlength="240" placeholder="Untitled composition" autocomplete="off" />
        </label>
        <label class="field" for="project-composer">Composer<input id="project-composer" name="project-composer" type="text" value="" maxlength="160" placeholder="Composer" autocomplete="off" />
        </label>
        <label class="field" for="project-subtitle">Subtitle<input id="project-subtitle" name="project-subtitle" type="text" maxlength="240" placeholder="Optional performance note">
        </label>
        <en-button id="score-setup-trigger" variant="secondary" popovertarget="score-setup">${e(P,"Score setup…",{layout:"inline"})}</en-button>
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
        <en-button id="new-project" variant="secondary">${e(gt,"New composition",{layout:"inline"})}</en-button>
        <en-button id="open-project" variant="secondary">${e(yt,"Open project or musical HTML…",{layout:"inline"})}</en-button>
        <input id="project-file" type="file" accept=".json,.html,.htm,application/json,text/html" hidden="">
        <en-button id="save-project" variant="secondary" hidden="">${e(c,o`<span id="save-project-label">Save project</span>`,{layout:"inline"})}</en-button>
        <en-button id="save-project-as" variant="secondary" hidden="">${e(J,"Save project as…",{layout:"inline"})}</en-button>
        <en-button id="download-project" variant="secondary">${e(J,"Download project",{layout:"inline"})}</en-button>
        <en-button id="export-html" variant="secondary">${e(se,"Export musical HTML",{layout:"inline"})}</en-button>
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
  `}function Lt(){return o`
    <section id="score-setup" class="surface-popover score-setup nonprinting" popover="auto" aria-labelledby="score-setup-heading">
      <div class="popover-heading">
        <h2 id="score-setup-heading">Score setup</h2>
        <en-button id="close-score-setup" class="quiet-button" variant="ghost" popovertarget="score-setup" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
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
              <en-button id="discard-staff-draft" class="quiet-button" hidden="" variant="ghost">${e(h,o`<span id="discard-staff-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
              <en-button id="return-staff-draft" class="quiet-button" hidden="" variant="ghost">${e(p,o`<span id="return-staff-draft-label" data-control-label>Return to target</span>`)}</en-button>
              <en-button id="review-staff-draft" class="quiet-button" hidden="" variant="ghost">${e(X,"Review current changes")}</en-button>
            </div>
          </div>
          <div class="field-grid">
            <label class="field" for="staff-label">Staff label<input id="staff-label" name="staff-label" type="text" placeholder="Flute, piano upper…">
            </label>
            <label class="field" for="staff-instrument">Instrument<select id="staff-instrument" name="staff-instrument" class="author-select">
                ${ke}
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
                ${t({value:"treble",label:"Treble",icon:re})}
                ${t({value:"bass",label:"Bass",icon:Me})}
                ${t({value:"alto",label:"Alto",icon:U})}
                ${t({value:"tenor",label:"Tenor",icon:U})}
              </select>
            </label>
            <label class="field" for="staff-key">Initial key<input id="staff-key" name="staff-key" type="text" value="C">
            </label>
          </div>
          <p id="staff-notation-help" class="field-help">Rhythm uses one line; 3 roads uses three lines for higher, same, or lower than the previous main pitch. Both omit clef and key. Changing notation does not convert existing events. For pitched ↔ rhythm, use rhythmic slashes to preserve prescribed attacks; remove incompatible attached marks deliberately. 3 roads needs authored directions, not inferred pitches.</p>
          <div class="button-row">
            <en-button id="apply-staff" variant="secondary">${e(c,"Apply to current staff")}</en-button>
            <en-button id="add-staff" variant="secondary">${e(b,"Add new staff")}</en-button>
          </div>
          <div class="subsection">
            <div class="draft-notice">
              <p id="part-draft-status" class="draft-status" role="status" aria-live="polite"></p>
              <div class="draft-actions">
                <en-button id="discard-part-draft" class="quiet-button" hidden="" variant="ghost">${e(h,o`<span id="discard-part-draft-label" data-control-label>Discard &amp; reload</span>`)}</en-button>
                <en-button id="return-part-draft" class="quiet-button" hidden="" variant="ghost">${e(p,o`<span id="return-part-draft-label" data-control-label>Return to target</span>`)}</en-button>
                <en-button id="review-part-draft" class="quiet-button" hidden="" variant="ghost">${e(X,"Review current changes")}</en-button>
              </div>
            </div>
            <h3>Parts</h3>
            <div class="field-grid two-fields">
              <label class="field" for="part-label">Part name<input id="part-label" name="part-label" type="text" placeholder="Piano, rhythm section…">
              </label>
              <label class="field" for="part-instrument">Instrument<select id="part-instrument" name="part-instrument" class="author-select">
                  ${ke}
                </select>
              </label>
            </div>
            <fieldset class="plain-fieldset">
              <legend>Staves in this part</legend>
              <div id="part-staves" class="check-row"></div>
            </fieldset>
            <div class="button-row">
              <en-button id="add-part" class="primary-button" variant="primary">${e(b,"Create part")}</en-button>
              <en-button id="update-part" variant="secondary">${e(c,"Update selected part")}</en-button>
              <en-button id="remove-part" class="danger-button" variant="danger">${e(R,"Remove part")}</en-button>
            </div>
          </div>
        </section>
      </div>
    </section>
  `}function Ot(){return o`
    <section id="source-panel" class="surface-popover source-panel nonprinting" popover="auto" aria-labelledby="source-heading">
      <music-panel-frame>
        <div slot="header" class="popover-heading">
          <h2 id="source-heading">Musical HTML</h2>
          <en-button id="close-source" class="quiet-button" variant="ghost" popovertarget="source-panel" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
        </div>
        <div slot="body" class="source-content popover-body">
          <music-source-editor id="source-editor"></music-source-editor>
        </div>
      </music-panel-frame>
    </section>
  `}function Ht(){return o`
    <section id="location-panel" class="surface-popover location-panel nonprinting" popover="auto" aria-labelledby="location-heading">
      <div class="popover-heading">
        <h2 id="location-heading">Location & actions</h2>
        <en-button id="close-location" class="quiet-button" variant="ghost" popovertarget="location-panel" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
      </div>
      <div class="popover-body">
        <p id="location-context" class="target-context">Actions use the selected staff, bar, and voice.</p>
        <p class="field-help" id="entry-mode-reason" hidden>Your previous writing location was removed or changed. Choose Start writing here to use the location shown, or choose another staff, measure, or voice below.</p>
        <span id="entry-destination" class="entry-destination target-context" hidden></span>
        <span id="remaining-time" class="remaining-time" role="status"></span>
        <div class="local-action-grid">
          <en-button id="next-measure"  variant="secondary">${e(u,"Next measure")}</en-button>
          <en-button id="add-measure" class="quiet-button" variant="ghost">${e(b,o`<span id="add-measure-label" data-control-label>Add measure</span>`)}</en-button>
          <en-button id="add-chord-symbol" class="primary-button" variant="primary">${e(De,"Add chord symbol")}</en-button>
          <en-button id="start-entry-here"  variant="secondary">${e(D,"Start writing here")}</en-button>
          <en-button id="resume-entry" class="quiet-button" variant="ghost" hidden>${e(D,o`<span id="resume-entry-label" data-control-label>Resume writing</span>`)}</en-button>
          <en-button id="selection-review" class="quiet-button" variant="ghost" popovertarget="workspace-review" hidden>${e(X,"Review")}</en-button>
          <en-button id="continue-piece" hidden variant="secondary">${e(u,"Continue this piece…")}</en-button>
          <en-button id="return-to-selection" class="quiet-button" hidden variant="ghost">${e(p,"Return to selection")}</en-button>
          <en-button id="selection-review-history" class="quiet-button" variant="ghost" popovertarget="workspace-review" hidden>${e(Ie,"Review last editing problem")}</en-button>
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
  `}function Wt(){return o`
    <section id="entry-settings" class="surface-popover entry-settings nonprinting" popover="auto" aria-labelledby="entry-settings-heading">
      <div class="popover-heading">
        <h2 id="entry-settings-heading">New-note options</h2>
        <en-button id="close-entry-settings" class="quiet-button" variant="ghost" popovertarget="entry-settings" popovertargetaction="hide">${e(r,"Close")}</en-button>
      </div>
      <div class="popover-body">
        <p id="entry-options-help" class="field-help">These options belong to new music. Selecting or correcting an event leaves them unchanged.</p>
        <label class="field" for="event-kind">Event type<select id="event-kind" name="event-kind" class="author-select" >
            <button type="button"><selectedcontent></selectedcontent></button>
            ${t({value:"note",label:"Note",icon:d})}
            ${t({value:"chord",label:"Chord",icon:Te})}
            ${t({value:"rhythm",label:"Rhythm note (no pitch)",icon:d})}
            ${t({value:"road",label:"3 roads note",icon:Z})}
            ${t({value:"rest",label:"Rest",icon:ce})}
            ${t({value:"rhythmic-slash",label:"Rhythmic slash",icon:Z})}
            ${t({value:"slash",label:"Open slash",icon:Z})}
          </select>
        </label>
        <p id="entry-placement-help" class="field-help">Choose a value, then point at the staff to place a note, rest, or (in Chord mode) stack chord tones. Rest placement also works on rhythm and 3 roads staves. Insert or Enter uses the exact writing destination.</p>
        <label id="direction-field" class="field inline-road-direction" for="event-direction" hidden>Pitch direction<select id="event-direction" name="event-direction" class="author-select" aria-describedby="direction-help">
            <button type="button"><selectedcontent></selectedcontent></button>
            ${t({value:"higher",label:"Higher (top)",icon:z})}
            ${t({value:"same",label:"Same (middle)",icon:u,selected:!0})}
            ${t({value:"lower",label:"Lower (bottom)",icon:I})}
            ${w("same")}
          </select>
        </label>
        <div class="field-grid two-fields">
          <label id="pitch-field" class="field pitch-field" for="event-pitch">Pitch &amp; octave<input id="event-pitch" name="event-pitch" type="text" value="C4" spellcheck="false" autocomplete="off" aria-describedby="pitch-help event-alteration-status">
          </label>
          <label id="pitches-field" class="field pitches-field" for="event-pitches" hidden="">Chord pitches<input id="event-pitches" name="event-pitches" type="text" value="C4 E4 G4" spellcheck="false" autocomplete="off" aria-describedby="pitch-help">
          </label>
          <label id="event-alteration-field" class="field" for="event-alteration">Pitch alteration<select id="event-alteration" name="event-alteration" class="author-select" aria-describedby="pitch-help event-alteration-status">
              <button type="button"><selectedcontent></selectedcontent></button>
              ${t({value:"-2",label:"Double flat · −2 semitones",icon:Q})}
              ${t({value:"-1.5",label:"Three-quarter flat · −1.5 semitones",icon:K})}
              ${t({value:"-1",label:"Flat · −1 semitone",icon:E})}
              ${t({value:"-0.5",label:"Quarter flat · −0.5 semitone",icon:G})}
              ${t({value:"0",label:"Natural · 0 semitones",icon:M,selected:!0})}
              ${t({value:"0.5",label:"Quarter sharp · +0.5 semitone",icon:V})}
              ${t({value:"1",label:"Sharp · +1 semitone",icon:y})}
              ${t({value:"1.5",label:"Three-quarter sharp · +1.5 semitones",icon:_})}
              ${t({value:"2",label:"Double sharp · +2 semitones",icon:Y})}
              ${w("0")}
            </select>
          </label>
          <label class="field" for="insert-position">Position
            <select id="insert-position" name="insert-position" class="author-select" aria-describedby="position-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="after">After target</option>
              <option value="before">Before target</option>
              <option value="replace">Replace target</option>
            </select>
          </label>
        </div>
        <p id="event-alteration-status" class="field-help entry-alteration-status" role="status" aria-live="polite"></p>
        <p id="direction-help" class="field-help" hidden>Choose any starting pitch on Same (middle). Higher, same, and lower then refer to the previous main pitch in this voice, including across rests and barlines. Harmony and ornament notes do not change that reference. Tied continuations use Same (middle).</p>
        <p id="entry-keyboard-help" class="field-help">With the score focused in Write notes, Enter inserts the exact current recipe. A–G writes natural pitches on pitched staves; it does not keep the chosen alteration. Fields and buttons keep their normal keys.</p>
        <p id="pitch-help" class="field-help">Spell pitches explicitly: F4 is natural, F#4 sharp, Fqs4 quarter-sharp, Fqf4 quarter-flat. Use tqf or tqs for three-quarter tones.</p>
        <p id="position-help" class="field-help">On the staff, point to the target. Insert uses your writing destination, which can differ from the selected music.</p>
        <label id="slash-field" class="check-field" for="event-rhythmic" hidden="">
          <input id="event-rhythmic" name="event-rhythmic" type="checkbox"> Write the rhythm with stems</label>
        <label class="check-field" for="event-measure-rest">
          <input id="event-measure-rest" name="event-measure-rest" type="checkbox"> Full-measure rest, rather than a written duration</label>
        <details class="sub-disclosure"><summary>New-event engraving</summary>
          <div class="field-grid two-fields">
            <label class="field" for="event-accidental-display">Show accidental<select id="event-accidental-display" name="event-accidental-display" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="auto">When needed</option>
                <option value="always">Always</option>
                <option value="courtesy">Courtesy (parentheses)</option>
              </select>
              <span class="field-help">Changes the printed sign, not the pitch.</span>
            </label>
            <label class="field" for="event-stem">Stem<select id="event-stem" name="event-stem" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="auto">Automatic</option>
                <option value="up">Up</option>
                <option value="down">Down</option>
              </select>
            </label>
            <label class="field" for="event-beam">Beam<select id="event-beam" name="event-beam" class="author-select">
                <button type="button"><selectedcontent></selectedcontent></button>
                <option value="auto">Follow beat groups</option>
                <option value="start">Start beam</option>
                <option value="continue">Continue beam</option>
                <option value="end">End beam</option>
                <option value="none">No beam</option>
              </select>
            </label>
          </div>
        </details>
        <section class="subsection prepared-drag-options" aria-labelledby="entry-drag-heading">
          <h3 id="entry-drag-heading">Another way to place a note</h3>
          <p id="entry-drag-help" class="field-help">Prepare the drag handle, then drag it to a staff. It does not change the written value or infer an alteration. Escape or Done returns to ordinary writing.</p>
          <div class="button-row">
            <en-button id="prepare-entry-drag" aria-describedby="entry-drag-help" variant="secondary">${e(ze,o`<span data-control-label>Prepare note drag</span>`)}</en-button>
          </div>
        </section>
        <div class="subsection">
          <p class="field-help">Inserting notes continues into later bars automatically. Following notes move in order, and new measures are added when needed. One Undo restores the insertion and any moved music.</p>
        </div>
      </div>
    </section>
  `}function Bt(){return o`
    <section id="entry-value-chooser" class="surface-popover selection-chooser entry-value-chooser nonprinting" popover="auto" aria-labelledby="entry-value-heading" aria-describedby="entry-destination">
      <div class="popover-heading">
        <h2 id="entry-value-heading">Value for new notes</h2>
        <en-button id="close-entry-value" class="quiet-button" variant="ghost" popovertarget="entry-value-chooser" popovertargetaction="hide">${e(r,"Close")}</en-button>
      </div>
      <div class="popover-body">
        <div class="field-grid two-fields">
          <label class="field" for="event-duration">
            <span id="entry-value-field-label">Written value</span>
            <select id="event-duration" name="event-duration" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              ${t({value:"breve",label:"Breve",icon:$})}
              ${t({value:"whole",label:"Whole",icon:k})}
              ${t({value:"half",label:"Half",icon:x})}
              ${t({value:"quarter",label:"Quarter",icon:d,selected:!0})}
              ${t({value:"eighth",label:"Eighth",icon:S})}
              ${t({value:"sixteenth",label:"Sixteenth",icon:C})}
              ${t({value:"thirty-second",label:"32nd",icon:q})}
              ${t({value:"sixty-fourth",label:"64th",icon:A})}
              ${t({value:"128th",label:"128th",icon:T})}
              ${w("quarter")}
            </select>
          </label>
          <label class="field dots-field" for="event-dots">Dots
            <select id="event-dots" name="event-dots" class="author-select">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="0">None</option>
              <option value="1">1 dot</option>
              <option value="2">2 dots</option>
              <option value="3">3 dots</option>
            </select>
          </label>
        </div>
        <p id="entry-value-help" class="field-help">These choices affect the next event, not selected music. Full-measure rests follow the meter; an open slash uses a nominal span without prescribing attacks.</p>
      </div>
    </section>
  `}function jt(){return o`
    <section id="entry-direction-chooser" class="surface-popover selection-chooser entry-direction-chooser nonprinting" popover="auto" aria-labelledby="entry-direction-heading" aria-describedby="direction-help entry-destination">
      <div class="popover-heading">
        <h2 id="entry-direction-heading">Direction for the next note</h2>
        <en-button id="close-entry-direction" class="quiet-button" variant="ghost" popovertarget="entry-direction-chooser" popovertargetaction="hide">${e(r,"Close")}</en-button>
      </div>
      <div class="popover-body">
        <div class="entry-direction-choices" role="group" aria-label="Choose a relative pitch direction">
          <en-button id="entry-direction-higher" aria-pressed="false" data-direction="higher" variant="secondary">${e(z,"Higher (top)")}</en-button>
          <en-button id="entry-direction-same" aria-pressed="true" data-direction="same" variant="secondary">${e(u,"Same (middle)")}</en-button>
          <en-button id="entry-direction-lower" aria-pressed="false" data-direction="lower" variant="secondary">${e(I,"Lower (bottom)")}</en-button>
        </div>
        <p class="field-help">Relative to the previous main pitch in this voice, including across rests and barlines. A tied continuation stays Same.</p>
        <en-button id="entry-direction-options" class="quiet-button" variant="ghost" popovertarget="entry-settings">${e(P,"Other note options…")}</en-button>
      </div>
    </section>
  `}function Qt(){return o`
    <section id="selection-value-chooser" class="surface-popover selection-chooser nonprinting" popover="auto" aria-labelledby="selection-value-heading" aria-describedby="selection-controls-context">
      <div class="popover-heading">
        <h2 id="selection-value-heading">Written value</h2>
        <en-button id="close-selection-value" class="quiet-button" variant="ghost" popovertarget="selection-value-chooser" popovertargetaction="hide">${e(r,"Close")}</en-button>
      </div>
      <div class="popover-body">
        <div class="field-grid two-fields">
          <label class="field" for="selection-duration">Note value<select id="selection-duration" name="selection-duration" class="author-select" aria-describedby="selection-rhythm-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              ${t({value:"breve",label:"Breve",icon:$})}
              ${t({value:"whole",label:"Whole",icon:k})}
              ${t({value:"half",label:"Half",icon:x})}
              ${t({value:"quarter",label:"Quarter",icon:d})}
              ${t({value:"eighth",label:"Eighth",icon:S})}
              ${t({value:"sixteenth",label:"Sixteenth",icon:C})}
              ${t({value:"thirty-second",label:"32nd",icon:q})}
              ${t({value:"sixty-fourth",label:"64th",icon:A})}
              ${t({value:"128th",label:"128th",icon:T})}
            </select>
          </label>
          <label class="field" for="selection-dots">Dots<select id="selection-dots" name="selection-dots" class="author-select" aria-describedby="selection-rhythm-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              <option value="0">None</option>
              <option value="1">1 dot</option>
              <option value="2">2 dots</option>
              <option value="3">3 dots</option>
            </select>
          </label>
        </div>
        <p id="selection-rhythm-help" class="field-help">Written values and augmentation dots retain their separate meanings. Changing one preserves the other and the next-entry recipe.</p>
        <p id="selection-value-error" class="selection-chooser-error" role="alert" tabindex="-1" hidden></p>
        <p class="field-help">Changes apply immediately. Undo restores each accepted change.</p>
      </div>
    </section>
  `}function Kt(){return o`
    <section id="selection-pitch-chooser" class="surface-popover selection-chooser nonprinting" popover="auto" aria-labelledby="selection-pitch-heading" aria-describedby="selection-controls-context">
      <div class="popover-heading">
        <h2 id="selection-pitch-heading">Pitch &amp; direction</h2>
        <en-button id="close-selection-pitch" class="quiet-button" variant="ghost" popovertarget="selection-pitch-chooser" popovertargetaction="hide">${e(r,"Close")}</en-button>
      </div>
      <div class="popover-body">
        <div class="field-grid two-fields selection-pitch-components">
          <label id="selection-note-step-field" class="field" for="selection-note-step" hidden>Pitch letter<select id="selection-note-step" name="selection-note-step" class="author-select" aria-describedby="selection-pitch-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="C">C</option>
              <option value="D">D</option>
              <option value="E">E</option>
              <option value="F">F</option>
              <option value="G">G</option>
              <option value="A">A</option>
              <option value="B">B</option>
            </select>
          </label>
          <label id="selection-note-octave-field" class="field" for="selection-note-octave" hidden>Octave<select id="selection-note-octave" name="selection-note-octave" class="author-select" aria-describedby="selection-pitch-help" .value=${"4"}>
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="-1">-1</option>
              <option value="0">0</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4" selected>4</option>
              <option value="5">5</option>
              <option value="6">6</option>
              <option value="7">7</option>
              <option value="8">8</option>
              <option value="9">9</option>
            </select>
          </label>
        </div>
        <div id="selection-chooser-accidentals" role="group" aria-label="Set absolute accidental" aria-describedby="selection-pitch-help" hidden>
          <en-button id="selection-chooser-flat" aria-pressed="false" variant="secondary">${e(E,"Flat")}</en-button>
          <en-button id="selection-chooser-natural" aria-pressed="false" variant="secondary">${e(M,"Natural")}</en-button>
          <en-button id="selection-chooser-sharp" aria-pressed="false" variant="secondary">${e(y,"Sharp")}</en-button>
        </div>
        <div class="field-grid">
          <label id="selection-alteration-field" class="field" for="selection-alteration">Absolute alteration<select id="selection-alteration" name="selection-alteration" class="author-select" aria-describedby="selection-pitch-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              ${t({value:"-2",label:"Double flat · −2 semitones",icon:Q})}
              ${t({value:"-1.5",label:"Three-quarter flat · −1.5 semitones",icon:K})}
              ${t({value:"-1",label:"Flat · −1 semitone",icon:E})}
              ${t({value:"-0.5",label:"Quarter flat · −0.5 semitone",icon:G})}
              ${t({value:"0",label:"Natural · 0 semitones",icon:M})}
              ${t({value:"0.5",label:"Quarter sharp · +0.5 semitone",icon:V})}
              ${t({value:"1",label:"Sharp · +1 semitone",icon:y})}
              ${t({value:"1.5",label:"Three-quarter sharp · +1.5 semitones",icon:_})}
              ${t({value:"2",label:"Double sharp · +2 semitones",icon:Y})}
            </select>
          </label>
          <div id="selection-direction-field" class="field">
            <label class="field-label" for="selection-direction">Relative pitch direction</label>
            <div class="entry-direction-choices" role="group" aria-label="Choose a relative pitch direction" aria-describedby="selection-pitch-help">
              <en-button id="selection-direction-higher" aria-pressed="false" data-direction="higher" variant="secondary">${e(z,"Higher (top)")}</en-button>
              <en-button id="selection-direction-same" aria-pressed="false" data-direction="same" variant="secondary">${e(u,"Same (middle)")}</en-button>
              <en-button id="selection-direction-lower" aria-pressed="false" data-direction="lower" variant="secondary">${e(I,"Lower (bottom)")}</en-button>
            </div>
            <select id="selection-direction" name="selection-direction" class="author-select visually-hidden" aria-describedby="selection-pitch-help" tabindex="-1">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              <option value="higher">Higher (top)</option>
              <option value="same">Same (middle)</option>
              <option value="lower">Lower (bottom)</option>
            </select>
          </div>
        </div>
        <div id="selection-chord-stack" class="field" hidden>
          <span class="field-label">Stack chord tone</span>
          <div class="entry-direction-choices" role="group" aria-label="Stack a chord tone above this note" aria-describedby="selection-pitch-help">
            <en-button id="selection-stack-3rd" variant="secondary">+3rd</en-button>
            <en-button id="selection-stack-5th" variant="secondary">+5th</en-button>
            <en-button id="selection-stack-8ve" variant="secondary">+8ve</en-button>
          </div>
        </div>
        <p id="selection-pitch-help" class="field-help">Alterations are relative to the natural letter, not increments. Road directions refer to this voice’s previous main pitch.</p>
        <p id="selection-pitch-error" class="selection-chooser-error" role="alert" tabindex="-1" hidden></p>
        <p class="field-help">Changes apply immediately. Undo restores each accepted change.</p>
      </div>
    </section>
  `}function Gt(){return o`
    <section id="selection-shared-chooser" class="surface-popover selection-chooser nonprinting" popover="auto" aria-labelledby="selection-shared-heading" aria-describedby="selection-controls-context">
      <div class="popover-heading">
        <h2 id="selection-shared-heading">Shared properties</h2>
        <en-button id="close-selection-shared" class="quiet-button" variant="ghost" popovertarget="selection-shared-chooser" popovertargetaction="hide">${e(r,"Close")}</en-button>
      </div>
      <div class="popover-body">
        <div class="field-grid two-fields">
          <label class="field" for="selection-shared-duration">Note value<select id="selection-shared-duration" name="selection-shared-duration" class="author-select" aria-describedby="selection-shared-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              ${t({value:"breve",label:"Breve",icon:$})}
              ${t({value:"whole",label:"Whole",icon:k})}
              ${t({value:"half",label:"Half",icon:x})}
              ${t({value:"quarter",label:"Quarter",icon:d})}
              ${t({value:"eighth",label:"Eighth",icon:S})}
              ${t({value:"sixteenth",label:"Sixteenth",icon:C})}
              ${t({value:"thirty-second",label:"32nd",icon:q})}
              ${t({value:"sixty-fourth",label:"64th",icon:A})}
              ${t({value:"128th",label:"128th",icon:T})}
            </select>
          </label>
          <label class="field" for="selection-shared-dots">Dots<select id="selection-shared-dots" name="selection-shared-dots" class="author-select" aria-describedby="selection-shared-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              <option value="0">None</option>
              <option value="1">1 dot</option>
              <option value="2">2 dots</option>
              <option value="3">3 dots</option>
            </select>
          </label>
          <label class="field" for="selection-stem">Stem policy<select id="selection-stem" name="selection-stem" class="author-select" aria-describedby="selection-shared-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              <option value="auto">Automatic</option>
              <option value="up">Up</option>
              <option value="down">Down</option>
            </select>
          </label>
          <label class="field" for="selection-accidental-display">Show accidental<select id="selection-accidental-display" name="selection-accidental-display" class="author-select" aria-describedby="selection-shared-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              <option value="auto">When needed</option>
              <option value="always">Always</option>
              <option value="courtesy">Courtesy (parentheses)</option>
            </select>
          </label>
          <label class="field" for="selection-shared-alteration">Absolute alteration<select id="selection-shared-alteration" name="selection-shared-alteration" class="author-select" aria-describedby="selection-shared-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Mixed</option>
              ${t({value:"-2",label:"Double flat · −2 semitones",icon:Q})}
              ${t({value:"-1.5",label:"Three-quarter flat · −1.5 semitones",icon:K})}
              ${t({value:"-1",label:"Flat · −1 semitone",icon:E})}
              ${t({value:"-0.5",label:"Quarter flat · −0.5 semitone",icon:G})}
              ${t({value:"0",label:"Natural · 0 semitones",icon:M})}
              ${t({value:"0.5",label:"Quarter sharp · +0.5 semitone",icon:V})}
              ${t({value:"1",label:"Sharp · +1 semitone",icon:y})}
              ${t({value:"1.5",label:"Three-quarter sharp · +1.5 semitones",icon:_})}
              ${t({value:"2",label:"Double sharp · +2 semitones",icon:Y})}
            </select>
          </label>
        </div>
        <p id="selection-shared-help" class="field-help">Mixed means the selected events differ. An eligible change applies to the exact selection in one Undo, or changes nothing.</p>
        <div class="subsection">
          <h3>Articulation presence</h3>
          <label class="field" for="selection-articulation">Articulation<select id="selection-articulation" name="selection-articulation" class="author-select" aria-describedby="selection-shared-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              ${t({value:"accent",label:"Accent",icon:j})}
              ${t({value:"staccato",label:"Staccato",icon:wt})}
              ${t({value:"tenuto",label:"Tenuto",icon:$t})}
              ${t({value:"marcato",label:"Marcato",icon:kt})}
              ${t({value:"staccatissimo",label:"Staccatissimo",icon:xt})}
              ${t({value:"fermata",label:"Fermata",icon:St})}
            </select>
          </label>
          <div class="button-row">
            <en-button id="selection-add-articulation" variant="secondary">${e(b,o`<span data-control-label>Add to selection</span>`)}</en-button>
            <en-button id="selection-remove-articulation" variant="secondary">${e(Ct,o`<span data-control-label>Remove from selection</span>`)}</en-button>
          </div>
          <p class="field-help">Add only missing marks; preserve existing identities. Placement follows the drawn stem automatically.</p>
        </div>
        <p id="selection-shared-error" class="selection-chooser-error" role="alert" tabindex="-1" hidden></p>
        <p class="field-help">Changes apply immediately. Undo restores each accepted change.</p>
      </div>
    </section>
  `}function Vt(){return o`
    <section id="note-editor" class="note-editor nonprinting" popover="auto" aria-labelledby="note-editor-heading" aria-describedby="note-editor-context" hidden>
      <div class="note-editor-heading">
        <h2 id="note-editor-heading">Edit note</h2>
        <en-button id="close-note-editor" class="quiet-button" variant="ghost" popovertarget="note-editor" popovertargetaction="hide">${e(r,"Close")}</en-button>
      </div>
      <div class="note-editor-body">
        <p id="note-editor-context" class="note-editor-context">Select a note on the staff.</p>
        <label id="note-direction-field" class="field" for="note-direction" hidden>Pitch direction<select id="note-direction" name="note-direction" class="author-select" aria-describedby="note-direction-help">
            <button type="button"><selectedcontent></selectedcontent></button>
            ${t({value:"higher",label:"Higher (top)",icon:z})}
            ${t({value:"same",label:"Same (middle)",icon:u,selected:!0})}
            ${t({value:"lower",label:"Lower (bottom)",icon:I})}
            ${w("same")}
          </select>
        </label>
        <div class="note-rhythm-fields">
          <label class="field" for="note-duration">Note value<select id="note-duration" name="note-duration" class="author-select" aria-describedby="note-rhythm-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              ${t({value:"breve",label:"Breve",icon:$})}
              ${t({value:"whole",label:"Whole",icon:k})}
              ${t({value:"half",label:"Half",icon:x})}
              ${t({value:"quarter",label:"Quarter",icon:d})}
              ${t({value:"eighth",label:"Eighth",icon:S})}
              ${t({value:"sixteenth",label:"Sixteenth",icon:C})}
              ${t({value:"thirty-second",label:"32nd",icon:q})}
              ${t({value:"sixty-fourth",label:"64th",icon:A})}
              ${t({value:"128th",label:"128th",icon:T})}
            </select>
          </label>
          <label class="field" for="note-dots">Dots<select id="note-dots" name="note-dots" class="author-select" aria-describedby="note-rhythm-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="0">None</option>
              <option value="1">1 dot</option>
              <option value="2">2 dots</option>
              <option value="3">3 dots</option>
            </select>
          </label>
        </div>
        <div id="note-pitch-controls" class="note-pitch-controls">
          <fieldset class="note-accidentals" aria-describedby="note-accidental-help">
            <legend>Set accidental</legend>
            <div class="accidental-choices">
              <en-button id="note-double-flat" aria-pressed="false" variant="secondary">${e(Q,o`<span>Double flat</span>`)}</en-button>
              <en-button id="note-flat" aria-pressed="false" variant="secondary">${e(E,o`<span>Flat</span>`)}</en-button>
              <en-button id="note-natural" aria-pressed="false" variant="secondary">${e(M,o`<span>Natural</span>`)}</en-button>
              <en-button id="note-sharp" aria-pressed="false" variant="secondary">${e(y,o`<span>Sharp</span>`)}</en-button>
              <en-button id="note-double-sharp" aria-pressed="false" variant="secondary">${e(Y,o`<span>Double sharp</span>`)}</en-button>
            </div>
          </fieldset>
          <label class="field" for="note-microtone">Quarter-tone accidental<select id="note-microtone" name="note-microtone" class="author-select" aria-describedby="note-accidental-help">
              <button type="button"><selectedcontent></selectedcontent></button>
              <option value="">Choose a quarter-tone alteration…</option>
              ${t({value:"-1.5",label:"Three-quarter flat · −1.5 semitones",icon:K})}
              ${t({value:"-0.5",label:"Quarter flat · −0.5 semitone",icon:G})}
              ${t({value:"0.5",label:"Quarter sharp · +0.5 semitone",icon:V})}
              ${t({value:"1.5",label:"Three-quarter sharp · +1.5 semitones",icon:_})}
            </select>
          </label>
          <p id="note-accidental-help" class="field-help">Sets the spelling; the printed sign follows the key and engraving settings.</p>
        </div>
        <p id="note-editor-error" class="note-editor-error" role="alert" hidden=""></p>
        <p id="note-editor-feedback" class="note-editor-feedback" role="status" aria-live="polite" aria-atomic="true"></p>
        <div class="note-editor-routes">
          <en-button id="note-attached-marks" variant="secondary">${e(j,o`<span data-control-label>Attached marks…</span>`)}</en-button>
          <en-button id="note-advanced-edit" class="quiet-button" variant="ghost">${e(P,o`<span data-control-label>Advanced properties…</span>`)}</en-button>
        </div>
        <p id="note-direction-help" class="field-help" hidden>Higher, same, and lower refer to this voice’s previous main pitch. Tied continuations stay on Same. Direction changes preserve written rhythm and attached marks.</p>
        <p id="note-rhythm-help" class="field-help">Written values move following notes within this voice. No rests are added automatically.</p>
      </div>
      <div class="note-editor-footer">
        <en-button id="note-editor-undo" disabled="" variant="secondary">${e(p,"Undo change")}</en-button>
        <p class="field-help">Changes apply immediately.<br>Undo restores each change.</p>
      </div>
    </section>
  `}function _t(){return o`
    <dialog id="author-confirmation" class="author-confirmation nonprinting" aria-labelledby="author-confirmation-title" aria-describedby="author-confirmation-message">
      <div class="confirmation-heading">
        <h2 id="author-confirmation-title">Review this change</h2>
      </div>
      <div class="confirmation-body">
        <p id="author-confirmation-message"></p>
        <p id="author-confirmation-status" role="alert" hidden></p>
      </div>
      <div class="confirmation-actions">
        <en-button id="author-confirmation-cancel" class="quiet-button" variant="ghost">${e(r,o`<span id="author-confirmation-cancel-label" data-control-label>Cancel</span>`)}</en-button>
        <en-button id="author-confirmation-confirm" class="primary-button" variant="primary">${e(c,o`<span id="author-confirmation-confirm-label" data-control-label>Confirm</span>`)}</en-button>
      </div>
    </dialog>
  `}function Yt(){return o`
    <section id="workspace-review" class="surface-popover workspace-review nonprinting" popover="auto" aria-labelledby="workspace-review-heading">
      <div class="popover-heading">
        <h2 id="workspace-review-heading">Workspace review</h2>
        <en-button id="close-workspace-review" class="quiet-button" variant="ghost" popovertarget="workspace-review" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
      </div>
      <div class="popover-body">
        <div id="workspace-notices" class="workspace-notices nonprinting">
          <div class="workspace-notice-summary">
            <div id="source-draft-notice" class="source-draft-notice" hidden>Source unapplied · editing and printing paused.</div>
            <div id="inspector-draft-status" class="inspector-draft-status"></div>
            <div id="workspace-review-summary" class="workspace-review-summary" hidden></div>
          </div>
        </div>
        <div id="author-status" class="author-status nonprinting"></div>
        <p id="workspace-recovery-detail" class="workspace-recovery-detail" hidden></p>
        <en-button id="review-download-project" class="primary-button" hidden variant="primary">${e(J,"Download project")}</en-button>
        <section id="notation-review" aria-labelledby="notation-review-heading" hidden>
          <h3 id="notation-review-heading">Notation notices</h3>
          <ul id="notation-review-list"></ul>
        </section>
        <p id="pointer-status" class="pointer-status selection-feedback"></p>
        <p id="selection-controls-feedback" class="visually-hidden"></p>
        <p id="selection-controls-error" class="selection-feedback selection-error" hidden></p>
        <div id="author-errors" class="author-errors" tabindex="0" aria-label="Editing problem" hidden></div>
        <div class="button-row review-actions">
          <en-button id="review-source" variant="secondary" popovertarget="source-panel" hidden>${e(se,"Review Source")}</en-button>
          <en-button id="review-drafts" hidden variant="secondary">${e(Ie,o`<span id="review-drafts-label" data-control-label>Review unsaved forms</span>`)}</en-button>
          <en-button id="review-incompatible-mark" hidden variant="secondary">${e(D,o`<span id="review-incompatible-mark-label" data-control-label>Edit attached mark…</span>`)}</en-button>
        </div>
      </div>
    </section>
  `}function Zt(){return o`
    <section id="continuation-review" class="surface-popover confirmation-popover nonprinting" popover="auto" role="dialog" aria-labelledby="continuation-review-heading">
      <div class="popover-heading">
        <h2 id="continuation-review-heading">Continue this piece</h2>
        <en-button id="close-continuation-review" class="quiet-button" variant="ghost" popovertarget="continuation-review" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
      </div>
      <div class="popover-body">
        <p id="continuation-review-context" class="target-context"></p>
        <p class="field-help">Review the named staves and ending before changing it. The whole action has one Undo.</p>
        <en-button id="confirm-continue-piece" class="primary-button" variant="primary">${e(c,"Change final barlines and insert")}</en-button>
      </div>
    </section>
  `}function Jt(){return o`
    <section id="pointer-recovery" class="surface-popover confirmation-popover nonprinting" popover="auto" role="dialog" aria-labelledby="pointer-recovery-heading">
      <div class="popover-heading">
        <h2 id="pointer-recovery-heading">Place in a new measure</h2>
        <en-button id="close-pointer-recovery" class="quiet-button" variant="ghost" popovertarget="pointer-recovery" popovertargetaction="hide">${e(r,"Close",{layout:"inline"})}</en-button>
      </div>
      <div class="popover-body">
        <p id="pointer-recovery-context" class="target-context"></p>
        <p class="field-help">The earlier gesture changed nothing. This confirms a new destination.</p>
        <en-button id="confirm-pointer-recovery" class="primary-button" variant="primary">${e(b,o`<span id="confirm-pointer-recovery-label" data-control-label>Add measure and place note</span>`)}</en-button>
      </div>
    </section>
  `}const be=class be extends m{constructor(){super(...arguments),this.toasts=new Map,this.timers=new Map}connectedCallback(){super.connectedCallback(),this.hidden=this.toasts.size===0}show(a){const n=this.timers.get(a.id);n!==void 0&&(clearTimeout(n),this.timers.delete(a.id));const s={...a,variant:a.variant??"info",announcement:a.announcement??(a.variant==="danger"?"assertive":"polite"),dismissible:a.dismissible??!0};this.toasts.set(a.id,s),this.hidden=!1,a.autoDismissMs&&a.autoDismissMs>0&&this.timers.set(a.id,setTimeout(()=>this.dismiss(a.id),a.autoDismissMs)),this.requestUpdate()}dismiss(a){const n=this.timers.get(a);n!==void 0&&(clearTimeout(n),this.timers.delete(a)),this.toasts.delete(a)&&(this.hidden=this.toasts.size===0,this.requestUpdate())}clearScope(a){let n=!1;for(const[s,l]of this.toasts)if(l.scope===a){const v=this.timers.get(s);v!==void 0&&(clearTimeout(v),this.timers.delete(s)),this.toasts.delete(s),n=!0}n&&(this.hidden=this.toasts.size===0,this.requestUpdate())}has(a){return this.toasts.has(a)}disconnectedCallback(){super.disconnectedCallback();for(const a of this.timers.values())clearTimeout(a);this.timers.clear()}render(){const a=[...this.toasts.values()];return a.length?o`
      ${a.map(n=>o`
        <en-alert
          data-toast-id=${n.id}
          data-variant=${n.variant}
          variant=${n.variant}
          announcement=${n.announcement}
          open
        >
          <div class="toast-body">
            <span class="toast-message">${n.message}</span>
            ${n.actions?.length||n.dismissible?o`
              <div class="toast-actions">
                ${(n.actions??[]).map(s=>o`
                  <en-button
                    id=${s.id??""}
                    variant=${s.variant??"secondary"}
                    @click=${s.onClick}
                  >${s.label}</en-button>
                `)}
                ${n.dismissible?o`
                  <en-button
                    variant="ghost"
                    aria-label="Dismiss message"
                    @click=${()=>this.dismiss(n.id)}
                  >Dismiss</en-button>
                `:""}
              </div>
            `:""}
          </div>
        </en-alert>
      `)}
    `:o``}};be.styles=g`
    :host {
      position: fixed;
      left: calc(16px + var(--music-ui-safe-left, 0px));
      bottom: calc(var(--author-dock-height, 76px) + 12px + var(--music-ui-safe-bottom, 0px));
      z-index: 35;
      display: flex;
      flex-direction: column;
      gap: 8px;
      width: min(440px, calc(100vw - 32px - var(--music-ui-safe-left, 0px) - var(--music-ui-safe-right, 0px)));
      max-width: 100%;
      pointer-events: none;
    }
    :host([hidden]) { display: none !important; }
    en-alert {
      pointer-events: auto;
      display: block;
      box-shadow: 0 10px 28px rgba(20, 28, 36, 0.16), 0 2px 6px rgba(20, 28, 36, 0.08);
      border-radius: 10px;
    }
    en-alert[data-variant='warning'] {
      --en-alert-background: var(--author-warning-surface, #fff5df);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-ink, #20252b);
    }
    en-alert[data-variant='danger'] {
      --en-alert-background: var(--author-error-surface, #fff0f1);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-error, #a32934);
    }
    en-alert[data-variant='info'], en-alert[data-variant='success'] {
      --en-alert-background: var(--paper, #fff);
      --en-alert-border-color: var(--author-divider, #d8dde3);
      --en-alert-color: var(--author-ink, #20252b);
    }
    .toast-body {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 8px 12px;
      width: 100%;
    }
    .toast-message {
      flex: 1 1 200px;
      font-size: 0.85rem;
      line-height: 1.4;
    }
    .toast-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .toast-actions en-button::part(control) {
      font-size: 0.8rem;
      padding: 5px 10px;
      min-height: 30px;
    }
    @media print { :host { display: none !important; } }
  `;let ie=be;customElements.get("music-toast-region")||customElements.define("music-toast-region",ie);function na(i=document){return i.getElementById("author-toast-region")}const xe="music-workspace-frame, music-panel-frame, music-view-switch, music-score-viewport, music-source-editor, music-toggle-button-group";function Xt(i="write"){return o`
    ${qt(i)}
    <music-update-banner class="nonprinting"></music-update-banner>
    <main class="author-workspace">
      <music-workspace-frame id="author-workbench" class="author-workbench" .mode=${i} tools-presentation="closed">
        ${Pt()}
        ${It()}
        ${Tt()}
        ${At()}
        ${Ft()}
      </music-workspace-frame>
      <div id="page-host" class="page-host" aria-label="Physical page preview" hidden></div>
      ${Rt()}
    </main>
    <music-toast-region id="author-toast-region" class="nonprinting"></music-toast-region>
    ${_t()}
    ${Yt()}
    ${Ut()}
    ${Ht()}
    ${Wt()}
    ${Bt()}
    ${jt()}
    ${Lt()}
    ${Ot()}
    ${Qt()}
    ${Kt()}
    ${Gt()}
    ${Vt()}
    ${Zt()}
    ${Jt()}
  `}const ve=class ve extends m{constructor(){super(...arguments),this.mode=new We(this,()=>this.viewState?.signals.mode.get()??"write")}createRenderRoot(){return this}willUpdate(a){a.has("viewState")&&this.mode.refresh()}render(){return Xt(this.mode.value)}async getUpdateComplete(){const a=await super.getUpdateComplete();return await Promise.all([...this.querySelectorAll(xe)].map(n=>n.updateComplete)),a}mount(){this.performUpdate();for(const a of this.querySelectorAll(xe))a.mount();for(const a of this.querySelectorAll("en-button"))a.performUpdate()}};ve.properties={viewState:{attribute:!1}};let O=ve;function ia(i=document.body){customElements.get("music-author-shell")||customElements.define("music-author-shell",O);const a=i.querySelector("music-author-shell");let n;return a instanceof O?n=a:(n=document.createElement("music-author-shell"),a?a.replaceWith(n):i.prepend(n)),n.mount(),n}const Se=new WeakSet;function sa(i,a){Se.has(i)||(i.replaceChildren(),Se.add(i)),qe(N(a,n=>JSON.stringify([n.code,n.sourceId,n.measureId,n.message]),n=>o`
    <li data-source-id=${n.sourceId} data-diagnostic-code=${n.code}>${n.message} [${n.sourceId}]</li>
  `),i)}export{oa as a,na as g,ia as m,sa as r};
