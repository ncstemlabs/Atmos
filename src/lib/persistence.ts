import { PRESET_MAP } from '../data/presets';
import { SOUND_MAP } from '../data/sounds';
import type {
  CurrentSession,
  MixLayer,
  SavedMix,
  ThemePreference,
} from '../types';
import { clamp, isHexColor } from './utils';

const PREFIX = 'atmos:v1:';

export const STORAGE_KEYS = {
  theme: `${PREFIX}theme`,
  preferences: `${PREFIX}preferences`,
  favorites: `${PREFIX}favorites`,
  mixes: `${PREFIX}mixes`,
  session: `${PREFIX}session`,
} as const;

export interface StoredPreferences {
  masterVolume: number;
  masterMuted: boolean;
  fadesEnabled: boolean;
}

export const DEFAULT_PREFERENCES: StoredPreferences = {
  masterVolume: 0.8,
  masterMuted: false,
  fadesEnabled: true,
};

function storageAvailable(): boolean {
  try {
    return typeof window !== 'undefined' && Boolean(window.localStorage);
  } catch {
    return false;
  }
}

export function readString(key: string): string | null {
  if (!storageAvailable()) return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be full or blocked. The app keeps working in memory.
  }
}

export function readJSON(key: string): unknown {
  const raw = readString(key);
  if (raw == null) return null;
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    return null;
  }
}

export function writeJSON(key: string, value: unknown): void {
  writeString(key, JSON.stringify(value));
}

export function clearAtmosStorage(): void {
  if (!storageAvailable()) return;
  try {
    const keys: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key && key.startsWith(PREFIX)) keys.push(key);
    }
    keys.forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Ignore storage failures while resetting.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isAccentPair(value: unknown): value is [string, string] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    isHexColor(value[0]) &&
    isHexColor(value[1])
  );
}

export function normalizeLayers(raw: unknown): MixLayer[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const layers: MixLayer[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const soundId = item.soundId;
    if (typeof soundId !== 'string' || !SOUND_MAP[soundId] || seen.has(soundId)) continue;
    seen.add(soundId);
    const volume = typeof item.volume === 'number' && Number.isFinite(item.volume) ? clamp(item.volume) : 0.6;
    layers.push({ soundId, volume, muted: Boolean(item.muted) });
  }
  return layers;
}

export function loadThemePreference(): ThemePreference {
  const raw = readString(STORAGE_KEYS.theme);
  if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  return 'system';
}

export function saveThemePreference(preference: ThemePreference): void {
  writeString(STORAGE_KEYS.theme, preference);
}

export function loadPreferences(): StoredPreferences {
  const raw = readJSON(STORAGE_KEYS.preferences);
  if (!isRecord(raw)) return { ...DEFAULT_PREFERENCES };
  return {
    masterVolume:
      typeof raw.masterVolume === 'number' && Number.isFinite(raw.masterVolume)
        ? clamp(raw.masterVolume)
        : DEFAULT_PREFERENCES.masterVolume,
    masterMuted: Boolean(raw.masterMuted),
    fadesEnabled:
      typeof raw.fadesEnabled === 'boolean' ? raw.fadesEnabled : DEFAULT_PREFERENCES.fadesEnabled,
  };
}

export function savePreferences(preferences: StoredPreferences): void {
  writeJSON(STORAGE_KEYS.preferences, preferences);
}

export function loadFavorites(): string[] {
  const raw = readJSON(STORAGE_KEYS.favorites);
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of raw) {
    if (typeof item === 'string' && item && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

export function saveFavorites(favorites: string[]): void {
  writeJSON(STORAGE_KEYS.favorites, favorites);
}

export function normalizeSavedMixes(raw: unknown): SavedMix[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const mixes: SavedMix[] = [];
  for (const item of raw) {
    if (!isRecord(item)) continue;
    const id = typeof item.id === 'string' ? item.id.trim() : '';
    const name = typeof item.name === 'string' ? item.name.trim().slice(0, 48) : '';
    if (!id || !name || seen.has(id)) continue;
    const layers = normalizeLayers(item.layers);
    if (layers.length === 0) continue;
    seen.add(id);
    const now = Date.now();
    const createdAt =
      typeof item.createdAt === 'number' && Number.isFinite(item.createdAt) ? item.createdAt : now;
    const updatedAt =
      typeof item.updatedAt === 'number' && Number.isFinite(item.updatedAt) ? item.updatedAt : createdAt;
    mixes.push({
      id,
      name,
      description:
        typeof item.description === 'string' ? item.description.trim().slice(0, 140) : '',
      layers,
      accent: isAccentPair(item.accent) ? [item.accent[0], item.accent[1]] : ['#6d7cf5', '#37b3a5'],
      createdAt,
      updatedAt,
    });
    if (mixes.length >= 200) break;
  }
  return mixes;
}

export function loadSavedMixes(): SavedMix[] {
  return normalizeSavedMixes(readJSON(STORAGE_KEYS.mixes));
}

export function saveSavedMixes(mixes: SavedMix[]): void {
  writeJSON(STORAGE_KEYS.mixes, mixes);
}

export function normalizeSession(raw: unknown): CurrentSession | null {
  if (!isRecord(raw)) return null;
  const kind = raw.kind;
  if (kind !== 'preset' && kind !== 'custom' && kind !== 'draft') return null;
  const id = typeof raw.id === 'string' && raw.id ? raw.id : null;
  const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 80) : '';
  if (!title) return null;
  const layers = normalizeLayers(raw.layers);
  const accent: [string, string] = isAccentPair(raw.accent)
    ? [raw.accent[0], raw.accent[1]]
    : ['#6d7cf5', '#37b3a5'];
  const preset = kind === 'preset' && id ? PRESET_MAP[id] : undefined;
  const knownArt =
    typeof raw.art === 'string' &&
    Object.values(PRESET_MAP).some((item) => item.art === raw.art);
  const art =
    kind === 'preset' && raw.id
      ? preset?.art ?? preset?.id ?? 'rainy-afternoon'
      : kind === 'draft' && knownArt
        ? (raw.art as string)
        : 'custom';
  const safeKind = kind === 'preset' && !preset ? 'draft' : kind;
  return {
    kind: safeKind,
    id: safeKind === 'draft' ? null : id,
    title,
    description:
      typeof raw.description === 'string' ? raw.description.slice(0, 200) : '',
    category:
      typeof raw.category === 'string' && raw.category
        ? raw.category
        : preset
          ? preset.category
          : 'Your Mix',
    art,
    accent,
    layers,
  };
}

export function loadSession(): CurrentSession | null {
  return normalizeSession(readJSON(STORAGE_KEYS.session));
}

export function saveSession(session: CurrentSession): void {
  writeJSON(STORAGE_KEYS.session, session);
}
