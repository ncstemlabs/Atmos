import type { Preset, PresetCategory } from '../types';

export const PRESET_CATEGORIES: PresetCategory[] = [
  'Rain & Storms',
  'Nature',
  'Ocean',
  'Cozy Spaces',
  'Cafés & Urban Life',
  'White Noise',
  'Sleep',
  'Focus',
  'Meditation',
];

export const FEATURED_PRESET_ID = 'rainy-afternoon';

export const PRESETS: Preset[] = [
  {
    id: 'rainy-afternoon',
    title: 'Rainy Afternoon',
    description: 'Soft rain on the glass, a warm room, and nowhere else to be.',
    category: 'Rain & Storms',
    art: 'rainy-afternoon',
    accent: ['#e2a36b', '#5f82ad'],
    featured: true,
    layers: [
      { soundId: 'light-rain', volume: 0.72 },
      { soundId: 'rain-on-window', volume: 0.46 },
      { soundId: 'wind', volume: 0.18 },
      { soundId: 'thunder', volume: 0.14 },
    ],
  },
  {
    id: 'thunderstorm',
    title: 'Thunderstorm',
    description: 'A full sky opening up beyond the window.',
    category: 'Rain & Storms',
    art: 'thunderstorm',
    accent: ['#8b82e6', '#2f3f6b'],
    layers: [
      { soundId: 'heavy-rain', volume: 0.72 },
      { soundId: 'thunder', volume: 0.58 },
      { soundId: 'wind', volume: 0.34 },
      { soundId: 'rain-on-window', volume: 0.22 },
    ],
  },
  {
    id: 'cozy-fireplace',
    title: 'Cozy Fireplace',
    description: 'Low flames, soft crackle, and a room that holds its warmth.',
    category: 'Cozy Spaces',
    art: 'cozy-fireplace',
    accent: ['#e79556', '#6b3a24'],
    layers: [
      { soundId: 'fireplace', volume: 0.8 },
      { soundId: 'vinyl-crackle', volume: 0.22 },
      { soundId: 'rain-on-window', volume: 0.28 },
      { soundId: 'wind', volume: 0.12 },
    ],
  },
  {
    id: 'ocean-escape',
    title: 'Ocean Escape',
    description: 'Salt air, long swells, and an open horizon.',
    category: 'Ocean',
    art: 'ocean-escape',
    accent: ['#63b8bd', '#eab08a'],
    layers: [
      { soundId: 'ocean-waves', volume: 0.74 },
      { soundId: 'gentle-waves', volume: 0.5 },
      { soundId: 'wind', volume: 0.2 },
    ],
  },
  {
    id: 'quiet-forest',
    title: 'Quiet Forest',
    description: 'Morning light through old trees and a path that asks you to slow down.',
    category: 'Nature',
    art: 'quiet-forest',
    accent: ['#7f9e6e', '#d9c27c'],
    layers: [
      { soundId: 'forest-ambience', volume: 0.62 },
      { soundId: 'birds', volume: 0.42 },
      { soundId: 'leaves-rustling', volume: 0.34 },
      { soundId: 'running-stream', volume: 0.22 },
    ],
  },
  {
    id: 'morning-cafe',
    title: 'Morning Café',
    description: 'Warm cups, low conversation, and the day beginning slowly.',
    category: 'Cafés & Urban Life',
    art: 'morning-cafe',
    accent: ['#e3b47b', '#f0dcc0'],
    layers: [
      { soundId: 'cafe-chatter', volume: 0.62 },
      { soundId: 'birds', volume: 0.18 },
      { soundId: 'leaves-rustling', volume: 0.12 },
    ],
  },
  {
    id: 'midnight-city',
    title: 'Midnight City',
    description: 'Rain-slicked streets and a skyline still awake.',
    category: 'Cafés & Urban Life',
    art: 'midnight-city',
    accent: ['#4e8fd6', '#f0a45c'],
    layers: [
      { soundId: 'city-ambience', volume: 0.56 },
      { soundId: 'light-rain', volume: 0.42 },
      { soundId: 'rain-on-window', volume: 0.34 },
      { soundId: 'thunder', volume: 0.16 },
    ],
  },
  {
    id: 'gentle-rain',
    title: 'Gentle Rain',
    description: 'A fine, even rain that softens the edges of the day.',
    category: 'Rain & Storms',
    art: 'gentle-rain',
    accent: ['#9db7b1', '#d7e0dc'],
    layers: [
      { soundId: 'light-rain', volume: 0.8 },
      { soundId: 'rain-on-window', volume: 0.34 },
      { soundId: 'leaves-rustling', volume: 0.16 },
    ],
  },
  {
    id: 'deep-focus',
    title: 'Deep Focus',
    description: 'A steady bed of sound for long, unhurried work.',
    category: 'Focus',
    art: 'deep-focus',
    accent: ['#6e88bd', '#2b3a66'],
    layers: [
      { soundId: 'brown-noise', volume: 0.36 },
      { soundId: 'library-ambience', volume: 0.32 },
      { soundId: 'light-rain', volume: 0.22 },
    ],
  },
  {
    id: 'winter-cabin',
    title: 'Winter Cabin',
    description: 'Firelight, a biting wind outside, and wool socks on timber floors.',
    category: 'Cozy Spaces',
    art: 'winter-cabin',
    accent: ['#f0a766', '#6c8ec7'],
    layers: [
      { soundId: 'fireplace', volume: 0.68 },
      { soundId: 'wind', volume: 0.46 },
      { soundId: 'brown-noise', volume: 0.18 },
      { soundId: 'clock-ticking', volume: 0.1 },
    ],
  },
  {
    id: 'summer-evening',
    title: 'Summer Evening',
    description: 'Warm air, crickets, and the last light fading into dusk.',
    category: 'Nature',
    art: 'summer-evening',
    accent: ['#e7a085', '#8b7ab8'],
    layers: [
      { soundId: 'crickets', volume: 0.56 },
      { soundId: 'leaves-rustling', volume: 0.3 },
      { soundId: 'wind-chimes', volume: 0.22 },
      { soundId: 'fan', volume: 0.16 },
    ],
  },
  {
    id: 'distant-waves',
    title: 'Distant Waves',
    description: 'Slow water far from shore, carrying the day away.',
    category: 'Sleep',
    art: 'distant-waves',
    accent: ['#7e9fc4', '#293d5e'],
    layers: [
      { soundId: 'gentle-waves', volume: 0.6 },
      { soundId: 'ocean-waves', volume: 0.4 },
      { soundId: 'wind', volume: 0.2 },
      { soundId: 'brown-noise', volume: 0.14 },
    ],
  },
  {
    id: 'soft-static',
    title: 'Soft Static',
    description: 'A clean, even wall of sound that masks the world outside.',
    category: 'White Noise',
    art: 'soft-static',
    accent: ['#b9c2cf', '#8b97a8'],
    layers: [
      { soundId: 'pink-noise', volume: 0.48 },
      { soundId: 'brown-noise', volume: 0.38 },
      { soundId: 'white-noise', volume: 0.16 },
    ],
  },
  {
    id: 'still-mind',
    title: 'Still Mind',
    description: 'Slow water and chimes for breathing room.',
    category: 'Meditation',
    art: 'still-mind',
    accent: ['#d9b6cf', '#e9d3bc'],
    layers: [
      { soundId: 'flowing-water', volume: 0.46 },
      { soundId: 'wind-chimes', volume: 0.34 },
      { soundId: 'forest-ambience', volume: 0.24 },
      { soundId: 'birds', volume: 0.12 },
    ],
  },
];

export const PRESET_MAP: Record<string, Preset> = Object.fromEntries(
  PRESETS.map((preset) => [preset.id, preset]),
);

export const FEATURED_PRESET: Preset =
  PRESET_MAP[FEATURED_PRESET_ID] ?? PRESETS[0];

export interface CustomPalette {
  id: string;
  label: string;
  colors: [string, string];
}

export const CUSTOM_PALETTES: CustomPalette[] = [
  { id: 'aurora', label: 'Aurora', colors: ['#6d7cf5', '#37b3a5'] },
  { id: 'ember', label: 'Ember', colors: ['#e58a54', '#8f3f2f'] },
  { id: 'tide', label: 'Tide', colors: ['#4e94c8', '#1f4568'] },
  { id: 'moss', label: 'Moss', colors: ['#7f9e6e', '#395445'] },
  { id: 'dusk', label: 'Dusk', colors: ['#b585c9', '#674b8f'] },
  { id: 'honey', label: 'Honey', colors: ['#e3b47b', '#8b5a31'] },
];

export const DEFAULT_CUSTOM_ACCENT: [string, string] = CUSTOM_PALETTES[0].colors;
