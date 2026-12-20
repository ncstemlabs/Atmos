import { useEffect, useRef } from 'react';
import { PRESET_MAP } from '../data/presets';
import { useApp } from '../state/AppContext';
import {
  ATMOS_BRIDGE_VERSION,
  ATMOS_COMMAND_EVENT,
  ATMOS_MIXES_EVENT,
  ATMOS_STATE_EVENT,
  buildStateSnapshot,
  isAtmosCommand,
  sanitizeSharedMix,
  toSharedMix,
  type AtmosMixesPayload,
  type AtmosStateSnapshot,
} from './bridge';

/**
 * Connects the app to the optional `atmos:*` window event contract.
 * It renders nothing and changes no behavior when no other app is listening.
 */
export function AtmosBridge() {
  const app = useApp();
  const appRef = useRef(app);
  appRef.current = app;

  useEffect(() => {
    const emitState = () => {
      const latest = appRef.current;
      const snapshot = buildStateSnapshot({
        current: latest.current,
        isPlaying: latest.isPlaying,
        hasPlayed: latest.hasPlayed,
        sleepTimer: latest.sleepTimer,
      });
      window.dispatchEvent(new CustomEvent<AtmosStateSnapshot>(ATMOS_STATE_EVENT, { detail: snapshot }));
    };

    const onCommand = (event: Event) => {
      const command = (event as CustomEvent<unknown>).detail;
      if (!isAtmosCommand(command)) return;
      const latest = appRef.current;

      switch (command.type) {
        case 'request-state':
          emitState();
          break;
        case 'request-mixes': {
          const payload: AtmosMixesPayload = {
            bridge: ATMOS_BRIDGE_VERSION,
            mixes: latest.savedMixes.map(toSharedMix),
          };
          window.dispatchEvent(new CustomEvent<AtmosMixesPayload>(ATMOS_MIXES_EVENT, { detail: payload }));
          break;
        }
        case 'import-mix': {
          const input = sanitizeSharedMix(command.mix);
          if (!input) return;
          const mix = latest.importSavedMix(input);
          if (mix) {
            latest.pushToast(`“${mix.name}” added to My mixes.`, { tone: 'success' });
          }
          break;
        }
        case 'pause':
          latest.pause();
          break;
        case 'resume':
          if (!latest.isPlaying) void latest.togglePlay();
          break;
        case 'toggle':
          void latest.togglePlay();
          break;
        case 'set-sleep-timer':
          latest.setSleepTimer(command.minutes);
          break;
        case 'play-preset': {
          const preset = PRESET_MAP[command.presetId];
          if (!preset) return;
          const isCurrent = latest.current.kind === 'preset' && latest.current.id === preset.id;
          if (isCurrent) {
            if (!latest.isPlaying) void latest.togglePlay();
            return;
          }
          void latest.playPresetToggle(preset);
          break;
        }
        case 'play-mix': {
          const mix = latest.savedMixes.find((item) => item.id === command.mixId);
          if (!mix) return;
          const isCurrent = latest.current.kind === 'custom' && latest.current.id === mix.id;
          if (isCurrent) {
            if (!latest.isPlaying) void latest.togglePlay();
            return;
          }
          void latest.playSavedToggle(mix);
          break;
        }
      }
    };

    window.addEventListener(ATMOS_COMMAND_EVENT, onCommand);
    return () => window.removeEventListener(ATMOS_COMMAND_EVENT, onCommand);
  }, []);

  useEffect(() => {
    const snapshot = buildStateSnapshot({
      current: app.current,
      isPlaying: app.isPlaying,
      hasPlayed: app.hasPlayed,
      sleepTimer: app.sleepTimer,
    });
    window.dispatchEvent(new CustomEvent<AtmosStateSnapshot>(ATMOS_STATE_EVENT, { detail: snapshot }));
  }, [app.current, app.isPlaying, app.hasPlayed, app.sleepTimer]);

  useEffect(() => {
    const payload: AtmosMixesPayload = {
      bridge: ATMOS_BRIDGE_VERSION,
      mixes: app.savedMixes.map(toSharedMix),
    };
    window.dispatchEvent(new CustomEvent<AtmosMixesPayload>(ATMOS_MIXES_EVENT, { detail: payload }));
  }, [app.savedMixes]);

  return null;
}
