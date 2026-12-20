import { DEFAULT_CUSTOM_ACCENT, FEATURED_PRESET } from '../data/presets';
import type { CurrentSession, Preset, SavedMix, ScapeView } from '../types';
import { cloneLayers } from './utils';

export const DEFAULT_MIX_DESCRIPTION = 'A custom atmosphere, shaped by you.';
export const UNTITLED_MIX_TITLE = 'Untitled atmosphere';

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

export function emptyDraft(accent: [string, string] = DEFAULT_CUSTOM_ACCENT): CurrentSession {
  return {
    kind: 'draft',
    id: null,
    title: UNTITLED_MIX_TITLE,
    description: DEFAULT_MIX_DESCRIPTION,
    category: 'Your Mix',
    art: 'custom',
    accent: [accent[0], accent[1]],
    layers: [],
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
