import { useMemo, useState } from 'react';
import { Heart, ListMusic, Search, SlidersHorizontal } from 'lucide-react';
import {
  FEATURED_PRESET_ID,
  PRESETS,
  PRESET_CATEGORIES,
  PRESET_MAP,
} from '../data/presets';
import { SOUND_MAP } from '../data/sounds';
import { useApp } from '../state/AppContext';
import {
  presetToView,
  savedMixToView,
} from '../lib/soundscapes';
import type { PresetCategory, ScapeView } from '../types';
import { normalizeText } from '../lib/utils';
import { EmptyState } from '../components/ui/EmptyState';
import { PillGroup, type PillOption } from '../components/ui/PillGroup';
import { SearchBar } from '../components/ui/SearchBar';
import { FeaturedSoundscape } from '../components/FeaturedSoundscape';
import { SoundscapeCard } from '../components/SoundscapeCard';

type FilterId = 'all' | 'favorites' | 'yours' | PresetCategory;

const CATEGORY_BLURBS: Record<PresetCategory, string> = {
  'Rain & Storms': 'Let the weather set the pace.',
  Nature: 'Birdsong, old trees and open air.',
  Ocean: 'Slow swells and salt air.',
  'Cozy Spaces': 'Warmth you can hear.',
  'Cafés & Urban Life': 'The gentle hum of somewhere else.',
  'White Noise': 'Even sound for masking the world.',
  Sleep: 'Soft, slow atmospheres for winding down.',
  Focus: 'Steady sound for deep, unhurried work.',
  Meditation: 'Space to breathe and begin again.',
};

export function DiscoverPage() {
  const {
    savedMixes,
    favorites,
    current,
    isPlaying,
    playPresetToggle,
    playSavedToggle,
    loadPresetIntoMixer,
    copyMixToMixer,
    toggleFavorite,
    navigate,
  } = useApp();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterId>('all');

  const presetViews = useMemo(() => PRESETS.map(presetToView), []);
  const mixViews = useMemo(() => savedMixes.map(savedMixToView), [savedMixes]);
  const mixById = useMemo(
    () => new Map(savedMixes.map((mix) => [mix.id, mix])),
    [savedMixes],
  );
  const allViews = useMemo(() => [...presetViews, ...mixViews], [presetViews, mixViews]);
  const featuredPreset = useMemo(
    () => PRESETS.find((preset) => preset.id === FEATURED_PRESET_ID) ?? PRESETS[0],
    [],
  );
  const featuredView = useMemo(() => presetToView(featuredPreset), [featuredPreset]);

  const normalizedQuery = normalizeText(query.trim());
  const tokens = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];

  const results = useMemo(() => {
    const matches = (scape: ScapeView) => {
      if (tokens.length === 0) return true;
      const haystack = normalizeText(
        [
          scape.title,
          scape.description,
          scape.category,
          ...scape.layers.map((layer) => SOUND_MAP[layer.soundId]?.name ?? ''),
        ].join(' '),
      );
      return tokens.every((token) => haystack.includes(token));
    };

    return allViews
      .filter((scape) => {
        if (filter === 'favorites') return favorites.includes(scape.id);
        if (filter === 'yours') return scape.isCustom;
        if (filter === 'all') return true;
        return scape.isPreset && scape.category === filter;
      })
      .filter(matches);
  }, [allViews, favorites, filter, tokens]);

  const showFeatured = filter === 'all' && tokens.length === 0;
  const gridItems = showFeatured
    ? results.filter((scape) => !(scape.isPreset && scape.id === featuredView.id))
    : results;

  const filterOptions: PillOption[] = [
    { id: 'all', label: 'All' },
    { id: 'favorites', label: 'Favorites', icon: Heart },
    { id: 'yours', label: 'Your mixes', icon: ListMusic },
    ...PRESET_CATEGORIES.map((category) => ({ id: category, label: category })),
  ];

  const isCurrentScape = (scape: ScapeView): boolean => {
    if (scape.isCustom) return current.kind === 'custom' && current.id === scape.id;
    return current.kind === 'preset' && current.id === scape.id;
  };

  const handlePlay = (scape: ScapeView) => {
    if (scape.isCustom) {
      const mix = mixById.get(scape.id);
      if (mix) void playSavedToggle(mix);
      return;
    }
    const preset = PRESET_MAP[scape.id];
    if (preset) void playPresetToggle(preset);
  };

  const handleAddToMixer = (scape: ScapeView) => {
    if (scape.isCustom) {
      const mix = mixById.get(scape.id);
      if (mix) copyMixToMixer(mix);
      return;
    }
    const preset = PRESET_MAP[scape.id];
    if (preset) loadPresetIntoMixer(preset);
  };

  const clearFilters = () => {
    setQuery('');
    setFilter('all');
  };

  let resultsTitle = 'All soundscapes';
  let resultsSubtitle: string | undefined;
  if (tokens.length > 0) {
    resultsTitle = 'Search results';
    resultsSubtitle = `Matches for “${query.trim()}” across soundscapes and sounds.`;
  } else if (filter === 'all') {
    resultsTitle = showFeatured ? 'More to explore' : 'All soundscapes';
    resultsSubtitle = showFeatured ? 'More ways to change the room.' : undefined;
  } else if (filter === 'favorites') {
    resultsTitle = 'Favorites';
    resultsSubtitle = gridItems.length > 0 ? 'The atmospheres you keep coming back to.' : undefined;
  } else if (filter === 'yours') {
    resultsTitle = 'Your mixes';
    resultsSubtitle = gridItems.length > 0 ? 'Saved in this browser, ready whenever you are.' : undefined;
  } else {
    resultsTitle = filter;
    resultsSubtitle = CATEGORY_BLURBS[filter];
  }

  const renderEmpty = () => {
    if (tokens.length > 0) {
      return (
        <EmptyState
          icon={Search}
          title={`No matches for “${query.trim()}”`}
          body="Try a different word, or clear the filters to see the full collection."
        >
          <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
            Clear search &amp; filters
          </button>
        </EmptyState>
      );
    }
    if (filter === 'favorites') {
      return (
        <EmptyState
          icon={Heart}
          title="No favorites yet"
          body="Tap the heart on any soundscape and it will wait for you here."
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setFilter('all')}
          >
            Browse all soundscapes
          </button>
        </EmptyState>
      );
    }
    if (filter === 'yours') {
      return (
        <EmptyState
          icon={ListMusic}
          title="No saved mixes yet"
          body="Shape a mix in the Mixer and save it. It will appear here, ready to play or remix."
        >
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('mixer')}
          >
            <SlidersHorizontal size={15} aria-hidden="true" /> Open Mixer
          </button>
        </EmptyState>
      );
    }
    return (
      <EmptyState
        icon={Search}
        title="Nothing here yet"
        body="There are no soundscapes in this category right now."
      >
        <button type="button" className="btn btn-secondary btn-sm" onClick={clearFilters}>
          Show all soundscapes
        </button>
      </EmptyState>
    );
  };

  return (
    <div className="discover-page">
      <header className="page-head">
        <p className="eyebrow">Discover</p>
        <h1>
          Find your atmosphere<span className="title-dot">.</span>
        </h1>
        <p className="page-lede">
          Curated soundscapes for rest, focus and everything in between. Press play, or add one to
          the Mixer to make it yours.
        </p>
      </header>

      <div className="discover-tools">
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search soundscapes or sounds"
          ariaLabel="Search soundscapes"
          className="discover-search"
        />
        <PillGroup
          options={filterOptions}
          value={filter}
          onChange={(id) => setFilter(id as FilterId)}
          ariaLabel="Filter soundscapes by category"
          className="discover-filters"
        />
      </div>

      {showFeatured ? (
        <FeaturedSoundscape
          scape={featuredView}
          isCurrent={isCurrentScape(featuredView)}
          isPlaying={isPlaying}
          isFavorite={favorites.includes(featuredView.id)}
          onPlay={() => handlePlay(featuredView)}
          onAddToMixer={() => handleAddToMixer(featuredView)}
          onToggleFavorite={() => toggleFavorite(featuredView.id)}
        />
      ) : null}

      <section className="collection" aria-labelledby="collection-title">
        <div className="section-head">
          <div>
            <h2 id="collection-title">{resultsTitle}</h2>
            {resultsSubtitle ? <p>{resultsSubtitle}</p> : null}
          </div>
          {gridItems.length > 0 ? (
            <span className="results-count">
              {gridItems.length} {gridItems.length === 1 ? 'soundscape' : 'soundscapes'}
            </span>
          ) : null}
        </div>

        {gridItems.length > 0 ? (
          <div className="scape-grid">
            {gridItems.map((scape) => (
              <SoundscapeCard
                key={scape.id}
                scape={scape}
                isCurrent={isCurrentScape(scape)}
                isPlaying={isPlaying}
                isFavorite={favorites.includes(scape.id)}
                onPlay={() => handlePlay(scape)}
                onAddToMixer={() => handleAddToMixer(scape)}
                onToggleFavorite={() => toggleFavorite(scape.id)}
              />
            ))}
          </div>
        ) : (
          renderEmpty()
        )}
      </section>
    </div>
  );
}
