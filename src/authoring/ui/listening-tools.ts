import { phX } from '../../ui/icons/phosphor.js';
import { html } from 'lit';
import type { TemplateResult } from 'lit';
import { buttonContent } from '../../ui/button-content.js';

export function listeningTools(): TemplateResult {
  return html`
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
          <en-button id="close-listen-parts" class="quiet-button" variant="ghost" popovertarget="listen-parts-panel" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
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
          <en-button id="close-listen-details" class="quiet-button" variant="ghost" popovertarget="listen-details-panel" popovertargetaction="hide">${buttonContent(phX, 'Close', { layout: 'inline' })}</en-button>
        </div>
        <div class="popover-body">
          <p id="listen-tempo-help">Tempo changes keep their proportions. Without a written tempo, playback starts at 80 BPM. Tempo controls affect playback only.</p>
          <p>Plays the current score or selected part using per-instrument Web Audio synthesis. Turn on Metronome or mute individual parts in Parts to practice along. WAV downloads contain the same audio. Built-in playback stays in this browser; selecting a local endpoint sends Three Roads score context to the configured URL only when you click Prepare.</p>
        </div>
      </section>
    </section>
  `;
}
