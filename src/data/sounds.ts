import {
  AirVent,
  AppWindow,
  AudioLines,
  AudioWaveform,
  Bell,
  Bird,
  Bug,
  Building2,
  Cat,
  Clock,
  CloudDrizzle,
  CloudLightning,
  CloudRainWind,
  Coffee,
  Disc3,
  Droplet,
  Droplets,
  Fan,
  Flame,
  Leaf,
  Library,
  Mountain,
  Plane,
  Radio,
  TrainFront,
  Trees,
  Waves,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import type { Sound, SoundCategoryId, SoundCredit } from '../types';

export interface SoundCategoryMeta {
  id: SoundCategoryId;
  label: string;
  tagline: string;
}

export const SOUND_CATEGORIES: SoundCategoryMeta[] = [
  { id: 'weather', label: 'Weather', tagline: 'Rain, thunder and moving air' },
  { id: 'nature', label: 'Nature', tagline: 'Woodland life, birds and insects' },
  { id: 'water', label: 'Water', tagline: 'Ocean swells, streams and falls' },
  { id: 'indoor', label: 'Indoor', tagline: 'Hearth, home and gentle hums' },
  { id: 'ambient', label: 'Ambient', tagline: 'Places and passing worlds' },
  { id: 'noise', label: 'Noise', tagline: 'Clean beds for focus and sleep' },
];

const CC0_URL = 'https://creativecommons.org/publicdomain/zero/1.0/';

function moodist(title: string, originalPath: string): SoundCredit {
  return {
    provider: 'Moodist',
    title,
    author: 'Moodist',
    source: 'https://github.com/remvze/moodist',
    license: 'CC0 1.0 / Pixabay Content License',
    licenseUrl: 'https://github.com/remvze/moodist#license',
    originalPath,
  };
}

function bigSoundBank(title: string, slug: string): SoundCredit {
  return {
    provider: 'BigSoundBank',
    title,
    author: 'Joseph SARDIN',
    source: `https://bigsoundbank.com/${slug}.html`,
    license: 'CC0 1.0',
    licenseUrl: CC0_URL,
  };
}

const freesoundLeaves: SoundCredit = {
  provider: 'Freesound',
  title: 'Leaves rustle in the wind',
  author: 'Cinetony',
  source: 'https://freesound.org/people/Cinetony/sounds/575380/',
  license: 'CC0 1.0',
  licenseUrl: CC0_URL,
};

interface SoundSeed {
  id: string;
  name: string;
  category: SoundCategoryId;
  description: string;
  icon: LucideIcon;
  file?: string;
  synth?: Sound['synth'];
  credit?: SoundCredit;
}

const SEEDS: SoundSeed[] = [
  // Weather
  {
    id: 'light-rain',
    name: 'Light Rain',
    category: 'weather',
    description: 'A soft, steady rainfall',
    icon: CloudDrizzle,
    file: 'audio/light-rain.mp3',
    credit: moodist('Light rain', 'rain/light-rain.mp3'),
  },
  {
    id: 'heavy-rain',
    name: 'Heavy Rain',
    category: 'weather',
    description: 'Dense rain pouring down',
    icon: CloudRainWind,
    file: 'audio/heavy-rain.mp3',
    credit: moodist('Heavy rain', 'rain/heavy-rain.mp3'),
  },
  {
    id: 'thunder',
    name: 'Thunder',
    category: 'weather',
    description: 'Deep rolling thunder',
    icon: CloudLightning,
    file: 'audio/thunder.mp3',
    credit: moodist('Thunder', 'rain/thunder.mp3'),
  },
  {
    id: 'wind',
    name: 'Wind',
    category: 'weather',
    description: 'Open air on the move',
    icon: Wind,
    file: 'audio/wind.mp3',
    credit: moodist('Wind', 'nature/wind.mp3'),
  },
  {
    id: 'rain-on-window',
    name: 'Rain on Window',
    category: 'weather',
    description: 'Raindrops tapping the glass',
    icon: AppWindow,
    file: 'audio/rain-on-window.mp3',
    credit: moodist('Rain on window', 'rain/rain-on-window.mp3'),
  },

  // Nature
  {
    id: 'forest-ambience',
    name: 'Forest Ambience',
    category: 'nature',
    description: 'A living woodland hush',
    icon: Trees,
    file: 'audio/forest-ambience.mp3',
    credit: bigSoundBank('Forest #4', 'forest-4-s2749'),
  },
  {
    id: 'birds',
    name: 'Birds',
    category: 'nature',
    description: 'Morning birdsong in the canopy',
    icon: Bird,
    file: 'audio/birds.mp3',
    credit: moodist('Birds', 'animals/birds.mp3'),
  },
  {
    id: 'crickets',
    name: 'Crickets',
    category: 'nature',
    description: 'A warm chorus after dark',
    icon: Bug,
    file: 'audio/crickets.mp3',
    credit: moodist('Crickets', 'animals/crickets.mp3'),
  },
  {
    id: 'running-stream',
    name: 'Running Stream',
    category: 'nature',
    description: 'Clear water over stones',
    icon: Droplets,
    file: 'audio/running-stream.mp3',
    credit: moodist('River', 'nature/river.mp3'),
  },
  {
    id: 'leaves-rustling',
    name: 'Leaves Rustling',
    category: 'nature',
    description: 'A breeze through the treetops',
    icon: Leaf,
    file: 'audio/leaves-rustling.mp3',
    credit: freesoundLeaves,
  },

  // Water
  {
    id: 'ocean-waves',
    name: 'Ocean Waves',
    category: 'water',
    description: 'Long, rolling ocean swells',
    icon: Waves,
    file: 'audio/ocean-waves.mp3',
    credit: moodist('Waves', 'nature/waves.mp3'),
  },
  {
    id: 'gentle-waves',
    name: 'Gentle Waves',
    category: 'water',
    description: 'Small waves on a quiet shore',
    icon: Droplet,
    file: 'audio/gentle-waves.mp3',
    credit: bigSoundBank('Beach: Small Waves', 'beach-small-waves-s0265'),
  },
  {
    id: 'waterfall',
    name: 'Waterfall',
    category: 'water',
    description: 'Water tumbling over rock',
    icon: Mountain,
    file: 'audio/waterfall.mp3',
    credit: moodist('Waterfall', 'nature/waterfall.mp3'),
  },
  {
    id: 'flowing-water',
    name: 'Flowing Water',
    category: 'water',
    description: 'A close, steady brook',
    icon: Droplet,
    file: 'audio/flowing-water.mp3',
    credit: bigSoundBank('Watercourse #1', 'watercourse-1-s3132'),
  },

  // Indoor
  {
    id: 'fireplace',
    name: 'Fireplace',
    category: 'indoor',
    description: 'Crackling logs and low flame',
    icon: Flame,
    file: 'audio/fireplace.mp3',
    credit: bigSoundBank('Fireplace #4', 'fireplace-4-s2856'),
  },
  {
    id: 'clock-ticking',
    name: 'Clock Ticking',
    category: 'indoor',
    description: 'A calm, steady tick',
    icon: Clock,
    file: 'audio/clock-ticking.mp3',
    credit: moodist('Clock', 'things/clock.mp3'),
  },
  {
    id: 'fan',
    name: 'Fan',
    category: 'indoor',
    description: 'A soft ceiling fan hum',
    icon: Fan,
    file: 'audio/fan.mp3',
    credit: moodist('Ceiling fan', 'things/ceiling-fan.mp3'),
  },
  {
    id: 'air-conditioner',
    name: 'Air Conditioner',
    category: 'indoor',
    description: 'Low, even cooling hum',
    icon: AirVent,
    file: 'audio/air-conditioner.mp3',
    credit: bigSoundBank('Air-conditioner', 'air-conditioner-s1471'),
  },
  {
    id: 'cat-purring',
    name: 'Cat Purring',
    category: 'indoor',
    description: 'A warm, contented purr',
    icon: Cat,
    file: 'audio/cat-purring.mp3',
    credit: moodist('Cat purring', 'animals/cat-purring.mp3'),
  },
  {
    id: 'vinyl-crackle',
    name: 'Vinyl Crackle',
    category: 'indoor',
    description: 'Gentle record dust and crackle',
    icon: Disc3,
    file: 'audio/vinyl-crackle.mp3',
    credit: moodist('Vinyl effect', 'things/vinyl-effect.mp3'),
  },

  // Ambient
  {
    id: 'cafe-chatter',
    name: 'Café Chatter',
    category: 'ambient',
    description: 'Low voices and warm clatter',
    icon: Coffee,
    file: 'audio/cafe-chatter.mp3',
    credit: moodist('Café', 'places/cafe.mp3'),
  },
  {
    id: 'library-ambience',
    name: 'Library Ambience',
    category: 'ambient',
    description: 'Quiet room, distant movement',
    icon: Library,
    file: 'audio/library-ambience.mp3',
    credit: moodist('Library', 'places/library.mp3'),
  },
  {
    id: 'city-ambience',
    name: 'City Ambience',
    category: 'ambient',
    description: 'Traffic and life beyond the glass',
    icon: Building2,
    file: 'audio/city-ambience.mp3',
    credit: moodist('Busy street', 'urban/busy-street.mp3'),
  },
  {
    id: 'train-interior',
    name: 'Train Interior',
    category: 'ambient',
    description: 'A steady rhythm on the rails',
    icon: TrainFront,
    file: 'audio/train-interior.mp3',
    credit: moodist('Inside a train', 'transport/inside-a-train.mp3'),
  },
  {
    id: 'airplane-cabin',
    name: 'Airplane Cabin',
    category: 'ambient',
    description: 'The hush of a cabin in flight',
    icon: Plane,
    file: 'audio/airplane-cabin.mp3',
    credit: moodist('Airplane', 'transport/airplane.mp3'),
  },
  {
    id: 'wind-chimes',
    name: 'Wind Chimes',
    category: 'ambient',
    description: 'Soft chimes in a light breeze',
    icon: Bell,
    file: 'audio/wind-chimes.mp3',
    credit: moodist('Wind chimes', 'things/wind-chimes.mp3'),
  },

  // Noise (synthesized in the browser with the Web Audio API)
  {
    id: 'white-noise',
    name: 'White Noise',
    category: 'noise',
    description: 'Even, full-spectrum static',
    icon: Radio,
    synth: 'white',
  },
  {
    id: 'pink-noise',
    name: 'Pink Noise',
    category: 'noise',
    description: 'Balanced static, softer on the ear',
    icon: AudioWaveform,
    synth: 'pink',
  },
  {
    id: 'brown-noise',
    name: 'Brown Noise',
    category: 'noise',
    description: 'Deep, warm low-end rumble',
    icon: AudioLines,
    synth: 'brown',
  },
];

export const SOUNDS: Sound[] = SEEDS.map((seed) => ({
  ...seed,
  source: seed.synth ? 'synth' : 'recording',
}));

export const SOUND_MAP: Record<string, Sound> = Object.fromEntries(
  SOUNDS.map((sound) => [sound.id, sound]),
);

export const SOUND_CATEGORY_MAP: Record<SoundCategoryId, SoundCategoryMeta> = Object.fromEntries(
  SOUND_CATEGORIES.map((category) => [category.id, category]),
) as Record<SoundCategoryId, SoundCategoryMeta>;

export function getSound(soundId: string): Sound | undefined {
  return SOUND_MAP[soundId];
}
