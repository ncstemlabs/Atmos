import { useEffect, useState } from 'react';
import {
  AudioLines,
  Heart,
  Headphones,
  LoaderCircle,
  Maximize2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SOUND_MAP } from '../data/sounds';
import { useApp } from '../state/AppContext';
import { cn } from '../lib/utils';
import { Artwork } from '../components/ui/Artwork';
import { EmptyState } from '../components/ui/EmptyState';
import { Equalizer } from '../components/ui/Equalizer';
import { SleepCountdown } from '../components/ui/SleepCountdown';
import { Slider } from '../components/ui/Slider';
import { ImmersivePlayer } from '../components/ImmersivePlayer';
import { LayerRow } from '../components/LayerRow';

export function PlayerPage() {
  const {
    current,
    isPlaying,
    hasPlayed,
    layerStates,
    togglePlay,
    nextSoundscape,
    favorites,
    toggleFavorite,
    sleepTimer,
    openDialog,
    masterVolume,
    masterMuted,
    setMasterVolume,
    toggleMasterMuted,
    setLayerVolume,
    toggleLayerMute,
    removeSound,
    retryLayer,
    navigate,
  } = useApp();
  const [immersiveOpen, setImmersiveOpen] = useState(false);

  useEffect(() => {
    if (!immersiveOpen) return;
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setImmersiveOpen(false);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, [immersiveOpen]);

  const enterImmersive = () => {
    setImmersiveOpen(true);
    try {
      if (document.documentElement.requestFullscreen) {
        const result = document.documentElement.requestFullscreen();
        if (result && typeof result.catch === 'function') result.catch(() => undefined);
      }
    } catch {
      // The overlay still covers the screen when fullscreen is unavailable.
    }
  };

  const favoriteId =
    (current.kind === 'preset' || current.kind === 'custom') && current.id ? current.id : null;
  const favorited = favoriteId ? favorites.includes(favoriteId) : false;
  const canFavorite = Boolean(favoriteId);

  const layerEntries = current.layers.map((layer) => ({
    layer,
    state: layerStates[layer.soundId],
  }));
  const states = layerEntries.map((entry) => entry.state);
  const anyPlaying = states.includes('playing');
  const anyError = states.includes('error');
  const anyLoading = states.includes('loading') || (isPlaying && states.includes(undefined));
  const loadingAll = isPlaying && !anyPlaying && anyLoading;

  let statusLabel: string;
  if (isPlaying) {
    if (anyPlaying) statusLabel = anyLoading ? 'Playing · tuning in more' : 'Playing';
    else if (anyError && !anyLoading) statusLabel = 'Couldn’t load sounds';
    else statusLabel = 'Tuning in…';
  } else if (hasPlayed) {
    statusLabel = 'Paused';
  } else {
    statusLabel = current.layers.length === 0 ? 'Ready when you add sounds' : 'Ready when you are';
  }

  const favoriteTitle = canFavorite
    ? favorited
      ? 'Remove from favorites'
      : 'Add to favorites'
    : 'Open the Mixer to save this mix first';

  return (
    <div className="player-page">
      <div className="player-topline">
        <p className="eyebrow player-status">
          <span className={cn('status-dot', isPlaying && 'is-live')} aria-hidden="true" />
          {statusLabel}
        </p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={enterImmersive}>
          <Maximize2 size={15} aria-hidden="true" /> Immersive
        </button>
      </div>

      <section className="player-hero" aria-labelledby="player-title">
        <div className={cn('player-art', isPlaying && 'is-playing')}>
          <Artwork
            art={current.art}
            accent={current.accent}
            eager
            sizes="(max-width: 960px) 92vw, 560px"
          />
          <span className="player-art-badge">
            <Equalizer active={isPlaying} />
            {current.layers.length}{' '}
            {current.layers.length === 1 ? 'layer' : 'layers'}
          </span>
        </div>

        <div className="player-info">
          <p className="eyebrow">{current.category}</p>
          <h1 id="player-title" className="player-title">
            {current.title}
          </h1>
          <p className="player-desc">{current.description}</p>

          <div className="player-tags" aria-label="Sounds in this mix">
            {current.layers.length > 0 ? (
              current.layers.map((layer) => {
                const sound = SOUND_MAP[layer.soundId];
                if (!sound) return null;
                const Icon = sound.icon;
                return (
                  <span
                    key={layer.soundId}
                    className={cn('layer-chip', layer.muted && 'is-muted')}
                  >
                    <Icon size={12} aria-hidden="true" />
                    {sound.name}
                  </span>
                );
              })
            ) : (
              <span className="player-empty-hint">No sounds yet</span>
            )}
          </div>

          <div className="transport-row">
            <div className="transport-main">
              <button
                type="button"
                className="icon-btn icon-btn-lg"
                onClick={() => void nextSoundscape(-1)}
                aria-label="Previous soundscape"
                title="Previous soundscape"
              >
                <SkipBack size={20} fill="currentColor" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="play-button"
                onClick={() => void togglePlay()}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {loadingAll ? (
                  <LoaderCircle size={27} className="spin" aria-hidden="true" />
                ) : isPlaying ? (
                  <Pause size={27} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Play size={27} fill="currentColor" className="play-glyph" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                className="icon-btn icon-btn-lg"
                onClick={() => void nextSoundscape(1)}
                aria-label="Next soundscape"
                title="Next soundscape"
              >
                <SkipForward size={20} fill="currentColor" aria-hidden="true" />
              </button>
            </div>

            <div className="transport-secondary">
              <button
                type="button"
                className={cn('icon-btn icon-btn-lg', favorited && 'is-fav')}
                onClick={() => {
                  if (favoriteId) toggleFavorite(favoriteId);
                }}
                disabled={!canFavorite}
                aria-pressed={canFavorite ? favorited : undefined}
                aria-label={
                  favorited ? `Remove ${current.title} from favorites` : `Add ${current.title} to favorites`
                }
                title={favoriteTitle}
              >
                <Heart size={19} fill={favorited ? 'currentColor' : 'none'} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={cn('icon-btn icon-btn-lg', sleepTimer && 'is-active-soft')}
                onClick={() => openDialog({ type: 'sleep' })}
                aria-label="Sleep timer"
                title="Sleep timer"
              >
                <Timer size={19} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="volume-row">
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              onClick={toggleMasterMuted}
              aria-label={masterMuted ? 'Unmute' : 'Mute'}
              title={masterMuted ? 'Unmute' : 'Mute'}
            >
              {masterMuted ? (
                <VolumeX size={17} aria-hidden="true" />
              ) : (
                <Volume2 size={17} aria-hidden="true" />
              )}
            </button>
            <Slider
              value={masterVolume}
              onChange={setMasterVolume}
              ariaLabel="Master volume"
            />
            <span className="volume-value" aria-hidden="true">
              {Math.round(masterVolume * 100)}%
            </span>
          </div>

          {sleepTimer ? (
            <SleepCountdown endsAt={sleepTimer.endsAt} minutes={sleepTimer.minutes} />
          ) : (
            <p className="player-session-note">
              <Headphones size={14} aria-hidden="true" />
              {current.layers.length === 0
                ? 'Add a few sounds in the Mixer to begin.'
                : 'Layers play in a seamless, endless loop. Pause whenever you like.'}
            </p>
          )}
        </div>
      </section>

      <section className="layers-panel card" aria-labelledby="layers-title">
        <div className="panel-head">
          <div>
            <p className="eyebrow">Sound layers</p>
            <h2 id="layers-title">Active sound layers</h2>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => navigate('mixer')}
          >
            <SlidersHorizontal size={15} aria-hidden="true" /> Open in Mixer
          </button>
        </div>

        {current.layers.length > 0 ? (
          <ul className="layer-list">
            {layerEntries.map(({ layer, state }) => (
              <LayerRow
                key={layer.soundId}
                layer={layer}
                state={state}
                isPlaying={isPlaying}
                onVolume={(value) => setLayerVolume(layer.soundId, value)}
                onToggleMute={() => toggleLayerMute(layer.soundId)}
                onRemove={() => removeSound(layer.soundId)}
                onRetry={() => retryLayer(layer.soundId)}
              />
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={AudioLines}
            title="This soundscape is quiet"
            body="Add a few sounds in the Mixer, or explore the collection for a new atmosphere."
          >
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => navigate('mixer')}
            >
              <SlidersHorizontal size={15} aria-hidden="true" /> Open Mixer
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => navigate('discover')}
            >
              Discover soundscapes
            </button>
          </EmptyState>
        )}
      </section>

      {immersiveOpen ? <ImmersivePlayer onExit={() => setImmersiveOpen(false)} /> : null}
    </div>
  );
}
