import { CircleAlert, LoaderCircle, RefreshCw, Volume2, VolumeX, X } from 'lucide-react';
import { SOUND_MAP } from '../data/sounds';
import type { LayerRuntimeState, MixLayer } from '../types';
import { cn } from '../lib/utils';
import { Slider } from './ui/Slider';

interface LayerRowProps {
  layer: MixLayer;
  state?: LayerRuntimeState;
  isPlaying: boolean;
  onVolume: (value: number) => void;
  onToggleMute: () => void;
  onRemove: () => void;
  onRetry?: () => void;
}

export function LayerRow({
  layer,
  state,
  isPlaying,
  onVolume,
  onToggleMute,
  onRemove,
  onRetry,
}: LayerRowProps) {
  const sound = SOUND_MAP[layer.soundId];
  if (!sound) return null;
  const Icon = sound.icon;
  const muted = Boolean(layer.muted);
  const failed = state === 'error';
  const loading = state === 'loading' && isPlaying;

  return (
    <li className={cn('layer-row', muted && 'is-muted', failed && 'has-error')}>
      <span className={cn('sound-icon', `tint-${sound.category}`)} aria-hidden="true">
        <Icon size={18} strokeWidth={1.8} />
      </span>

      <div className="layer-info">
        <span className="layer-name">{sound.name}</span>
        {loading ? (
          <span className="layer-note">
            <LoaderCircle size={12} className="spin" aria-hidden="true" /> Loading
          </span>
        ) : null}
        {failed && isPlaying ? (
          <span className="layer-note layer-note-error">
            <CircleAlert size={12} aria-hidden="true" /> Couldn’t load
          </span>
        ) : null}
        {muted && !failed ? <span className="layer-note">Muted</span> : null}
      </div>

      <div className="layer-slider">
        {failed && isPlaying && onRetry ? (
          <div className="layer-retry">
            <span>Couldn’t load this sound.</span>
            <button type="button" className="text-btn" onClick={onRetry}>
              <RefreshCw size={13} aria-hidden="true" /> Retry
            </button>
          </div>
        ) : (
          <>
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
          </>
        )}
      </div>

      <div className="layer-actions">
        <button
          type="button"
          className={cn('icon-btn icon-btn-sm', muted && 'is-active-soft')}
          onClick={onToggleMute}
          aria-pressed={muted}
          aria-label={muted ? `Unmute ${sound.name}` : `Mute ${sound.name}`}
          title={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button
          type="button"
          className="icon-btn icon-btn-sm"
          onClick={onRemove}
          aria-label={`Remove ${sound.name}`}
          title="Remove sound"
        >
          <X size={16} />
        </button>
      </div>
    </li>
  );
}
