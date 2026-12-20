import type { CSSProperties } from 'react';
import { Heart, Pause, Play, SlidersHorizontal, Sparkles } from 'lucide-react';
import { SOUND_MAP } from '../data/sounds';
import type { ScapeView } from '../types';
import { cn } from '../lib/utils';
import { Artwork } from './ui/Artwork';
import { Equalizer } from './ui/Equalizer';

interface FeaturedSoundscapeProps {
  scape: ScapeView;
  isCurrent: boolean;
  isPlaying: boolean;
  isFavorite: boolean;
  onPlay: () => void;
  onAddToMixer: () => void;
  onToggleFavorite: () => void;
}

export function FeaturedSoundscape({
  scape,
  isCurrent,
  isPlaying,
  isFavorite,
  onPlay,
  onAddToMixer,
  onToggleFavorite,
}: FeaturedSoundscapeProps) {
  const nowPlaying = isCurrent && isPlaying;

  return (
    <section
      className="featured"
      aria-labelledby="featured-title"
      style={
        {
          '--featured-a': scape.accent[0],
          '--featured-b': scape.accent[1],
        } as CSSProperties
      }
    >
      <div className="featured-art">
        <Artwork
          art={scape.art}
          accent={scape.accent}
          eager
          sizes="(max-width: 900px) 94vw, 620px"
        />
        {isCurrent ? (
          <span className="featured-now">
            <Equalizer active={isPlaying} />
            {isPlaying ? 'Now playing' : 'Current soundscape'}
          </span>
        ) : null}
      </div>

      <div className="featured-content">
        <p className="eyebrow featured-eyebrow">
          <Sparkles size={14} aria-hidden="true" /> Featured soundscape
        </p>
        <h2 id="featured-title">{scape.title}</h2>
        <p className="featured-desc">{scape.description}</p>

        <div className="featured-layers">
          {scape.layers.map((layer) => {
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
        </div>

        <div className="featured-actions">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            onClick={onPlay}
            aria-label={nowPlaying ? `Pause ${scape.title}` : `Play ${scape.title}`}
          >
            {nowPlaying ? (
              <Pause size={17} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={17} fill="currentColor" aria-hidden="true" />
            )}
            {nowPlaying ? 'Pause' : 'Listen now'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-lg"
            onClick={onAddToMixer}
            aria-label={`Add ${scape.title} to the Mixer`}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            Add to Mixer
          </button>
          <button
            type="button"
            className={cn('icon-btn icon-btn-lg favorite-soft', isFavorite && 'is-fav')}
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `Remove ${scape.title} from favorites`
                : `Add ${scape.title} to favorites`
            }
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart size={19} fill={isFavorite ? 'currentColor' : 'none'} />
          </button>
        </div>

        <p className="featured-meta">
          {scape.layers.length} layers <span aria-hidden="true">·</span> Endless loop{' '}
          <span aria-hidden="true">·</span> Free to explore
        </p>
      </div>
    </section>
  );
}
