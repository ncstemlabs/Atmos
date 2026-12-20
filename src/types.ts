import type { LucideIcon } from 'lucide-react';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export type SoundCategoryId = 'weather' | 'nature' | 'water' | 'indoor' | 'ambient' | 'noise';

export type PresetCategory =
  | 'Rain & Storms'
  | 'Nature'
  | 'Ocean'
  | 'Cozy Spaces'
  | 'Cafés & Urban Life'
  | 'White Noise'
  | 'Sleep'
  | 'Focus'
  | 'Meditation';

export type SynthKind = 'white' | 'pink' | 'brown';
export type SoundSource = 'recording' | 'synth';

export interface SoundCredit {
  provider: 'Moodist' | 'BigSoundBank' | 'Freesound';
  title: string;
  author: string;
  source: string;
  license: string;
  licenseUrl: string;
  originalPath?: string;
}

export interface Sound {
  id: string;
  name: string;
  category: SoundCategoryId;
  description: string;
  icon: LucideIcon;
  source: SoundSource;
  file?: string;
  synth?: SynthKind;
  credit?: SoundCredit;
}

export interface MixLayer {
  soundId: string;
  volume: number;
  muted?: boolean;
}

export interface Preset {
  id: string;
  title: string;
  description: string;
  category: PresetCategory;
  art: string;
  layers: MixLayer[];
  accent: [string, string];
  featured?: boolean;
}

export interface SavedMix {
  id: string;
  name: string;
  description: string;
  layers: MixLayer[];
  accent: [string, string];
  createdAt: number;
  updatedAt: number;
}

export type SessionKind = 'preset' | 'custom' | 'draft';

export interface CurrentSession {
  kind: SessionKind;
  id: string | null;
  title: string;
  description: string;
  category: string;
  art: string;
  accent: [string, string];
  layers: MixLayer[];
}

export type LayerRuntimeState = 'loading' | 'playing' | 'error';

export type RouteName = 'player' | 'discover' | 'mixer';

export interface ToastOptions {
  tone?: 'default' | 'success' | 'error';
  action?: { label: string; onClick: () => void };
  duration?: number;
}

export interface ToastItem {
  id: string;
  message: string;
  tone: 'default' | 'success' | 'error';
  action?: { label: string; onClick: () => void };
}

export type DialogState =
  | { type: 'settings' }
  | { type: 'credits' }
  | { type: 'sleep' }
  | { type: 'save'; allowSaveAsNew?: boolean }
  | {
      type: 'confirm';
      title: string;
      message: string;
      confirmLabel: string;
      cancelLabel?: string;
      tone?: 'default' | 'danger';
      onConfirm: () => void;
    };

export interface ScapeView {
  id: string;
  title: string;
  description: string;
  category: string;
  art: string;
  accent: [string, string];
  layers: MixLayer[];
  isCustom: boolean;
  isPreset: boolean;
}

export interface SleepTimerState {
  minutes: number;
  endsAt: number;
}
