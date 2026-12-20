import { useEffect, useRef, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import {
  Minimize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SOUND_MAP } from '../data/sounds';
import { useApp } from '../state/AppContext';
import { cn } from '../lib/utils';
import { Artwork } from './ui/Artwork';
import { Equalizer } from './ui/Equalizer';
import { LogoMark } from './ui/Logo';
import { SleepCountdown } from './ui/SleepCountdown';
import { Slider } from './ui/Slider';

const PARTICLES = [
  { left: '7%', delay: '0s', duration: '19s', size: 3 },
  { left: '15%', delay: '6s', duration: '23s', size: 2 },
  { left: '24%', delay: '2s', duration: '17s', size: 2 },
  { left: '33%', delay: '10s', duration: '25s', size: 3 },
  { left: '44%', delay: '4s', duration: '21s', size: 2 },
  { left: '53%', delay: '13s', duration: '24s', size: 2 },
  { left: '62%', delay: '1s', duration: '18s', size: 3 },
  { left: '71%', delay: '8s', duration: '22s', size: 2 },
  { left: '80%', delay: '5s', duration: '20s', size: 2 },
  { left: '89%', delay: '11s', duration: '26s', size: 3 },
  { left: '94%', delay: '3s', duration: '19s', size: 2 },
  { left: '39%', delay: '15s', duration: '27s', size: 2 },
];

export function ImmersivePlayer({ onExit }: { onExit: () => void }) {
  const {
    current,
    isPlaying,
    hasPlayed,
    layerStates,
    togglePlay,
    nextSoundscape,
    masterVolume,
    masterMuted,
    setMasterVolume,
    toggleMasterMuted,
    sleepTimer,
    openDialog,
  } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const appRoot = document.getElementById('root');
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    // The overlay lives in a portal on <body>, so the app behind it can be
    // made inert for focus, pointer and assistive technology while it is open.
    if (appRoot) appRoot.inert = true;
    rootRef.current?.focus({ preventScroll: true });
    return () => {
      if (appRoot) appRoot.inert = false;
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && document.contains(previouslyFocused)) {
        try {
          previouslyFocused.focus({ preventScroll: true });
        } catch {
          // The trigger may no longer be available.
        }
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      // A dialog opened from Immersive (for example the sleep timer) handles
      // its own keys first. Do not let Escape close both the dialog and the player.
      if (event.defaultPrevented || document.querySelector('.modal-backdrop')) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => undefined);
        }
        onExit();
        return;
      }
      if (event.code === 'Space' && !event.repeat) {
        const target = event.target as HTMLElement | null;
        if (
          target &&
          target.closest('button, input, a, select, textarea, [role="button"], [role="slider"]')
        ) {
          return;
        }
        event.preventDefault();
        void togglePlay();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit, togglePlay]);

  const exitImmersive = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => undefined);
    }
    onExit();
  };

  const states = current.layers.map((layer) => layerStates[layer.soundId]);
  const anyPlaying = states.includes('playing');
  const anyLoading = states.includes('loading') || (isPlaying && states.includes(undefined));
  const loadingAll = isPlaying && !anyPlaying && anyLoading;
  const statusLabel = isPlaying
    ? anyPlaying
      ? 'Playing'
      : anyLoading
        ? 'Tuning in…'
        : 'Paused'
    : hasPlayed
      ? 'Paused'
      : 'Ready when you are';

  return createPortal(
    <div
      ref={rootRef}
      className={cn('immersive', isPlaying && 'is-playing')}
      role="dialog"
      aria-modal="true"
      aria-label={`Immersive player: ${current.title}`}
      tabIndex={-1}
    >
      <div
        className={cn('immersive-backdrop', current.art === 'custom' && 'is-custom')}
        style={
          current.art === 'custom'
            ? ({ '--art-a': current.accent[0], '--art-b': current.accent[1] } as CSSProperties)
            : undefined
        }
        aria-hidden="true"
      >
        {current.art !== 'custom' ? (
          <Artwork art={current.art} accent={current.accent} eager sizes="100vw" />
        ) : null}
      </div>
      <div className="immersive-veil" aria-hidden="true" />
      <div className="immersive-particles" aria-hidden="true">
        {PARTICLES.map((particle, index) => (
          <span
            key={index}
            style={{
              left: particle.left,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
              width: particle.size,
              height: particle.size,
            }}
          />
        ))}
      </div>

      <div className="immersive-scroll">
        <header className="immersive-top">
          <span className="immersive-brand">
            <LogoMark size={28} />
            <span>Atmos</span>
          </span>
          <button
            type="button"
            className="immersive-exit"
            onClick={exitImmersive}
            aria-label="Exit immersive mode"
          >
            <Minimize2 size={17} aria-hidden="true" />
            <span>Exit</span>
          </button>
        </header>

        <div className="immersive-content">
          <div className="immersive-copy">
            <p className="immersive-eyebrow">
              <Equalizer active={isPlaying} />
              <span>{statusLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{current.category}</span>
            </p>
            <h1 className="immersive-title">{current.title}</h1>
            <p className="immersive-desc">{current.description}</p>
            {current.layers.length > 0 ? (
              <div className="immersive-layers">
                {current.layers.map((layer) => {
                  const sound = SOUND_MAP[layer.soundId];
                  if (!sound) return null;
                  const Icon = sound.icon;
                  return (
                    <span
                      key={layer.soundId}
                      className={cn('immersive-chip', layer.muted && 'is-muted')}
                    >
                      <Icon size={13} aria-hidden="true" />
                      {sound.name}
                    </span>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div className="immersive-controls">
            <div className="immersive-transport">
              <button
                type="button"
                className="immersive-skip"
                onClick={() => void nextSoundscape(-1)}
                aria-label="Previous soundscape"
              >
                <SkipBack size={22} fill="currentColor" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="immersive-play"
                onClick={() => void togglePlay()}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {loadingAll ? (
                  <span className="immersive-spinner" aria-hidden="true" />
                ) : isPlaying ? (
                  <Pause size={30} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Play size={30} fill="currentColor" className="play-glyph" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                className="immersive-skip"
                onClick={() => void nextSoundscape(1)}
                aria-label="Next soundscape"
              >
                <SkipForward size={22} fill="currentColor" aria-hidden="true" />
              </button>
            </div>

            <div className="immersive-side">
              <div className="immersive-volume">
                <button
                  type="button"
                  className="immersive-icon-btn"
                  onClick={toggleMasterMuted}
                  aria-label={masterMuted ? 'Unmute' : 'Mute'}
                >
                  {masterMuted ? (
                    <VolumeX size={18} aria-hidden="true" />
                  ) : (
                    <Volume2 size={18} aria-hidden="true" />
                  )}
                </button>
                <Slider
                  value={masterVolume}
                  onChange={setMasterVolume}
                  ariaLabel="Master volume"
                  light
                />
                <span className="immersive-pct" aria-hidden="true">
                  {Math.round(masterVolume * 100)}%
                </span>
              </div>

              {sleepTimer ? (
                <button
                  type="button"
                  className="immersive-sleep-btn is-active"
                  onClick={() => openDialog({ type: 'sleep' })}
                >
                  <SleepCountdown
                    endsAt={sleepTimer.endsAt}
                    minutes={sleepTimer.minutes}
                    compact
                    light
                  />
                </button>
              ) : (
                <button
                  type="button"
                  className="immersive-sleep-btn"
                  onClick={() => openDialog({ type: 'sleep' })}
                >
                  <Timer size={15} aria-hidden="true" /> Sleep timer
                </button>
              )}
            </div>
          </div>
        </div>

        <footer className="immersive-foot">
          <span>
            {current.layers.length} {current.layers.length === 1 ? 'layer' : 'layers'}{' '}
            <span aria-hidden="true">·</span> Endless loop
          </span>
          <span className="immersive-keys">
            <kbd>Space</kbd> Play / pause <kbd>Esc</kbd> Exit
          </span>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
