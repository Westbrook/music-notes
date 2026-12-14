import type { InstrumentId } from '../model/types.js';
import type { PlaybackNote, PlaybackPlan } from './playback-plan.js';

const SAMPLE_RATE = 44100;

interface SynthVoiceContext {
  readonly context: OfflineAudioContext;
  readonly waves: Map<string, PeriodicWave>;
  readonly noiseBuffer: AudioBuffer;
  readonly destination: AudioNode;
}

function getWave(ctx: SynthVoiceContext, key: string, harmonics: readonly number[]): PeriodicWave {
  let wave = ctx.waves.get(key);
  if (!wave) {
    const real = new Float32Array(harmonics.length + 1);
    const imag = new Float32Array(harmonics.length + 1);
    for (let i = 0; i < harmonics.length; i++) imag[i + 1] = harmonics[i];
    wave = ctx.context.createPeriodicWave(real, imag);
    ctx.waves.set(key, wave);
  }
  return wave;
}

/** Deterministic noise buffer for short hammer/pick/breath transients and room reverb. */
function createNoiseBuffer(context: OfflineAudioContext, durationSeconds: number, seed = 0x51a7f3): AudioBuffer {
  const length = Math.max(1, Math.ceil(durationSeconds * context.sampleRate));
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let state = seed >>> 0;
  for (let i = 0; i < length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    data[i] = (state / 0xffffffff) * 2 - 1;
  }
  return buffer;
}

function createRoomImpulse(context: OfflineAudioContext): AudioBuffer {
  const length = Math.ceil(0.38 * context.sampleRate);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  let state = 0x13579bdf;
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const white = (state / 0xffffffff) * 2 - 1;
      const t = i / length;
      data[i] = white * (1 - t) ** 2.6 * 0.28;
    }
  }
  return buffer;
}

function addTransientBurst(
  ctx: SynthVoiceContext,
  start: number,
  duration: number,
  centerHz: number,
  q: number,
  level: number,
  target: AudioNode,
): void {
  const noise = ctx.context.createBufferSource();
  noise.buffer = ctx.noiseBuffer;
  const filter = ctx.context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(Math.min(10000, Math.max(120, centerHz)), start);
  filter.Q.setValueAtTime(q, start);
  const env = ctx.context.createGain();
  env.gain.setValueAtTime(0.0001, start);
  env.gain.linearRampToValueAtTime(level, start + Math.min(0.004, duration * 0.25));
  env.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  noise.connect(filter);
  filter.connect(env);
  env.connect(target);
  noise.start(start);
  noise.stop(start + duration + 0.005);
}

function addVibrato(
  context: OfflineAudioContext,
  oscillator: OscillatorNode,
  start: number,
  end: number,
  rateHz: number,
  depthCents: number,
  delaySeconds = 0.22,
): void {
  if (end - start <= delaySeconds + 0.08) return;
  const lfo = context.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(rateHz, start);
  const depth = context.createGain();
  depth.gain.setValueAtTime(0, start);
  depth.gain.setValueAtTime(0, start + delaySeconds);
  depth.gain.linearRampToValueAtTime(depthCents, Math.min(end, start + delaySeconds + 0.18));
  lfo.connect(depth);
  depth.connect(oscillator.detune);
  lfo.start(start + delaySeconds);
  lfo.stop(end + 0.08);
}

function schedulePiano(ctx: SynthVoiceContext, note: PlaybackNote, target: AudioNode): void {
  const { context } = ctx;
  const wave = getWave(ctx, 'piano', [1, 0.42, 0.24, 0.14, 0.09, 0.06, 0.04, 0.025, 0.015, 0.01]);
  const length = Math.max(0.05, note.end - note.start);
  const release = Math.min(0.24, Math.max(0.09, 140 / Math.max(80, note.frequency)));
  // Higher register decays faster, like acoustic piano strings.
  const decayTau = Math.max(0.35, Math.min(2.6, 520 / Math.max(110, note.frequency)));

  // Slight unison detune for rich acoustic string body.
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  const peakCutoff = Math.min(9000, note.frequency * (5.5 + note.gain * 4.5));
  const sustainCutoff = Math.min(3400, note.frequency * 2.8);
  filter.frequency.setValueAtTime(peakCutoff, note.start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(180, sustainCutoff), note.start + Math.min(length, 0.45));
  filter.Q.value = 0.7;

  const env = context.createGain();
  env.gain.setValueAtTime(0.0001, note.start);
  env.gain.linearRampToValueAtTime(note.gain * 0.95, note.start + 0.006);
  env.gain.setTargetAtTime(note.gain * 0.08, note.start + 0.01, decayTau);
  env.gain.setValueAtTime(Math.max(0.0001, note.gain * 0.95 * Math.exp(-length / decayTau)), note.end);
  env.gain.exponentialRampToValueAtTime(0.0001, note.end + release);

  for (const detune of [-2.2, 2.2]) {
    const osc = context.createOscillator();
    osc.setPeriodicWave(wave);
    osc.frequency.setValueAtTime(note.frequency, note.start);
    osc.detune.setValueAtTime(detune, note.start);
    const partialGain = context.createGain();
    partialGain.gain.value = 0.52;
    osc.connect(partialGain);
    partialGain.connect(filter);
    osc.start(note.start);
    osc.stop(note.end + release + 0.02);
  }
  addTransientBurst(ctx, note.start, 0.018, note.frequency * 4.5, 1.4, note.gain * 0.12, filter);
  filter.connect(env);
  env.connect(target);
}

function scheduleGuitar(ctx: SynthVoiceContext, note: PlaybackNote, target: AudioNode): void {
  const { context } = ctx;
  const wave = getWave(ctx, 'guitar', [1, 0.65, 0.48, 0.34, 0.22, 0.16, 0.11, 0.07, 0.05, 0.03, 0.02]);
  const length = Math.max(0.05, note.end - note.start);
  const ring = Math.min(0.32, Math.max(0.12, 110 / Math.max(80, note.frequency)));
  const decayTau = Math.max(0.32, Math.min(1.9, 360 / Math.max(90, note.frequency)));

  const osc = context.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(note.frequency, note.start);

  // Pluck starts bright and rapidly mellows into warm woody resonance.
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(8200, note.frequency * 11), note.start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(240, Math.min(2600, note.frequency * 3.1)), note.start + Math.min(0.28, length));
  filter.Q.value = 1.1;

  const body = context.createBiquadFilter();
  body.type = 'peaking';
  body.frequency.value = 240;
  body.Q.value = 1.2;
  body.gain.value = 3.5;

  const env = context.createGain();
  env.gain.setValueAtTime(0.0001, note.start);
  env.gain.linearRampToValueAtTime(note.gain * 0.95, note.start + 0.004);
  env.gain.setTargetAtTime(note.gain * 0.05, note.start + 0.008, decayTau);
  env.gain.setValueAtTime(Math.max(0.0001, note.gain * 0.95 * Math.exp(-length / decayTau)), note.end);
  env.gain.exponentialRampToValueAtTime(0.0001, note.end + ring);

  osc.connect(filter);
  addTransientBurst(ctx, note.start, 0.014, note.frequency * 5, 1.8, note.gain * 0.18, filter);
  filter.connect(body);
  body.connect(env);
  env.connect(target);
  osc.start(note.start);
  osc.stop(note.end + ring + 0.02);
}

function scheduleBass(ctx: SynthVoiceContext, note: PlaybackNote, target: AudioNode): void {
  const { context } = ctx;
  const wave = getWave(ctx, 'bass', [1, 0.52, 0.24, 0.11, 0.05, 0.025, 0.01]);
  const length = Math.max(0.05, note.end - note.start);
  const release = 0.075;
  const decayTau = Math.max(0.4, Math.min(1.4, 180 / Math.max(45, note.frequency)));

  const osc = context.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(note.frequency, note.start);

  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.min(2200, note.frequency * 7), note.start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(150, note.frequency * 2.4), note.start + Math.min(0.18, length));
  filter.Q.value = 0.9;

  const env = context.createGain();
  env.gain.setValueAtTime(0.0001, note.start);
  env.gain.linearRampToValueAtTime(note.gain * 1.12, note.start + 0.008);
  env.gain.setTargetAtTime(note.gain * 0.25, note.start + 0.012, decayTau);
  env.gain.setValueAtTime(Math.max(0.0001, note.gain * (0.25 + 0.87 * Math.exp(-length / decayTau))), note.end);
  env.gain.exponentialRampToValueAtTime(0.0001, note.end + release);

  osc.connect(filter);
  addTransientBurst(ctx, note.start, 0.012, note.frequency * 3.5, 1.5, note.gain * 0.11, filter);
  filter.connect(env);
  env.connect(target);
  osc.start(note.start);
  osc.stop(note.end + release + 0.02);
}

function scheduleTrumpet(ctx: SynthVoiceContext, note: PlaybackNote, target: AudioNode): void {
  const { context } = ctx;
  const wave = getWave(ctx, 'trumpet', [0.85, 1, 0.82, 0.64, 0.48, 0.34, 0.24, 0.16, 0.11, 0.07, 0.04, 0.025]);
  const length = Math.max(0.04, note.end - note.start);
  const attack = Math.min(note.slurred ? 0.022 : 0.038, length * 0.28);
  const release = 0.055;

  const osc = context.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(note.frequency, note.start);
  addVibrato(context, osc, note.start, note.end, 5.4, 7, 0.24);

  // Brass filter bloom: opens sharply during a tongued attack, stays warm on slurred legato.
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.max(400, note.frequency * (note.slurred ? 4.4 : 2.2)), note.start);
  filter.frequency.linearRampToValueAtTime(Math.min(7200, note.frequency * ((note.slurred ? 5.6 : 6.5) + note.gain * 3)), note.start + attack * 1.4);
  filter.frequency.linearRampToValueAtTime(Math.min(5400, note.frequency * 5.2), note.end);
  filter.Q.value = 1.2;

  const env = context.createGain();
  env.gain.setValueAtTime(0.0001, note.start);
  env.gain.linearRampToValueAtTime(note.gain * 0.92, note.start + attack);
  env.gain.linearRampToValueAtTime(note.gain * 0.82, note.end);
  env.gain.linearRampToValueAtTime(0.0001, note.end + release);

  osc.connect(filter);
  filter.connect(env);
  env.connect(target);
  osc.start(note.start);
  osc.stop(note.end + release + 0.02);
}

function scheduleTrombone(ctx: SynthVoiceContext, note: PlaybackNote, target: AudioNode): void {
  const { context } = ctx;
  const wave = getWave(ctx, 'trombone', [1, 0.92, 0.72, 0.5, 0.34, 0.22, 0.14, 0.09, 0.05, 0.03]);
  const length = Math.max(0.04, note.end - note.start);
  const attack = Math.min(note.slurred ? 0.03 : 0.055, length * 0.32);
  const release = 0.065;

  const osc = context.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(note.frequency, note.start);
  addVibrato(context, osc, note.start, note.end, 4.6, 6, 0.28);

  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(Math.max(240, note.frequency * (note.slurred ? 3.4 : 1.8)), note.start);
  filter.frequency.linearRampToValueAtTime(Math.min(3600, note.frequency * ((note.slurred ? 4.2 : 4.8) + note.gain * 2.2)), note.start + attack * 1.5);
  filter.frequency.linearRampToValueAtTime(Math.min(2800, note.frequency * 3.8), note.end);
  filter.Q.value = 0.9;

  const env = context.createGain();
  env.gain.setValueAtTime(0.0001, note.start);
  env.gain.linearRampToValueAtTime(note.gain * 0.98, note.start + attack);
  env.gain.linearRampToValueAtTime(note.gain * 0.88, note.end);
  env.gain.linearRampToValueAtTime(0.0001, note.end + release);

  osc.connect(filter);
  filter.connect(env);
  env.connect(target);
  osc.start(note.start);
  osc.stop(note.end + release + 0.02);
}

function scheduleTenorSax(ctx: SynthVoiceContext, note: PlaybackNote, target: AudioNode): void {
  const { context } = ctx;
  // Conical reed bore: prominent odd harmonics with warm upper partials.
  const wave = getWave(ctx, 'tenor-sax', [1, 0.42, 0.76, 0.28, 0.5, 0.18, 0.26, 0.1, 0.12, 0.05, 0.05]);
  const length = Math.max(0.04, note.end - note.start);
  const attack = Math.min(note.slurred ? 0.024 : 0.045, length * 0.3);
  const release = 0.06;

  const osc = context.createOscillator();
  osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(note.frequency, note.start);
  addVibrato(context, osc, note.start, note.end, 5.1, 10, 0.2);

  const formant = context.createBiquadFilter();
  formant.type = 'peaking';
  formant.frequency.value = 950;
  formant.Q.value = 1.6;
  formant.gain.value = 4.5;

  const lowpass = context.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.setValueAtTime(Math.max(450, note.frequency * (note.slurred ? 4 : 2.5)), note.start);
  lowpass.frequency.linearRampToValueAtTime(Math.min(4600, note.frequency * (5.2 + note.gain * 2)), note.start + attack * 1.4);
  lowpass.Q.value = 0.8;

  const env = context.createGain();
  env.gain.setValueAtTime(0.0001, note.start);
  env.gain.linearRampToValueAtTime(note.gain * 0.92, note.start + attack);
  env.gain.linearRampToValueAtTime(note.gain * 0.84, note.end);
  env.gain.linearRampToValueAtTime(0.0001, note.end + release);

  osc.connect(formant);
  if (!note.slurred) addTransientBurst(ctx, note.start, 0.03, 1800, 1.2, note.gain * 0.08, formant);
  formant.connect(lowpass);
  lowpass.connect(env);
  env.connect(target);
  osc.start(note.start);
  osc.stop(note.end + release + 0.02);
}

function scheduleDefault(ctx: SynthVoiceContext, note: PlaybackNote, target: AudioNode): void {
  const { context } = ctx;
  const harmonics = Array.from({ length: 16 }, (_, index) => 1 / (index + 1) ** 1.25);
  const wave = getWave(ctx, 'default', harmonics);
  const oscillator = context.createOscillator();
  oscillator.setPeriodicWave(wave);
  oscillator.frequency.value = note.frequency;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = Math.min(6500, note.frequency * 9);
  filter.Q.value = 0.6;
  const envelope = context.createGain();
  const attack = Math.min(0.018, (note.end - note.start) / 5);
  envelope.gain.setValueAtTime(0, note.start);
  envelope.gain.linearRampToValueAtTime(note.gain, note.start + attack);
  envelope.gain.linearRampToValueAtTime(note.gain * 0.85, note.end);
  envelope.gain.linearRampToValueAtTime(0, note.end + 0.035);
  oscillator.connect(filter);
  filter.connect(envelope);
  envelope.connect(target);
  oscillator.start(note.start);
  oscillator.stop(note.end + 0.04);
}

function scheduleNote(ctx: SynthVoiceContext, note: PlaybackNote, target: AudioNode): void {
  const instrument: InstrumentId | undefined = note.instrument;
  switch (instrument) {
    case 'piano': schedulePiano(ctx, note, target); break;
    case 'guitar': scheduleGuitar(ctx, note, target); break;
    case 'bass': scheduleBass(ctx, note, target); break;
    case 'trumpet': scheduleTrumpet(ctx, note, target); break;
    case 'trombone': scheduleTrombone(ctx, note, target); break;
    case 'tenor-sax': scheduleTenorSax(ctx, note, target); break;
    default: scheduleDefault(ctx, note, target); break;
  }
}

/** Portable Web Audio synthesis with per-instrument voices. One rendered buffer serves playback and export. */
function scheduleMetronomeClick(
  ctx: SynthVoiceContext,
  time: number,
  accent: boolean,
  target: AudioNode,
): void {
  const { context } = ctx;
  const duration = accent ? 0.032 : 0.024;
  const osc = context.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(accent ? 1320 : 880, time);
  osc.frequency.exponentialRampToValueAtTime(accent ? 980 : 660, time + duration);

  const env = context.createGain();
  const peak = accent ? 0.85 : 0.55;
  env.gain.setValueAtTime(0.0001, time);
  env.gain.linearRampToValueAtTime(peak, time + 0.0015);
  env.gain.exponentialRampToValueAtTime(0.0001, time + duration);

  osc.connect(env);
  env.connect(target);
  osc.start(time);
  osc.stop(time + duration + 0.005);

  addTransientBurst(ctx, time, 0.01, accent ? 2800 : 2100, 2.2, accent ? 0.28 : 0.18, target);
}

export async function renderPlayback(plan: PlaybackPlan): Promise<AudioBuffer> {
  if (typeof OfflineAudioContext === 'undefined') throw new Error('This browser does not support offline audio rendering.');
  const tailSeconds = 0.42;
  const context = new OfflineAudioContext(2, Math.ceil((plan.duration + tailSeconds) * SAMPLE_RATE), SAMPLE_RATE);

  const master = context.createGain();
  master.gain.value = 0.19;

  // Dry + subtle room ambience for natural ensemble blend.
  const dry = context.createGain();
  dry.gain.value = 0.88;
  master.connect(dry);
  dry.connect(context.destination);

  if (typeof context.createConvolver === 'function') {
    const reverb = context.createConvolver();
    reverb.buffer = createRoomImpulse(context);
    const wet = context.createGain();
    wet.gain.value = 0.14;
    master.connect(reverb);
    reverb.connect(wet);
    wet.connect(context.destination);
  }

  const staffCount = Math.max(1, plan.staffCount ?? 1);
  const staffBuses = new Map<number, AudioNode>();
  const busForStaff = (staffIndex: number): AudioNode => {
    let bus = staffBuses.get(staffIndex);
    if (!bus) {
      if (staffCount > 1 && typeof context.createStereoPanner === 'function') {
        const panner = context.createStereoPanner();
        const pan = -0.32 + (0.64 * Math.min(staffIndex, staffCount - 1)) / (staffCount - 1);
        panner.pan.value = pan;
        panner.connect(master);
        bus = panner;
      } else {
        bus = master;
      }
      staffBuses.set(staffIndex, bus);
    }
    return bus;
  };

  const synthCtx: SynthVoiceContext = {
    context,
    waves: new Map(),
    noiseBuffer: createNoiseBuffer(context, 0.05),
    destination: master,
  };

  for (const note of plan.notes) {
    scheduleNote(synthCtx, note, busForStaff(note.staffIndex ?? 0));
  }
  if (plan.clicks?.length) {
    const clickBus = context.createGain();
    clickBus.gain.value = 0.34;
    clickBus.connect(context.destination);
    for (const click of plan.clicks) {
      scheduleMetronomeClick(synthCtx, click.time, click.accent, clickBus);
    }
  }

  const buffer = await context.startRendering();
  // A single conservative peak limit across all channels preserves dynamics within the entire score.
  let peak = 0;
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const data = buffer.getChannelData(ch);
    for (const value of data) peak = Math.max(peak, Math.abs(value));
  }
  if (peak > 0.82) {
    const scale = 0.82 / peak;
    for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
      const data = buffer.getChannelData(ch);
      for (let i = 0; i < data.length; i++) data[i] *= scale;
    }
  }
  return buffer;
}

export function encodeWav(buffer: Pick<AudioBuffer, 'numberOfChannels' | 'length' | 'sampleRate' | 'getChannelData'>): ArrayBuffer {
  const channels = buffer.numberOfChannels;
  const bytes = new ArrayBuffer(44 + buffer.length * channels * 2);
  const view = new DataView(bytes);
  const text = (offset: number, value: string): void => { for (let i = 0; i < value.length; i++) view.setUint8(offset + i, value.charCodeAt(i)); };
  text(0, 'RIFF'); view.setUint32(4, bytes.byteLength - 8, true); text(8, 'WAVE'); text(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, channels, true);
  view.setUint32(24, buffer.sampleRate, true); view.setUint32(28, buffer.sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true); view.setUint16(34, 16, true); text(36, 'data'); view.setUint32(40, bytes.byteLength - 44, true);
  const samples = Array.from({ length: channels }, (_, channel) => buffer.getChannelData(channel));
  for (let frame = 0; frame < buffer.length; frame++) for (let channel = 0; channel < channels; channel++) {
    const value = Math.max(-1, Math.min(1, samples[channel][frame]));
    view.setInt16(44 + (frame * channels + channel) * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
  }
  return bytes;
}
