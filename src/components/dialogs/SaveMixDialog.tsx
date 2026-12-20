import { useState, type FormEvent } from 'react';
import { Save } from 'lucide-react';
import { CUSTOM_PALETTES } from '../../data/presets';
import { useApp } from '../../state/AppContext';
import { DEFAULT_MIX_DESCRIPTION, UNTITLED_MIX_TITLE } from '../../lib/soundscapes';
import { cn } from '../../lib/utils';
import { Modal } from '../ui/Modal';

function initialPaletteId(accent: [string, string]): string {
  const match = CUSTOM_PALETTES.find(
    (palette) =>
      palette.colors[0].toLowerCase() === accent[0].toLowerCase() &&
      palette.colors[1].toLowerCase() === accent[1].toLowerCase(),
  );
  return match?.id ?? CUSTOM_PALETTES[0].id;
}

export function SaveMixDialog() {
  const { closeDialog, current, savedMixes, saveCurrentMix, pushToast } = useApp();
  const existing =
    current.kind === 'custom' && current.id
      ? savedMixes.find((mix) => mix.id === current.id)
      : undefined;
  const isUpdate = Boolean(existing);

  const [name, setName] = useState(() => {
    if (isUpdate) return current.title;
    return current.title === UNTITLED_MIX_TITLE ? '' : current.title;
  });
  const [description, setDescription] = useState(() => {
    if (isUpdate) return current.description;
    return current.description === DEFAULT_MIX_DESCRIPTION ? '' : current.description;
  });
  const [paletteId, setPaletteId] = useState(() => initialPaletteId(current.accent));
  const [error, setError] = useState<string | null>(null);

  const hasLayers = current.layers.length > 0;

  const submit = (asNew: boolean) => {
    const trimmedName = name.trim();
    if (!hasLayers) {
      setError('Add at least one sound before saving.');
      return;
    }
    if (!trimmedName) {
      setError('Give your soundscape a name.');
      return;
    }
    const palette = CUSTOM_PALETTES.find((item) => item.id === paletteId) ?? CUSTOM_PALETTES[0];
    const result = saveCurrentMix({
      name: trimmedName,
      description,
      accent: palette.colors,
      asNew: asNew || !isUpdate,
    });
    if (!result) {
      setError('This mix could not be saved. Please try again.');
      return;
    }
    closeDialog();
    pushToast(isUpdate && !asNew ? 'Changes saved.' : 'Saved to your mixes.', {
      tone: 'success',
    });
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submit(false);
  };

  return (
    <Modal
      title={isUpdate ? 'Save changes' : 'Save soundscape'}
      description={
        isUpdate
          ? `Update “${current.title}” or keep it and save a new copy.`
          : 'Name your atmosphere and choose its color. It stays in this browser.'
      }
      onClose={closeDialog}
      size="md"
    >
      <form className="form" onSubmit={onSubmit} noValidate>
        {!hasLayers ? (
          <p className="form-error" role="alert">
            Add at least one sound in the Mixer before saving.
          </p>
        ) : null}

        <label className="field">
          <span className="field-label">Name</span>
          <input
            className="text-input"
            data-autofocus
            type="text"
            value={name}
            maxLength={48}
            placeholder="e.g. Sunday Morning Rain"
            autoComplete="off"
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError(null);
            }}
            aria-invalid={error ? true : undefined}
          />
        </label>

        <label className="field">
          <span className="field-label">
            Description <span className="field-optional">Optional</span>
          </span>
          <textarea
            className="text-input text-area"
            value={description}
            maxLength={140}
            rows={2}
            placeholder="What does this atmosphere feel like?"
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <fieldset className="field palette-field">
          <legend className="field-label">Atmosphere color</legend>
          <div className="palette-row" role="radiogroup" aria-label="Atmosphere color">
            {CUSTOM_PALETTES.map((palette) => {
              const active = palette.id === paletteId;
              return (
                <button
                  key={palette.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={cn('palette-option', active && 'is-active')}
                  onClick={() => setPaletteId(palette.id)}
                >
                  <span
                    className="palette-swatch"
                    style={{
                      background: `linear-gradient(135deg, ${palette.colors[0]}, ${palette.colors[1]})`,
                    }}
                    aria-hidden="true"
                  />
                  <span>{palette.label}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        {error ? (
          <p className="form-error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="form-actions">
          <div className="form-actions-left">
            {isUpdate ? (
              <button type="button" className="btn btn-ghost" onClick={() => submit(true)}>
                Save as new
              </button>
            ) : null}
          </div>
          <div className="form-actions-right">
            <button type="button" className="btn btn-ghost" onClick={closeDialog}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!hasLayers}>
              <Save size={15} aria-hidden="true" />
              {isUpdate ? 'Save changes' : 'Save mix'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
