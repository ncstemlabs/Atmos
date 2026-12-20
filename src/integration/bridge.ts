import { CUSTOM_PALETTES } from '../data/presets';
import { SOUND_MAP } from '../data/sounds';
import { clamp, isHexColor } from '../lib/utils';
import type { CurrentSession, MixLayer, SavedMix, SleepTimerState } from '../types';

/**
 * Atmos integration bridge (contract only).
 *
 * Atmos stays fully independent. A future companion app such as FocusFlow can
 * talk to an open Atmos tab through these window CustomEvents, without any
 * shared backend or accounts:
 *
 *   window.dispatchEvent(new CustomEvent('atmos:command', { detail: { type: 'play-preset', presetId: 'deep-focus' } }))
 *
 * - `atmos:command` carries an `AtmosCommand` into Atmos.
 * - `atmos:state` is emitted on start and on every playback or session change.
 * - `atmos:mixes` is emitted on start and whenever saved mixes change. It also
 *   answers `request-mixes` with serializable soundscape configurations.
 * - `import-mix` accepts one of those configurations and saves a local copy.
 *
 * Playback commands that start audio from outside Atmos still depend on the
 * browser's autoplay rules: the listener tab must have had a user gesture
 * before its AudioContext can resume.
 */
export const ATMOS_BRIDGE_VERSION = 1 as const;
export const ATMOS_COMMAND_EVENT = 'atmos:command';
export const ATMOS_STATE_EVENT = 'atmos:state';
export const ATMOS_MIXES_EVENT = 'atmos:mixes';

export type AtmosCommand =
  | { type: 'play-preset'; presetId: string }
  | { type: 'play-mix'; mixId: string }
  | { type: 'resume' }
  | { type: 'pause' }
  | { type: 'toggle' }
  | { type: 'set-sleep-timer'; minutes: number | null }
  | { type: 'request-state' }
  | { type: 'request-mixes' }
  | { type: 'import-mix'; mix: AtmosSharedMixInput };

/** Portable description of a soundscape, without local ids or timestamps. */
export interface AtmosSharedMixInput {
  name: string;
  description?: string;
  accent?: [string, string];
  layers: MixLayer[];
}

export interface AtmosSharedMix {
  bridge: typeof ATMOS_BRIDGE_VERSION;
  id: string;
  name: string;
  description: string;
  accent: [string, string];
  layers: MixLayer[];
  updatedAt: number;
}

export interface AtmosMixesPayload {
  bridge: typeof ATMOS_BRIDGE_VERSION;
  mixes: AtmosSharedMix[];
}

export interface AtmosStateSnapshot {
  bridge: typeof ATMOS_BRIDGE_VERSION;
  isPlaying: boolean;
  hasPlayed: boolean;
  soundscape: {
    kind: CurrentSession['kind'];
    id: string | null;
    title: string;
    description: string;
    accent: [string, string];
    layers: MixLayer[];
  };
  sleepTimer: { minutes: number; endsAt: number } | null;
}

export interface AtmosBridgeState {
  current: CurrentSession;
  isPlaying: boolean;
  hasPlayed: boolean;
  sleepTimer: SleepTimerState | null;
}

const SIMPLE_COMMANDS = new Set(['resume', 'pause', 'toggle', 'request-state', 'request-mixes']);
const MAX_SHARED_LAYERS = 16;
const FALLBACK_ACCENT: [string, string] = CUSTOM_PALETTES[0]?.colors ?? ['#6d7cf5', '#37b3a5'];

export function isAtmosCommand(value: unknown): value is AtmosCommand {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.type !== 'string') return false;
  if (SIMPLE_COMMANDS.has(candidate.type)) return true;
  switch (candidate.type) {
    case 'play-preset':
      return typeof candidate.presetId === 'string';
    case 'play-mix':
      return typeof candidate.mixId === 'string';
    case 'set-sleep-timer':
      return (
        candidate.minutes === null ||
        (typeof candidate.minutes === 'number' && Number.isFinite(candidate.minutes))
      );
    case 'import-mix': {
      const mix = candidate.mix;
      return (
        Boolean(mix) &&
        typeof mix === 'object' &&
        typeof (mix as Record<string, unknown>).name === 'string' &&
        Array.isArray((mix as Record<string, unknown>).layers)
      );
    }
    default:
      return false;
  }
}

function cloneLayers(layers: MixLayer[]): MixLayer[] {
  return layers.map((layer) => ({ ...layer }));
}

/**
 * Validates a soundscape configuration that arrives from another app.
 * Unknown sounds are dropped, duplicate layers collapse, and values are
 * clamped to the same ranges the Mixer uses.
 */
export interface AtmosNormalizedMix {
  name: string;
  description: string;
  accent: [string, string];
  layers: MixLayer[];
}

export function sanitizeSharedMix(value: unknown): AtmosNormalizedMix | null {
  if (!value || typeof value !== 'object') return null;
  const candidate = value as Record<string, unknown>;
  if (typeof candidate.name !== 'string' || !Array.isArray(candidate.layers)) return null;

  const name = candidate.name.trim().slice(0, 48);
  if (!name) return null;

  const layers: MixLayer[] = [];
  for (const raw of candidate.layers) {
    if (layers.length >= MAX_SHARED_LAYERS) break;
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    if (typeof item.soundId !== 'string' || !SOUND_MAP[item.soundId]) continue;
    if (layers.some((layer) => layer.soundId === item.soundId)) continue;
    layers.push({
      soundId: item.soundId,
      volume: typeof item.volume === 'number' ? clamp(item.volume) : 0.6,
      muted: Boolean(item.muted),
    });
  }
  if (layers.length === 0) return null;

  const rawAccent = candidate.accent;
  const accent: [string, string] =
    Array.isArray(rawAccent) && isHexColor(rawAccent[0]) && isHexColor(rawAccent[1])
      ? [rawAccent[0], rawAccent[1]]
      : [FALLBACK_ACCENT[0], FALLBACK_ACCENT[1]];
  const description =
    typeof candidate.description === 'string' ? candidate.description.trim().slice(0, 140) : '';

  return { name, description, accent, layers };
}

export function toSharedMix(mix: SavedMix): AtmosSharedMix {
  return {
    bridge: ATMOS_BRIDGE_VERSION,
    id: mix.id,
    name: mix.name,
    description: mix.description,
    accent: [mix.accent[0], mix.accent[1]],
    layers: cloneLayers(mix.layers),
    updatedAt: mix.updatedAt,
  };
}

export function buildStateSnapshot(state: AtmosBridgeState): AtmosStateSnapshot {
  return {
    bridge: ATMOS_BRIDGE_VERSION,
    isPlaying: state.isPlaying,
    hasPlayed: state.hasPlayed,
    soundscape: {
      kind: state.current.kind,
      id: state.current.id,
      title: state.current.title,
      description: state.current.description,
      accent: [state.current.accent[0], state.current.accent[1]],
      layers: cloneLayers(state.current.layers),
    },
    sleepTimer: state.sleepTimer
      ? { minutes: state.sleepTimer.minutes, endsAt: state.sleepTimer.endsAt }
      : null,
  };
}

/** Helper for a future companion app (for example FocusFlow) running on the same page. */
export function dispatchAtmosCommand(command: AtmosCommand): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<AtmosCommand>(ATMOS_COMMAND_EVENT, { detail: command }));
}
