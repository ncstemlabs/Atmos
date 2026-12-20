import { FEATURED_PRESET } from '../data/presets';
import { SOUND_MAP } from '../data/sounds';
import type { CurrentSession, MixLayer, Preset, SavedMix, ScapeView } from '../types';
import { clamp, cloneLayers } from './utils';

export const DEFAULT_MIX_DESCRIPTION = 'A custom atmosphere, shaped by you.';
export const UNTITLED_MIX_TITLE = 'Untitled atmosphere';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Validates a list of layers: unknown sounds are dropped, duplicate layers
 * collapse, volumes are clamped, and an optional limit caps the layer count.
 */
export function normalizeLayers(raw: unknown, limit = Number.POSITIVE_INFINITY): MixLayer[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const layers: MixLayer[] = [];
  for (const item of raw) {
    if (layers.length >= limit) break;
    if (!isRecord(item)) continue;
    const soundId = item.soundId;
    if (typeof soundId !== 'string' || !SOUND_MAP[soundId] || seen.has(soundId)) continue;
    seen.add(soundId);
    const volume =
      typeof item.volume === 'number' && Number.isFinite(item.volume) ? clamp(item.volume) : 0.6;
    layers.push({ soundId, volume, muted: Boolean(item.muted) });
  }
  return layers;
}

/** A stored session that points at a deleted saved mix becomes an unsaved draft. */
export function reconcileSession(session: CurrentSession, savedMixes: SavedMix[]): CurrentSession {
  if (session.kind !== 'custom' || !session.id) return session;
  if (savedMixes.some((mix) => mix.id === session.id)) return session;
  return { ...session, kind: 'draft', id: null };
}

export function sessionFromPreset(preset: Preset): CurrentSession {
  return {
    kind: 'preset',
    id: preset.id,
    title: preset.title,
    description: preset.description,
    category: preset.category,
    art: preset.art,
    accent: [preset.accent[0], preset.accent[1]],
    layers: cloneLayers(preset.layers),
  };
}

export function sessionFromSavedMix(mix: SavedMix): CurrentSession {
  return {
    kind: 'custom',
    id: mix.id,
    title: mix.name,
    description: mix.description || DEFAULT_MIX_DESCRIPTION,
    category: 'Your Mix',
    art: 'custom',
    accent: [mix.accent[0], mix.accent[1]],
    layers: cloneLayers(mix.layers),
  };
}

export function draftFromPreset(preset: Preset): CurrentSession {
  return {
    kind: 'draft',
    id: null,
    title: preset.title,
    description: preset.description,
    category: preset.category,
    art: preset.art,
    accent: [preset.accent[0], preset.accent[1]],
    layers: cloneLayers(preset.layers),
  };
}

export function draftFromSavedMix(mix: SavedMix): CurrentSession {
  return {
    kind: 'draft',
    id: null,
    title: mix.name,
    description: mix.description || DEFAULT_MIX_DESCRIPTION,
    category: 'Your Mix',
    art: 'custom',
    accent: [mix.accent[0], mix.accent[1]],
    layers: cloneLayers(mix.layers),
  };
}

export function defaultSession(): CurrentSession {
  return sessionFromPreset(FEATURED_PRESET);
}

export function presetToView(preset: Preset): ScapeView {
  return {
    id: preset.id,
    title: preset.title,
    description: preset.description,
    category: preset.category,
    art: preset.art,
    accent: [preset.accent[0], preset.accent[1]],
    layers: preset.layers,
    isCustom: false,
    isPreset: true,
  };
}

export function savedMixToView(mix: SavedMix): ScapeView {
  return {
    id: mix.id,
    title: mix.name,
    description: mix.description || DEFAULT_MIX_DESCRIPTION,
    category: 'Your Mix',
    art: 'custom',
    accent: [mix.accent[0], mix.accent[1]],
    layers: mix.layers,
    isCustom: true,
    isPreset: false,
  };
}
