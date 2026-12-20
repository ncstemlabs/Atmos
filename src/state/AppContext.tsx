import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AtmosAudioEngine } from '../audio/engine';
import { PRESETS } from '../data/presets';
import { SOUND_MAP } from '../data/sounds';
import {
  clearAtmosStorage,
  loadFavorites,
  loadPreferences,
  loadSavedMixes,
  loadSession,
  loadThemePreference,
  saveFavorites,
  savePreferences,
  saveSavedMixes,
  saveSession,
  saveThemePreference,
  type StoredPreferences,
} from '../lib/persistence';
import {
  defaultSession,
  draftFromPreset,
  draftFromSavedMix,
  sessionFromPreset,
  sessionFromSavedMix,
} from '../lib/soundscapes';
import type {
  CurrentSession,
  DialogState,
  LayerRuntimeState,
  MixLayer,
  Preset,
  ResolvedTheme,
  RouteName,
  SavedMix,
  SleepTimerState,
  ThemePreference,
  ToastItem,
  ToastOptions,
} from '../types';
import { clamp, cloneLayers, createId, formatMinutesLabel } from '../lib/utils';

function parseRoute(pathname: string): RouteName {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/discover') return 'discover';
  if (path === '/mixer') return 'mixer';
  return 'player';
}

interface SaveMixInput {
  name: string;
  description: string;
  accent: [string, string];
  asNew?: boolean;
}

interface ImportMixInput {
  name: string;
  description: string;
  accent: [string, string];
  layers: MixLayer[];
}

export interface AppContextValue {
  route: RouteName;
  navigate: (route: RouteName) => void;

  themePref: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setThemePref: (preference: ThemePreference) => void;
  toggleTheme: () => void;

  masterVolume: number;
  masterMuted: boolean;
  fadesEnabled: boolean;
  setMasterVolume: (volume: number) => void;
  toggleMasterMuted: () => void;
  setFadesEnabled: (enabled: boolean) => void;

  favorites: string[];
  toggleFavorite: (id: string) => void;
  savedMixes: SavedMix[];
  saveCurrentMix: (input: SaveMixInput) => SavedMix | null;
  importSavedMix: (input: ImportMixInput) => SavedMix | null;
  deleteSavedMix: (id: string) => void;

  current: CurrentSession;
  isPlaying: boolean;
  hasPlayed: boolean;
  layerStates: Record<string, LayerRuntimeState | undefined>;

  togglePlay: () => Promise<void>;
  pause: () => void;
  playPresetToggle: (preset: Preset) => Promise<void>;
  playSavedToggle: (mix: SavedMix) => Promise<void>;
  openSavedMix: (mix: SavedMix) => void;
  loadPresetIntoMixer: (preset: Preset) => void;
  copyMixToMixer: (mix: SavedMix) => void;
  nextSoundscape: (direction: 1 | -1) => Promise<void>;

  addSound: (soundId: string, volume?: number) => void;
  removeSound: (soundId: string) => void;
  setLayerVolume: (soundId: string, volume: number) => void;
  toggleLayerMute: (soundId: string) => void;
  resetMixer: () => void;
  retryLayer: (soundId: string) => void;

  sleepTimer: SleepTimerState | null;
  setSleepTimer: (minutes: number | null) => void;

  toasts: ToastItem[];
  pushToast: (message: string, options?: ToastOptions) => void;
  dismissToast: (id: string) => void;

  dialog: DialogState | null;
  openDialog: (dialog: DialogState) => void;
  closeDialog: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  // ---------------------------------------------------------------------------
  // Theme
  // ---------------------------------------------------------------------------
  const [themePref, setThemePrefState] = useState<ThemePreference>(() => loadThemePreference());
  const [systemDark, setSystemDark] = useState<boolean>(() => {
    try {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return true;
    }
  });
  const resolvedTheme: ResolvedTheme =
    themePref === 'system' ? (systemDark ? 'dark' : 'light') : themePref;

  useEffect(() => {
    let media: MediaQueryList;
    try {
      media = window.matchMedia('(prefers-color-scheme: dark)');
    } catch {
      return;
    }
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.style.colorScheme = resolvedTheme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolvedTheme === 'dark' ? '#0a0a0d' : '#f4f2ed');
  }, [resolvedTheme]);

  const setThemePref = useCallback((preference: ThemePreference) => {
    setThemePrefState(preference);
    saveThemePreference(preference);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemePrefState((previous) => {
      const currentResolved = previous === 'system' ? (systemDark ? 'dark' : 'light') : previous;
      const next: ThemePreference = currentResolved === 'dark' ? 'light' : 'dark';
      saveThemePreference(next);
      return next;
    });
  }, [systemDark]);

  // ---------------------------------------------------------------------------
  // Routing (History API, SPA fallback handled by Vercel)
  // ---------------------------------------------------------------------------
  const [route, setRoute] = useState<RouteName>(() => parseRoute(window.location.pathname));

  useEffect(() => {
    const onPop = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: RouteName) => {
    const path = next === 'player' ? '/' : `/${next}`;
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
    setRoute(next);
    window.scrollTo(0, 0);
  }, []);

  // ---------------------------------------------------------------------------
  // Preferences
  // ---------------------------------------------------------------------------
  const [initialPrefs] = useState<StoredPreferences>(() => loadPreferences());
  const [masterVolume, setMasterVolumeState] = useState(initialPrefs.masterVolume);
  const [masterMuted, setMasterMutedState] = useState(initialPrefs.masterMuted);
  const [fadesEnabled, setFadesEnabledState] = useState(initialPrefs.fadesEnabled);

  useEffect(() => {
    savePreferences({ masterVolume, masterMuted, fadesEnabled });
  }, [masterVolume, masterMuted, fadesEnabled]);

  // ---------------------------------------------------------------------------
  // Persisted library data
  // ---------------------------------------------------------------------------
  const [favorites, setFavorites] = useState<string[]>(() => loadFavorites());
  const [savedMixes, setSavedMixes] = useState<SavedMix[]>(() => loadSavedMixes());
  const [current, setCurrent] = useState<CurrentSession>(() => loadSession() ?? defaultSession());

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveSavedMixes(savedMixes);
  }, [savedMixes]);

  useEffect(() => {
    saveSession(current);
  }, [current]);

  // ---------------------------------------------------------------------------
  // Toasts & dialogs
  // ---------------------------------------------------------------------------
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimers = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    setToasts((previous) => previous.filter((toast) => toast.id !== id));
    const timer = toastTimers.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimers.current.delete(id);
    }
  }, []);

  const pushToast = useCallback(
    (message: string, options?: ToastOptions) => {
      const id = createId('toast');
      const duration = options?.duration ?? (options?.action ? 6000 : 3800);
      const item: ToastItem = {
        id,
        message,
        tone: options?.tone ?? 'default',
        action: options?.action,
      };
      setToasts((previous) => [...previous.slice(-2), item]);
      const timer = window.setTimeout(() => dismissToast(id), duration);
      toastTimers.current.set(id, timer);
    },
    [dismissToast],
  );

  useEffect(() => {
    const timers = toastTimers.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const [dialog, setDialog] = useState<DialogState | null>(null);
  const openDialog = useCallback((next: DialogState) => setDialog(next), []);
  const closeDialog = useCallback(() => setDialog(null), []);

  // ---------------------------------------------------------------------------
  // Audio engine
  // ---------------------------------------------------------------------------
  const [layerStates, setLayerStates] = useState<Record<string, LayerRuntimeState | undefined>>({});
  const pushToastRef = useRef(pushToast);
  useEffect(() => {
    pushToastRef.current = pushToast;
  }, [pushToast]);

  const lastErrorToastRef = useRef(0);
  const engineRef = useRef<AtmosAudioEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new AtmosAudioEngine({
      onLayerState: (soundId, state) => {
        setLayerStates((previous) => {
          const next = { ...previous };
          if (state) next[soundId] = state;
          else delete next[soundId];
          return next;
        });
      },
      onError: () => {
        const now = Date.now();
        if (now - lastErrorToastRef.current > 1600) {
          lastErrorToastRef.current = now;
          pushToastRef.current(
            'A sound could not be loaded. Check your connection, then try again.',
            { tone: 'error' },
          );
        }
      },
    });
  }
  const engine = engineRef.current;

  const isPlayingRef = useRef(false);
  const [isPlaying, setIsPlayingState] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);

  const setIsPlaying = useCallback((value: boolean) => {
    isPlayingRef.current = value;
    setIsPlayingState(value);
  }, []);

  useEffect(() => {
    engine.setMasterVolume(initialPrefs.masterVolume);
    engine.setMasterMuted(initialPrefs.masterMuted);
    engine.setFadesEnabled(initialPrefs.fadesEnabled);
  }, [engine, initialPrefs]);

  // Reconcile the live audio graph whenever layers change. If playback is
  // paused, the engine only stores the desired state until the next play().
  useEffect(() => {
    engine.syncLayers(current.layers);
  }, [engine, current.layers]);

  const setMasterVolume = useCallback(
    (value: number) => {
      const next = clamp(value);
      setMasterVolumeState(next);
      engine.setMasterVolume(next);
      if (masterMuted) {
        setMasterMutedState(false);
        engine.setMasterMuted(false);
      }
    },
    [engine, masterMuted],
  );

  const toggleMasterMuted = useCallback(() => {
    setMasterMutedState((previous) => {
      const next = !previous;
      engine.setMasterMuted(next);
      return next;
    });
  }, [engine]);

  const setFadesEnabled = useCallback(
    (enabled: boolean) => {
      setFadesEnabledState(enabled);
      engine.setFadesEnabled(enabled);
    },
    [engine],
  );

  const beginPlayback = useCallback(
    async (layers: MixLayer[]): Promise<boolean> => {
      try {
        await engine.play(layers);
        setIsPlaying(true);
        setHasPlayed(true);
        return true;
      } catch {
        setIsPlaying(false);
        pushToastRef.current(
          'Audio could not start. Check that this tab is allowed to play sound, then try again.',
          { tone: 'error' },
        );
        return false;
      }
    },
    [engine, setIsPlaying],
  );

  const pause = useCallback(() => {
    if (!isPlayingRef.current) return;
    engine.pause(0.45);
    setIsPlaying(false);
  }, [engine, setIsPlaying]);

  const togglePlay = useCallback(async () => {
    if (isPlayingRef.current) {
      pause();
      return;
    }
    if (current.layers.length === 0) {
      pushToast('Add a sound to start listening.', {
        action: { label: 'Open Mixer', onClick: () => navigate('mixer') },
      });
      return;
    }
    await beginPlayback(current.layers);
  }, [beginPlayback, current.layers, navigate, pause, pushToast]);

  const playPresetToggle = useCallback(
    async (preset: Preset) => {
      const same = current.kind === 'preset' && current.id === preset.id;
      if (same) {
        await togglePlay();
        return;
      }
      setCurrent(sessionFromPreset(preset));
      if (isPlayingRef.current) {
        setHasPlayed(true);
        return;
      }
      await beginPlayback(preset.layers);
    },
    [beginPlayback, current.id, current.kind, togglePlay],
  );

  const playSavedToggle = useCallback(
    async (mix: SavedMix) => {
      const same = current.kind === 'custom' && current.id === mix.id;
      if (same) {
        await togglePlay();
        return;
      }
      setCurrent(sessionFromSavedMix(mix));
      if (isPlayingRef.current) {
        setHasPlayed(true);
        return;
      }
      await beginPlayback(mix.layers);
    },
    [beginPlayback, current.id, current.kind, togglePlay],
  );

  const openSavedMix = useCallback((mix: SavedMix) => {
    // Opening a saved mix loads it into the console without starting audio on
    // its own. If something is already playing, the live layers cross-fade.
    setCurrent(sessionFromSavedMix(mix));
    setHasPlayed(isPlayingRef.current);
  }, []);

  const loadPresetIntoMixer = useCallback(
    (preset: Preset) => {
      if (isPlayingRef.current) {
        engine.pause(0.25);
        setIsPlaying(false);
      }
      setCurrent(draftFromPreset(preset));
      setHasPlayed(false);
      navigate('mixer');
      pushToast(`${preset.title} is ready in the Mixer.`);
    },
    [engine, navigate, pushToast, setIsPlaying],
  );

  const copyMixToMixer = useCallback(
    (mix: SavedMix) => {
      if (isPlayingRef.current) {
        engine.pause(0.25);
        setIsPlaying(false);
      }
      setCurrent(draftFromSavedMix(mix));
      setHasPlayed(false);
      navigate('mixer');
      pushToast(`${mix.name} copied to the Mixer.`);
    },
    [engine, navigate, pushToast, setIsPlaying],
  );

  const nextSoundscape = useCallback(
    async (direction: 1 | -1) => {
      const count = PRESETS.length;
      const index =
        current.kind === 'preset' && current.id
          ? PRESETS.findIndex((preset) => preset.id === current.id)
          : -1;
      const nextIndex =
        index >= 0 ? (index + direction + count) % count : direction === 1 ? 0 : count - 1;
      const next = PRESETS[nextIndex];
      if (!next) return;
      setCurrent(sessionFromPreset(next));
      if (isPlayingRef.current) {
        setHasPlayed(true);
        return;
      }
      await beginPlayback(next.layers);
    },
    [beginPlayback, current.id, current.kind],
  );

  // ---------------------------------------------------------------------------
  // Layer editing
  // ---------------------------------------------------------------------------
  const addSound = useCallback((soundId: string, volume = 0.6) => {
    if (!SOUND_MAP[soundId]) return;
    setCurrent((previous) => {
      if (previous.layers.some((layer) => layer.soundId === soundId)) return previous;
      return {
        ...previous,
        layers: [...previous.layers, { soundId, volume: clamp(volume), muted: false }],
      };
    });
  }, []);

  const removeSound = useCallback(
    (soundId: string) => {
      const remainingCount = current.layers.filter((layer) => layer.soundId !== soundId).length;
      if (remainingCount === current.layers.length) return;
      setCurrent((previous) => ({
        ...previous,
        layers: previous.layers.filter((layer) => layer.soundId !== soundId),
      }));
      if (remainingCount === 0) {
        if (isPlayingRef.current) {
          engine.pause(0.3);
          setIsPlaying(false);
        }
        setHasPlayed(false);
      }
    },
    [current.layers, engine, setIsPlaying],
  );

  const setLayerVolume = useCallback((soundId: string, volume: number) => {
    const nextVolume = clamp(volume);
    setCurrent((previous) => ({
      ...previous,
      layers: previous.layers.map((layer) =>
        layer.soundId === soundId ? { ...layer, volume: nextVolume } : layer,
      ),
    }));
  }, []);

  const toggleLayerMute = useCallback((soundId: string) => {
    setCurrent((previous) => ({
      ...previous,
      layers: previous.layers.map((layer) =>
        layer.soundId === soundId ? { ...layer, muted: !layer.muted } : layer,
      ),
    }));
  }, []);

  const resetMixer = useCallback(() => {
    if (current.layers.length === 0) {
      pushToast('The Mixer is already empty.');
      return;
    }
    const previousLayers = cloneLayers(current.layers);
    const snapshot = current;
    if (isPlayingRef.current) {
      engine.pause(0.25);
      setIsPlaying(false);
    }
    setCurrent((previous) => ({ ...previous, layers: [] }));
    setHasPlayed(false);
    pushToast('Mixer cleared.', {
      action: {
        label: 'Undo',
        onClick: () => {
          setCurrent((previous) => {
            if (
              previous.kind !== snapshot.kind ||
              previous.id !== snapshot.id ||
              previous.title !== snapshot.title
            ) {
              return previous;
            }
            return { ...previous, layers: previousLayers };
          });
          pushToastRef.current('Mixer restored.', { tone: 'success' });
        },
      },
    });
  }, [current, engine, pushToast, setIsPlaying]);

  const retryLayer = useCallback(
    (soundId: string) => {
      engine.retryLayer(soundId);
    },
    [engine],
  );

  // ---------------------------------------------------------------------------
  // Saved mixes & favorites
  // ---------------------------------------------------------------------------
  const toggleFavorite = useCallback((id: string) => {
    setFavorites((previous) =>
      previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id],
    );
  }, []);

  const saveCurrentMix = useCallback(
    (input: SaveMixInput): SavedMix | null => {
      const name = input.name.trim().slice(0, 48);
      const description = input.description.trim().slice(0, 140) || 'A custom atmosphere.';
      if (!name || current.layers.length === 0) return null;

      const now = Date.now();
      const existing =
        !input.asNew && current.kind === 'custom' && current.id
          ? savedMixes.find((mix) => mix.id === current.id)
          : undefined;
      const layers = cloneLayers(current.layers);
      const accent: [string, string] = [input.accent[0], input.accent[1]];

      const mix: SavedMix = existing
        ? { ...existing, name, description, layers, accent, updatedAt: now }
        : {
            id: createId('mix'),
            name,
            description,
            layers,
            accent,
            createdAt: now,
            updatedAt: now,
          };

      setSavedMixes((previous) =>
        existing ? previous.map((item) => (item.id === mix.id ? mix : item)) : [mix, ...previous],
      );
      setCurrent({
        kind: 'custom',
        id: mix.id,
        title: name,
        description,
        category: 'Your Mix',
        art: 'custom',
        accent: [accent[0], accent[1]],
        layers: cloneLayers(layers),
      });
      return mix;
    },
    [current, savedMixes],
  );

  const importSavedMix = useCallback((input: ImportMixInput): SavedMix | null => {
    const name = input.name.trim().slice(0, 48) || 'Shared atmosphere';
    const description = input.description.trim().slice(0, 140) || 'A shared atmosphere.';
    const layers: MixLayer[] = [];
    for (const layer of input.layers) {
      if (!SOUND_MAP[layer.soundId]) continue;
      if (layers.some((item) => item.soundId === layer.soundId)) continue;
      layers.push({
        soundId: layer.soundId,
        volume: clamp(layer.volume),
        muted: Boolean(layer.muted),
      });
    }
    if (layers.length === 0) return null;

    const now = Date.now();
    const mix: SavedMix = {
      id: createId('mix'),
      name,
      description,
      layers,
      accent: [input.accent[0], input.accent[1]],
      createdAt: now,
      updatedAt: now,
    };
    setSavedMixes((previous) => [mix, ...previous]);
    return mix;
  }, []);

  const deleteSavedMix = useCallback(
    (id: string) => {
      setSavedMixes((previous) => previous.filter((mix) => mix.id !== id));
      setFavorites((previous) => previous.filter((item) => item !== id));
      if (current.kind === 'custom' && current.id === id) {
        setCurrent((previous) => ({ ...previous, kind: 'draft', id: null }));
      }
    },
    [current.id, current.kind],
  );

  // ---------------------------------------------------------------------------
  // Sleep timer
  // ---------------------------------------------------------------------------
  const [sleepTimer, setSleepTimerState] = useState<SleepTimerState | null>(null);
  const sleepTimeoutRef = useRef<number | null>(null);

  const clearSleepTimeout = useCallback(() => {
    if (sleepTimeoutRef.current !== null) {
      window.clearTimeout(sleepTimeoutRef.current);
      sleepTimeoutRef.current = null;
    }
  }, []);

  const setSleepTimer = useCallback(
    (minutes: number | null) => {
      clearSleepTimeout();
      if (minutes === null) {
        setSleepTimerState(null);
        pushToast('Sleep timer turned off.');
        return;
      }
      const safeMinutes = Math.round(clamp(minutes, 1, 600));
      const endsAt = Date.now() + safeMinutes * 60_000;
      setSleepTimerState({ minutes: safeMinutes, endsAt });
      pushToast(`Sleep timer set for ${formatMinutesLabel(safeMinutes)}.`);
      sleepTimeoutRef.current = window.setTimeout(
        () => {
          sleepTimeoutRef.current = null;
          setSleepTimerState(null);
          if (isPlayingRef.current) {
            engine.pause(3.5);
            setIsPlaying(false);
            pushToastRef.current('Sleep timer ended. Rest easy.');
          } else {
            pushToastRef.current('Sleep timer ended.');
          }
        },
        safeMinutes * 60_000,
      );
    },
    [clearSleepTimeout, engine, pushToast, setIsPlaying],
  );

  useEffect(
    () => () => {
      if (sleepTimeoutRef.current !== null) window.clearTimeout(sleepTimeoutRef.current);
    },
    [],
  );

  // ---------------------------------------------------------------------------
  // Optional OS media controls (lock screen / hardware keys)
  // ---------------------------------------------------------------------------
  const mediaActionsRef = useRef<{
    togglePlay: () => Promise<void>;
    pause: () => void;
    nextSoundscape: (direction: 1 | -1) => Promise<void>;
  }>({
    togglePlay: async () => {},
    pause: () => {},
    nextSoundscape: async () => {},
  });
  mediaActionsRef.current = { togglePlay, pause, nextSoundscape };

  useEffect(() => {
    if (
      typeof navigator === 'undefined' ||
      !('mediaSession' in navigator) ||
      typeof MediaMetadata === 'undefined'
    ) {
      return;
    }
    const setAction = (action: MediaSessionAction, handler: MediaSessionActionHandler) => {
      try {
        navigator.mediaSession.setActionHandler(action, handler);
      } catch {
        // Some actions are not supported on every browser.
      }
    };
    try {
      const base = `${window.location.origin}${import.meta.env.BASE_URL}`;
      navigator.mediaSession.metadata = new MediaMetadata({
        title: current.title,
        artist: 'Atmos',
        album: current.category,
        artwork:
          current.art !== 'custom'
            ? [
                {
                  src: `${base}artwork/${current.art}-640.webp`,
                  sizes: '640x346',
                  type: 'image/webp',
                },
              ]
            : [],
      });
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      setAction('play', () => {
        void mediaActionsRef.current.togglePlay();
      });
      setAction('pause', () => {
        mediaActionsRef.current.pause();
      });
      setAction('previoustrack', () => {
        void mediaActionsRef.current.nextSoundscape(-1);
      });
      setAction('nexttrack', () => {
        void mediaActionsRef.current.nextSoundscape(1);
      });
    } catch {
      // Media Session metadata is an enhancement, never a requirement.
    }
  }, [current.title, current.category, current.art, isPlaying]);

  const value: AppContextValue = {
    route,
    navigate,
    themePref,
    resolvedTheme,
    setThemePref,
    toggleTheme,
    masterVolume,
    masterMuted,
    fadesEnabled,
    setMasterVolume,
    toggleMasterMuted,
    setFadesEnabled,
    favorites,
    toggleFavorite,
    savedMixes,
    saveCurrentMix,
    importSavedMix,
    deleteSavedMix,
    current,
    isPlaying,
    hasPlayed,
    layerStates,
    togglePlay,
    pause,
    playPresetToggle,
    playSavedToggle,
    openSavedMix,
    loadPresetIntoMixer,
    copyMixToMixer,
    nextSoundscape,
    addSound,
    removeSound,
    setLayerVolume,
    toggleLayerMute,
    resetMixer,
    retryLayer,
    sleepTimer,
    setSleepTimer,
    toasts,
    pushToast,
    dismissToast,
    dialog,
    openDialog,
    closeDialog,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider.');
  return value;
}

export { clearAtmosStorage };
