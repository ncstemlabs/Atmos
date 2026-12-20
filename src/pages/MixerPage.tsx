import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  ListMusic,
  LoaderCircle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PRESET_MAP } from '../data/presets';
import { SOUNDS, SOUND_CATEGORIES, SOUND_CATEGORY_MAP } from '../data/sounds';
import { useApp } from '../state/AppContext';
import type { LayerRuntimeState, SavedMix, SoundCategoryId } from '../types';
import {
  cn,
  formatRelativeDate,
  layersEqual,
  normalizeText,
} from '../lib/utils';
import { Artwork } from '../components/ui/Artwork';
import { EmptyState } from '../components/ui/EmptyState';
import { PillGroup, type PillOption } from '../components/ui/PillGroup';
import { SearchBar } from '../components/ui/SearchBar';
import { Slider } from '../components/ui/Slider';
import { LayerRow } from '../components/LayerRow';
import { SoundCard } from '../components/SoundCard';

type CategoryFilter = 'all' | SoundCategoryId;

const LIBRARY_CATEGORY_OPTIONS: PillOption[] = [
  { id: 'all', label: 'All' },
  ...SOUND_CATEGORIES.map((category) => ({ id: category.id, label: category.label })),
];

export function MixerPage() {
  const {
    current,
    isPlaying,
    hasPlayed,
    layerStates,
    togglePlay,
    addSound,
    removeSound,
    setLayerVolume,
    toggleLayerMute,
    resetMixer,
    retryLayer,
    savedMixes,
    openSavedMix,
    deleteSavedMix,
    openDialog,
    pushToast,
    masterVolume,
    masterMuted,
    setMasterVolume,
    toggleMasterMuted,
  } = useApp();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const normalizedQuery = normalizeText(query.trim());
  const tokens = normalizedQuery ? normalizedQuery.split(/\s+/).filter(Boolean) : [];

  const filteredSounds = useMemo(
    () =>
      SOUNDS.filter((sound) => {
        if (categoryFilter !== 'all' && sound.category !== categoryFilter) return false;
        if (tokens.length === 0) return true;
        const haystack = normalizeText(
          `${sound.name} ${sound.description} ${SOUND_CATEGORY_MAP[sound.category].label}`,
        );
        return tokens.every((token) => haystack.includes(token));
      }),
    [categoryFilter, tokens],
  );

  const groups = useMemo(
    () =>
      SOUND_CATEGORIES.map((category) => ({
        ...category,
        sounds: filteredSounds.filter((sound) => sound.category === category.id),
      })).filter((group) => group.sounds.length > 0),
    [filteredSounds],
  );

  const layerBySound = new Map(current.layers.map((layer) => [layer.soundId, layer]));

  const savedMatch =
    current.kind === 'custom' && current.id
      ? savedMixes.find((mix) => mix.id === current.id)
      : undefined;
  const presetMatch = current.kind === 'preset' && current.id ? PRESET_MAP[current.id] : undefined;
  const dirty = savedMatch
    ? !layersEqual(current.layers, savedMatch.layers)
    : presetMatch
      ? !layersEqual(current.layers, presetMatch.layers)
      : false;

  let mixBadge = 'Draft';
  if (savedMatch) mixBadge = dirty ? 'Unsaved changes' : 'Saved';
  else if (presetMatch) mixBadge = dirty ? 'Edited preset' : 'Preset';

  const states = current.layers.map((layer) => layerStates[layer.soundId]);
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
    statusLabel = current.layers.length === 0 ? 'Waiting for sounds' : 'Ready to play';
  }

  const handleDelete = (mix: SavedMix) => {
    openDialog({
      type: 'confirm',
      title: `Delete “${mix.name}”?`,
      message: 'This saved mix will be removed from this browser. This cannot be undone.',
      confirmLabel: 'Delete mix',
      tone: 'danger',
      onConfirm: () => {
        deleteSavedMix(mix.id);
        pushToast(`“${mix.name}” deleted.`);
      },
    });
  };

  const clearLibraryFilters = () => {
    setQuery('');
    setCategoryFilter('all');
  };

  const libraryCountLabel =
    filteredSounds.length === SOUNDS.length
      ? `${SOUNDS.length} sounds`
      : `${filteredSounds.length} of ${SOUNDS.length} sounds`;

  const layerStateFor = (soundId: string): LayerRuntimeState | undefined => layerStates[soundId];

  return (
    <div className="mixer-page">
      <header className="page-head">
        <p className="eyebrow">Mixer</p>
        <h1>
          Shape your own atmosphere<span className="title-dot">.</span>
        </h1>
        <p className="page-lede">
          Layer real recordings, balance every level, and save mixes that are yours. Every sound
          fades in smoothly while the rest keeps playing.
        </p>
      </header>

      <div className="mixer-grid">
        <aside className="mixer-console card" aria-label="Current mix">
          <div className="console-head">
            <Artwork
              art={current.art}
              accent={current.accent}
              sizes="72px"
              className="console-art"
            />
            <div className="console-title">
              <div className="console-badge-row">
                <span className="eyebrow">Current mix</span>
                <span
                  className={cn(
                    'mix-badge',
                    savedMatch && !dirty && 'is-saved',
                    dirty && 'is-dirty',
                  )}
                >
                  {mixBadge}
                </span>
              </div>
              <h2>{current.title}</h2>
              <p>{current.description}</p>
            </div>
          </div>

          <div className="console-transport">
            <button
              type="button"
              className="play-button play-button-md"
              onClick={() => void togglePlay()}
              aria-label={isPlaying ? 'Pause' : 'Play'}
            >
              {loadingAll ? (
                <LoaderCircle size={23} className="spin" aria-hidden="true" />
              ) : isPlaying ? (
                <Pause size={23} fill="currentColor" aria-hidden="true" />
              ) : (
                <Play size={23} fill="currentColor" className="play-glyph" aria-hidden="true" />
              )}
            </button>
            <div className="console-status">
              <span className="console-status-title">{statusLabel}</span>
              <span className="console-status-sub">
                {current.layers.length} {current.layers.length === 1 ? 'layer' : 'layers'} in this
                mix
              </span>
            </div>
            <div className="console-actions">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={resetMixer}
                disabled={current.layers.length === 0}
                title={current.layers.length === 0 ? 'Nothing to reset' : 'Clear all layers'}
              >
                <RotateCcw size={14} aria-hidden="true" /> Reset
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => openDialog({ type: 'save' })}
                disabled={current.layers.length === 0}
                title={current.layers.length === 0 ? 'Add a sound before saving' : 'Save this mix'}
              >
                <Save size={14} aria-hidden="true" /> Save
              </button>
            </div>
          </div>

          <div className="console-volume">
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              onClick={toggleMasterMuted}
              aria-label={masterMuted ? 'Unmute' : 'Mute'}
              title={masterMuted ? 'Unmute' : 'Mute'}
            >
              {masterMuted ? (
                <VolumeX size={16} aria-hidden="true" />
              ) : (
                <Volume2 size={16} aria-hidden="true" />
              )}
            </button>
            <Slider
              value={masterVolume}
              onChange={setMasterVolume}
              ariaLabel="Master volume"
              size="sm"
            />
            <span className="layer-value" aria-hidden="true">
              {Math.round(masterVolume * 100)}%
            </span>
          </div>

          {current.layers.length > 0 ? (
            <ul className="layer-list console-layers">
              {current.layers.map((layer) => (
                <LayerRow
                  key={layer.soundId}
                  layer={layer}
                  state={layerStates[layer.soundId]}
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
              icon={Plus}
              title="Your mix is quiet"
              body="Add sounds from the library. Every layer gets its own volume, mute and remove controls."
              compact
            />
          )}

          <div className="console-divider" />

          <section className="saved-section" aria-labelledby="saved-title">
            <div className="saved-head">
              <h3 id="saved-title">
                <ListMusic size={15} aria-hidden="true" /> My mixes
              </h3>
              <span className="count-badge">{savedMixes.length}</span>
            </div>

            {savedMixes.length === 0 ? (
              <EmptyState
                icon={Bookmark}
                title="No saved mixes yet"
                body="Shape this mix, then choose Save to keep it here."
                compact
              />
            ) : (
              <ul className="saved-list">
                {savedMixes.map((mix) => {
                  const active = current.kind === 'custom' && current.id === mix.id;
                  return (
                    <li key={mix.id} className={cn('saved-mix', active && 'is-active')}>
                      <Artwork
                        art="custom"
                        accent={mix.accent}
                        sizes="40px"
                        className="saved-art"
                      />
                      <div className="saved-info">
                        <span className="saved-name">{mix.name}</span>
                        <span className="saved-meta">
                          {mix.layers.length} {mix.layers.length === 1 ? 'layer' : 'layers'}{' '}
                          <span aria-hidden="true">·</span> {formatRelativeDate(mix.updatedAt)}
                        </span>
                      </div>
                      <div className="saved-actions">
                        {active ? (
                          <span className="saved-open-badge">
                            <Check size={12} aria-hidden="true" /> Open
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-secondary btn-xs"
                            onClick={() => void openSavedMix(mix)}
                            aria-label={`Open ${mix.name} in the Mixer`}
                          >
                            Open
                          </button>
                        )}
                        <button
                          type="button"
                          className="icon-btn icon-btn-sm saved-delete"
                          onClick={() => handleDelete(mix)}
                          aria-label={`Delete ${mix.name}`}
                          title="Delete mix"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </aside>

        <section className="mixer-library" aria-label="Sound library">
          <div className="library-head">
            <div>
              <p className="eyebrow">Sound library</p>
              <h2>Build your mix</h2>
            </div>
            <span className="library-count">{libraryCountLabel}</span>
          </div>

          <div className="library-tools">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Search sounds"
              ariaLabel="Search the sound library"
            />
            <PillGroup
              options={LIBRARY_CATEGORY_OPTIONS}
              value={categoryFilter}
              onChange={(id) => setCategoryFilter(id as CategoryFilter)}
              ariaLabel="Filter sounds by category"
            />
          </div>

          {groups.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No sounds found"
              body={
                tokens.length > 0
                  ? `Nothing in the library matches “${query.trim()}” here.`
                  : 'No sounds in this category yet.'
              }
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={clearLibraryFilters}
              >
                Clear search &amp; filters
              </button>
            </EmptyState>
          ) : (
            <div className="sound-groups">
              {groups.map((group) => (
                <section
                  className="sound-group"
                  key={group.id}
                  aria-labelledby={`sound-group-${group.id}`}
                >
                  <div className="sound-group-head">
                    <div>
                      <h3 id={`sound-group-${group.id}`}>{group.label}</h3>
                      <p>{group.tagline}</p>
                    </div>
                    <span className="sound-group-count">{group.sounds.length}</span>
                  </div>
                  <div className="sounds-grid">
                    {group.sounds.map((sound) => (
                      <SoundCard
                        key={sound.id}
                        sound={sound}
                        layer={layerBySound.get(sound.id)}
                        state={layerStateFor(sound.id)}
                        isPlaying={isPlaying}
                        onAdd={() => addSound(sound.id)}
                        onRemove={() => removeSound(sound.id)}
                        onVolume={(value) => setLayerVolume(sound.id, value)}
                        onToggleMute={() => toggleLayerMute(sound.id)}
                        onRetry={() => retryLayer(sound.id)}
                      />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
