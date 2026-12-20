import { SOUND_MAP } from '../data/sounds';
import type { LayerRuntimeState, MixLayer, SynthKind } from '../types';
import { clamp } from '../lib/utils';

export interface EngineCallbacks {
  onLayerState: (soundId: string, state: LayerRuntimeState | null) => void;
  onError: (soundId: string) => void;
}

interface ActiveLayer {
  source: AudioBufferSourceNode;
  gain: GainNode;
}

const LOOP_FADE_SECONDS = 2.6;
const NOISE_SECONDS = 14;
const MAX_CACHED_BUFFERS = 12;

function layerGainValue(layer: MixLayer): number {
  if (layer.muted) return 0;
  return Math.pow(clamp(layer.volume), 1.7);
}

function masterGainValue(volume: number, muted: boolean): number {
  if (muted) return 0;
  return Math.pow(clamp(volume), 1.35);
}

function normalizeBuffer(data: Float32Array, targetRms: number, maxPeak: number): void {
  let sumSquares = 0;
  for (let index = 0; index < data.length; index += 1) sumSquares += data[index] * data[index];
  const rms = Math.sqrt(sumSquares / Math.max(1, data.length));
  if (rms < 1e-7) return;
  let scale = targetRms / rms;
  let peak = 0;
  for (let index = 0; index < data.length; index += 1) peak = Math.max(peak, Math.abs(data[index] * scale));
  if (peak > maxPeak) scale *= maxPeak / peak;
  for (let index = 0; index < data.length; index += 1) data[index] *= scale;
}

/**
 * Turns a decoded buffer into a seamless loop by folding the tail into the
 * head with an equal-power crossfade. The loop boundary then continues the
 * original waveform from input[L - 1] to input[L], so there is no click.
 */
function makeLoopable(ctx: BaseAudioContext, buffer: AudioBuffer, fadeSeconds: number): AudioBuffer {
  const sampleRate = buffer.sampleRate;
  const total = buffer.length;
  const fade = Math.min(Math.floor(fadeSeconds * sampleRate), Math.floor(total * 0.2));
  if (fade < 64) return buffer;
  const loopLength = total - fade;
  if (loopLength <= fade * 2) return buffer;

  const output = ctx.createBuffer(buffer.numberOfChannels, loopLength, sampleRate);
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const input = buffer.getChannelData(channel);
    const result = output.getChannelData(channel);
    result.set(input.subarray(0, loopLength));
    for (let index = 0; index < fade; index += 1) {
      const t = index / fade;
      const headGain = Math.sin((t * Math.PI) / 2);
      const tailGain = Math.cos((t * Math.PI) / 2);
      result[index] = input[index] * headGain + input[loopLength + index] * tailGain;
    }
  }
  return output;
}

function createNoiseBuffer(ctx: BaseAudioContext, kind: SynthKind): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = Math.floor(sampleRate * NOISE_SECONDS);
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    if (kind === 'white') {
      for (let index = 0; index < length; index += 1) {
        data[index] = Math.random() * 2 - 1;
      }
    } else if (kind === 'pink') {
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let index = 0; index < length; index += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[index] = (b0 + b1 + b2 + white * 0.1848) * 0.22;
      }
    } else {
      let last = 0;
      for (let index = 0; index < length; index += 1) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        data[index] = last * 3.5;
      }
      let mean = 0;
      for (let index = 0; index < length; index += 1) mean += data[index];
      mean /= length;
      for (let index = 0; index < length; index += 1) data[index] -= mean;
    }
    normalizeBuffer(data, 0.16, 0.88);
  }

  // Fold a short crossfade so brown and pink noise loop without a low-end thump.
  return makeLoopable(ctx, buffer, 2.2);
}

async function decodeAudio(ctx: BaseAudioContext, data: ArrayBuffer): Promise<AudioBuffer> {
  const copy = data.slice(0);
  return await new Promise<AudioBuffer>((resolve, reject) => {
    let settled = false;
    const done = (buffer: AudioBuffer) => {
      if (!settled) {
        settled = true;
        resolve(buffer);
      }
    };
    const fail = (error: unknown) => {
      if (!settled) {
        settled = true;
        reject(error instanceof Error ? error : new Error('Could not decode audio.'));
      }
    };
    try {
      const maybePromise = ctx.decodeAudioData(copy, done, fail) as unknown;
      if (maybePromise && typeof (maybePromise as Promise<AudioBuffer>).then === 'function') {
        (maybePromise as Promise<AudioBuffer>).then(done, fail);
      }
    } catch (error) {
      fail(error);
    }
  });
}

/**
 * Atmos audio engine.
 *
 * Graph: layer gain -> master gain -> play/pause fade -> soft limiter -> output.
 * Every layer owns one looping AudioBufferSourceNode and one GainNode. Layers
 * fade in and out independently, so adding, removing or changing a layer while
 * others play never clicks or restarts the rest of the mix.
 */
export class AtmosAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private fadeGain: GainNode | null = null;

  private readonly nodes = new Map<string, ActiveLayer>();
  private desired = new Map<string, MixLayer>();
  private readonly bufferCache = new Map<string, Promise<AudioBuffer>>();
  private readonly states = new Map<string, LayerRuntimeState>();

  private playing = false;
  private token = 0;

  private masterVolume = 0.8;
  private masterMuted = false;
  private fadesEnabled = true;

  constructor(private readonly callbacks: EngineCallbacks) {}

  private ensureContext(): AudioContext {
    if (this.ctx) return this.ctx;
    const Ctor: typeof AudioContext | undefined =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error('This browser does not support the Web Audio API.');

    const ctx = new Ctor({ latencyHint: 'playback' });
    const master = ctx.createGain();
    master.gain.value = Math.max(0.0001, masterGainValue(this.masterVolume, this.masterMuted));

    const fade = ctx.createGain();
    fade.gain.value = 0;

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 10;
    limiter.ratio.value = 4;
    limiter.attack.value = 0.006;
    limiter.release.value = 0.25;

    master.connect(fade);
    fade.connect(limiter);
    limiter.connect(ctx.destination);

    this.ctx = ctx;
    this.masterGain = master;
    this.fadeGain = fade;
    return ctx;
  }

  private setState(soundId: string, state: LayerRuntimeState | null): void {
    const previous = this.states.get(soundId);
    if (previous === state || (!previous && !state)) return;
    if (state) this.states.set(soundId, state);
    else this.states.delete(soundId);
    this.callbacks.onLayerState(soundId, state);
  }

  private clearAllStates(): void {
    for (const soundId of Array.from(this.states.keys())) this.setState(soundId, null);
  }

  private hardStopAll(): void {
    for (const active of this.nodes.values()) {
      active.source.onended = null;
      try {
        active.source.stop();
      } catch {
        // The source may already be stopped.
      }
      try {
        active.source.disconnect();
        active.gain.disconnect();
      } catch {
        // Already disconnected.
      }
    }
    this.nodes.clear();
    if (this.ctx && this.fadeGain) {
      const now = this.ctx.currentTime;
      const gain = this.fadeGain.gain;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(0, now);
    }
    this.clearAllStates();
  }

  private getBuffer(soundId: string): Promise<AudioBuffer> {
    const cached = this.bufferCache.get(soundId);
    if (cached) return cached;

    const sound = SOUND_MAP[soundId];
    if (!sound) return Promise.reject(new Error(`Unknown sound: ${soundId}`));

    let promise: Promise<AudioBuffer>;
    if (sound.source === 'synth' && sound.synth) {
      const ctx = this.ensureContext();
      promise = Promise.resolve().then(() => createNoiseBuffer(ctx, sound.synth as SynthKind));
    } else if (sound.file) {
      const ctx = this.ensureContext();
      const url = `${import.meta.env.BASE_URL}${sound.file}`;
      promise = (async () => {
        const response = await fetch(url, { cache: 'force-cache' });
        if (!response.ok) throw new Error(`Could not load ${sound.name} (${response.status}).`);
        const data = await response.arrayBuffer();
        const decoded = await decodeAudio(ctx, data);
        return makeLoopable(ctx, decoded, LOOP_FADE_SECONDS);
      })();
    } else {
      return Promise.reject(new Error(`Sound has no audio source: ${soundId}`));
    }

    this.bufferCache.set(soundId, promise);
    promise.catch(() => {
      // Let the next play or retry start from a clean fetch.
      if (this.bufferCache.get(soundId) === promise) this.bufferCache.delete(soundId);
    });

    // Decoded recordings are large. Keep a small working set so exploring the
    // whole library never pins every decoded buffer in memory at once. Buffers
    // still used by a live source node stay reachable through that node.
    if (this.bufferCache.size > MAX_CACHED_BUFFERS) {
      for (const key of Array.from(this.bufferCache.keys())) {
        if (this.bufferCache.size <= MAX_CACHED_BUFFERS) break;
        if (key === soundId || this.nodes.has(key)) continue;
        this.bufferCache.delete(key);
      }
    }
    return promise;
  }

  private applyLayerGain(active: ActiveLayer, layer: MixLayer, rampSeconds = 0.08): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const target = Math.max(0.0001, layerGainValue(layer));
    active.gain.gain.cancelScheduledValues(now);
    active.gain.gain.setTargetAtTime(target, now, Math.max(0.01, rampSeconds));
  }

  private startLayer(layer: MixLayer, token: number): void {
    const { soundId } = layer;
    if (this.nodes.has(soundId)) {
      const existing = this.nodes.get(soundId);
      if (existing) this.applyLayerGain(existing, this.desired.get(soundId) ?? layer);
      return;
    }

    const ctx = this.ensureContext();
    this.setState(soundId, 'loading');

    this.getBuffer(soundId)
      .then((buffer) => {
        const stillWanted =
          this.playing &&
          this.token === token &&
          this.desired.has(soundId) &&
          !this.nodes.has(soundId);
        if (!stillWanted) return;

        const latest = this.desired.get(soundId) ?? layer;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const gain = ctx.createGain();
        const now = ctx.currentTime;
        const target = Math.max(0.0001, layerGainValue(latest));
        const fadeSeconds = this.fadesEnabled ? 0.65 : 0.02;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(target, now + fadeSeconds);
        source.connect(gain);
        gain.connect(this.masterGain as GainNode);
        source.start(now);

        const active: ActiveLayer = { source, gain };
        this.nodes.set(soundId, active);
        source.onended = () => {
          if (this.nodes.get(soundId)?.source === source) this.nodes.delete(soundId);
        };
        this.setState(soundId, 'playing');
      })
      .catch(() => {
        if (!this.playing || this.token !== token || !this.desired.has(soundId)) return;
        if (this.nodes.has(soundId)) return;
        this.setState(soundId, 'error');
        this.callbacks.onError(soundId);
      });
  }

  private stopLayer(soundId: string, fadeSeconds = 0.28): void {
    const active = this.nodes.get(soundId);
    this.nodes.delete(soundId);
    this.setState(soundId, null);
    if (!active || !this.ctx) return;

    const now = this.ctx.currentTime;
    const fade = this.fadesEnabled ? fadeSeconds : 0.02;
    const gain = active.gain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(0.0001, gain.value), now);
    gain.linearRampToValueAtTime(0, now + fade);
    active.source.onended = () => {
      try {
        active.source.disconnect();
        active.gain.disconnect();
      } catch {
        // Already disconnected.
      }
    };
    try {
      active.source.stop(now + fade + 0.04);
    } catch {
      // The source may already be stopped.
    }
  }

  /** Reconcile the playing graph with the latest layer list. */
  syncLayers(layers: MixLayer[]): void {
    this.desired = new Map(layers.map((layer) => [layer.soundId, { ...layer }]));

    for (const soundId of Array.from(this.states.keys())) {
      if (!this.desired.has(soundId)) this.setState(soundId, null);
    }

    for (const soundId of Array.from(this.nodes.keys())) {
      if (!this.desired.has(soundId)) this.stopLayer(soundId);
    }

    if (!this.playing || !this.ctx) return;

    for (const layer of this.desired.values()) {
      const active = this.nodes.get(layer.soundId);
      if (active) {
        this.applyLayerGain(active, layer);
        continue;
      }
      const state = this.states.get(layer.soundId);
      if (state === 'loading' || state === 'error') continue;
      this.startLayer(layer, this.token);
    }
  }

  async play(layers: MixLayer[]): Promise<void> {
    this.desired = new Map(layers.map((layer) => [layer.soundId, { ...layer }]));
    const ctx = this.ensureContext();
    this.token += 1;
    const token = this.token;
    this.hardStopAll();
    this.playing = true;

    try {
      if (ctx.state !== 'running') await ctx.resume();
    } catch {
      if (this.token === token) this.playing = false;
      throw new Error('Audio could not start.');
    }
    if (token !== this.token) return;
    if (ctx.state !== 'running') {
      this.playing = false;
      throw new Error('Audio is not available right now.');
    }

    if (this.fadeGain) {
      const now = ctx.currentTime;
      const gain = this.fadeGain.gain;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(0.0001, now);
      gain.linearRampToValueAtTime(1, now + (this.fadesEnabled ? 0.65 : 0.02));
    }

    for (const layer of this.desired.values()) {
      this.startLayer(layer, token);
    }
  }

  pause(fadeSeconds = 0.45): void {
    this.playing = false;
    this.token += 1;
    const token = this.token;

    // Loading and error rows are cleared immediately. Playing rows fade out.
    for (const [soundId, state] of Array.from(this.states.entries())) {
      if (state !== 'playing') this.setState(soundId, null);
    }

    const ctx = this.ctx;
    if (!ctx || !this.fadeGain) {
      this.clearAllStates();
      return;
    }

    const now = ctx.currentTime;
    const fade = this.fadesEnabled ? Math.max(0.02, fadeSeconds) : 0.02;
    const gain = this.fadeGain.gain;
    gain.cancelScheduledValues(now);
    gain.setValueAtTime(Math.max(0.0001, gain.value), now);
    gain.linearRampToValueAtTime(0.0001, now + fade);

    window.setTimeout(() => {
      if (this.token === token) this.hardStopAll();
    }, fade * 1000 + 70);
  }

  retryLayer(soundId: string): void {
    if (!this.playing || !this.ctx) return;
    const layer = this.desired.get(soundId);
    if (!layer || this.nodes.has(soundId)) return;
    this.bufferCache.delete(soundId);
    this.setState(soundId, null);
    this.startLayer(layer, this.token);
  }

  setMasterVolume(volume: number): void {
    this.masterVolume = clamp(volume);
    this.applyMasterGain();
  }

  setMasterMuted(muted: boolean): void {
    this.masterMuted = muted;
    this.applyMasterGain();
  }

  setFadesEnabled(enabled: boolean): void {
    this.fadesEnabled = enabled;
  }

  private applyMasterGain(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const target = Math.max(0.0001, masterGainValue(this.masterVolume, this.masterMuted));
    const gain = this.masterGain.gain;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(target, now, 0.05);
  }
}
