import { ExternalLink, ShieldCheck } from 'lucide-react';
import { SOUNDS } from '../../data/sounds';
import { useApp } from '../../state/AppContext';
import { Modal } from '../ui/Modal';

const PROVIDERS = ['BigSoundBank', 'Freesound', 'Moodist'] as const;

const PROVIDER_NOTES: Record<(typeof PROVIDERS)[number], string> = {
  BigSoundBank: 'Published by BigSoundBank under CC0 1.0 (public domain).',
  Freesound: 'Published on Freesound under CC0 1.0 (public domain).',
  Moodist:
    'Recordings from the Moodist sound library, published under CC0 1.0 and the Pixabay Content License as documented in the Moodist repository.',
};

export function CreditsDialog() {
  const { closeDialog } = useApp();
  const recordings = SOUNDS.filter((sound) => sound.credit);
  const synthesized = SOUNDS.filter((sound) => sound.source === 'synth');

  return (
    <Modal
      title="Audio credits & licenses"
      description="Atmos plays real recordings for weather, water, fire and places. Only the noise beds are synthesized."
      onClose={closeDialog}
      size="lg"
    >
      <div className="credits-groups">
        {PROVIDERS.map((provider) => {
          const list = recordings.filter((sound) => sound.credit?.provider === provider);
          if (list.length === 0) return null;
          return (
            <section className="credit-group" key={provider} aria-label={provider}>
              <div className="credit-group-head">
                <h3>{provider}</h3>
                <p>{PROVIDER_NOTES[provider]}</p>
              </div>
              <ul className="credit-list">
                {list.map((sound) => {
                  const credit = sound.credit;
                  if (!credit) return null;
                  return (
                    <li key={sound.id} className="credit-row">
                      <div className="credit-sound">
                        <span>{sound.name}</span>
                        <small>
                          {credit.title} <span aria-hidden="true">·</span> {credit.author}
                        </small>
                      </div>
                      <div className="credit-links">
                        <a href={credit.source} target="_blank" rel="noreferrer noopener">
                          Source <ExternalLink size={12} aria-hidden="true" />
                        </a>
                        <a href={credit.licenseUrl} target="_blank" rel="noreferrer noopener">
                          {credit.license} <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}

        <section className="credit-group" aria-label="Synthesized sounds">
          <div className="credit-group-head">
            <h3>Synthesized in Atmos</h3>
            <p>Generated live in your browser with the Web Audio API. No recording is imitated.</p>
          </div>
          <ul className="credit-list">
            <li className="credit-row">
              <div className="credit-sound">
                <span>{synthesized.map((sound) => sound.name).join(', ')}</span>
                <small>Original Web Audio synthesis</small>
              </div>
            </li>
          </ul>
        </section>

        <section className="credit-group" aria-label="Artwork and type">
          <div className="credit-group-head">
            <h3>Artwork &amp; type</h3>
            <p>
              Soundscape artwork was created for Atmos. Interface text uses SF Pro on Apple devices,
              with Inter (SIL Open Font License) bundled as the fallback.
            </p>
          </div>
        </section>
      </div>

      <p className="credits-footnote">
        <ShieldCheck size={14} aria-hidden="true" />
        Recordings are bundled inside Atmos for in-app playback and were trimmed and level-matched
        for looping. Moodist&apos;s MIT license covers its code; the audio licenses are listed above.
      </p>
    </Modal>
  );
}
