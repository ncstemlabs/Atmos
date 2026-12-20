import { CircleAlert, LoaderCircle, Plus, RefreshCw, Volume2, VolumeX, X } from 'lucide-react';
import type { LayerRuntimeState, MixLayer, Sound } from '../types';
import { cn } from '../lib/utils';
import { Equalizer } from './ui/Equalizer';
import { Slider } from './ui/Slider';

interface SoundCardProps {
  sound: Sound;
  layer?: MixLayer;
  state?: LayerRuntimeState;
  isPlaying: boolean;
  onAdd: () => void;
  onRemove: () => void;
  onVolume: (value: number) => void;
  onToggleMute: () => void;
  onRetry: () => void;
}

export function SoundCard({
  sound,
  layer,
  state,
  isPlaying,
  onAdd,
  onRemove,
  onVolume,
  onToggleMute,
  onRetry,
}: SoundCardProps) {
  const Icon = sound.icon;

  if (!layer) {
    return (
      <button
        type="button"
        className="sound-card sound-card-add"
        onClick={onAdd}
        aria-label={`Add ${sound.name} to your mix`}
      >
        <span className="sound-card-head">
          <span className={cn('sound-icon', `tint-${sound.category}`)} aria-hidden="true">
            <Icon size={18} strokeWidth={1.8} />
          </span>
          <span className="sound-card-title">
            <span className="sound-card-name">{sound.name}</span>
            <span className="sound-card-desc">{sound.description}</span>
          </span>
          <span className="sound-add-icon" aria-hidden="true">
            <Plus size={17} />
          </span>
        </span>
      </button>
    );
  }

  const muted = Boolean(layer.muted);
  const failed = state === 'error';

  return (
    <article
      className={cn('sound-card', 'is-active', muted && 'is-muted', failed && 'has-error')}
      aria-label={`${sound.name} in your mix`}
    >
      <div className="sound-card-head">
        <span className={cn('sound-icon', `tint-${sound.category}`)} aria-hidden="true">
          <Icon size={18} strokeWidth={1.8} />
        </span>
        <div className="sound-card-title">
          <h3 className="sound-card-name">{sound.name}</h3>
          <p className="sound-card-desc">{sound.description}</p>
        </div>
        <span className="sound-active-ind" aria-hidden="true">
          {state === 'loading' && isPlaying ? (
            <LoaderCircle size={15} className="spin" />
          ) : (
            <Equalizer active={isPlaying && !muted && state === 'playing'} />
          )}
        </span>
      </div>
      <div className="sound-card-body">
        {failed && isPlaying ? (
          <div className="sound-error">
            <span className="sound-error-text">
              <CircleAlert size={13} aria-hidden="true" /> Couldn’t load
            </span>
            <button type="button" className="text-btn" onClick={onRetry}>
              <RefreshCw size={13} aria-hidden="true" /> Retry
            </button>
          </div>
        ) : (
          <div className="sound-card-slider">
            <Slider
              value={layer.volume}
              onChange={onVolume}
              ariaLabel={`${sound.name} volume`}
              size="sm"
              disabled={muted}
            />
            <span className="layer-value" aria-hidden="true">
              {Math.round(layer.volume * 100)}%
            </span>
          </div>
        )}
        <div className="sound-card-controls">
          <button
            type="button"
            className="chip-btn"
            onClick={onToggleMute}
            aria-pressed={muted}
            aria-label={muted ? `Unmute ${sound.name}` : `Mute ${sound.name}`}
          >
            {muted ? <VolumeX size={13} aria-hidden="true" /> : <Volume2 size={13} aria-hidden="true" />}
            {muted ? 'Muted' : 'Mute'}
          </button>
          <button
            type="button"
            className="chip-btn chip-btn-remove"
            onClick={onRemove}
            aria-label={`Remove ${sound.name}`}
          >
            <X size={13} aria-hidden="true" /> Remove
          </button>
        </div>
      </div>
    </article>
  );
}
