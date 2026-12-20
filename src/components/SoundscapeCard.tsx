import { Heart, Pause, Play, SlidersHorizontal } from 'lucide-react';
import { SOUND_MAP } from '../data/sounds';
import type { ScapeView } from '../types';
import { cn } from '../lib/utils';
import { Artwork } from './ui/Artwork';
import { Equalizer } from './ui/Equalizer';

interface SoundscapeCardProps {
  scape: ScapeView;
  isCurrent: boolean;
  isPlaying: boolean;
  isFavorite: boolean;
  onPlay: () => void;
  onAddToMixer: () => void;
  onToggleFavorite: () => void;
}

export function SoundscapeCard({
  scape,
  isCurrent,
  isPlaying,
  isFavorite,
  onPlay,
  onAddToMixer,
  onToggleFavorite,
}: SoundscapeCardProps) {
  const nowPlaying = isCurrent && isPlaying;

  return (
    <article className={cn('scape-card', isCurrent && 'is-current')}>
      <div className="scape-art">
        <Artwork
          art={scape.art}
          accent={scape.accent}
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 390px"
        />
        <span className="scape-category">{scape.category}</span>
        <button
          type="button"
          className={cn('favorite-btn', isFavorite && 'is-active')}
          aria-pressed={isFavorite}
          aria-label={
            isFavorite ? `Remove ${scape.title} from favorites` : `Add ${scape.title} to favorites`
          }
          onClick={onToggleFavorite}
        >
          <Heart size={17} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
        {isCurrent ? (
          <span className="scape-now">
            <Equalizer active={isPlaying} />
            {isPlaying ? 'Playing' : 'Current'}
          </span>
        ) : null}
      </div>

      <div className="scape-body">
        <div className="scape-heading">
          <h3>{scape.title}</h3>
          <p>{scape.description}</p>
        </div>

        <div className="scape-layers">
          {scape.layers.slice(0, 3).map((layer) => {
            const sound = SOUND_MAP[layer.soundId];
            if (!sound) return null;
            const Icon = sound.icon;
            return (
              <span className="layer-chip" key={layer.soundId}>
                <Icon size={12} aria-hidden="true" />
                {sound.name}
              </span>
            );
          })}
          {scape.layers.length > 3 ? (
            <span className="layer-chip layer-chip-more">+{scape.layers.length - 3}</span>
          ) : null}
        </div>

        <div className="scape-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onPlay}
            aria-label={nowPlaying ? `Pause ${scape.title}` : `Play ${scape.title}`}
          >
            {nowPlaying ? (
              <Pause size={15} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={15} fill="currentColor" aria-hidden="true" />
            )}
            {nowPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onAddToMixer}
            aria-label={`Add ${scape.title} to the Mixer`}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            Add to Mixer
          </button>
        </div>
      </div>
    </article>
  );
}
