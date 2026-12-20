import { ChevronRight, Info, Monitor, Moon, RotateCcw, ShieldCheck, Sun, type LucideIcon } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { clearAtmosStorage } from '../../lib/persistence';
import type { ThemePreference } from '../../types';
import { cn } from '../../lib/utils';
import { Modal } from '../ui/Modal';

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: LucideIcon }[] = [
  { value: 'system', label: 'Auto', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

export function SettingsDialog() {
  const {
    closeDialog,
    openDialog,
    themePref,
    setThemePref,
    resolvedTheme,
    fadesEnabled,
    setFadesEnabled,
  } = useApp();

  const resetEverything = () => {
    openDialog({
      type: 'confirm',
      title: 'Reset local data?',
      message:
        'This removes your saved mixes, favorites, theme and current session from this browser. It cannot be undone.',
      confirmLabel: 'Reset everything',
      tone: 'danger',
      onConfirm: () => {
        clearAtmosStorage();
        window.location.reload();
      },
    });
  };

  return (
    <Modal
      title="Settings"
      description="Make Atmos feel at home on this device."
      onClose={closeDialog}
      size="sm"
    >
      <section className="settings-section" aria-labelledby="settings-appearance">
        <h3 id="settings-appearance" className="settings-label">
          Appearance
        </h3>
        <div className="segmented" role="radiogroup" aria-label="Appearance">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = themePref === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                className={cn('segment', active && 'is-active')}
                onClick={() => setThemePref(option.value)}
              >
                <Icon size={15} aria-hidden="true" />
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>
        <p className="settings-hint">
          {themePref === 'system'
            ? `Following your device — currently ${resolvedTheme}.`
            : `Always using ${resolvedTheme} appearance.`}
        </p>
      </section>

      <section className="settings-section" aria-labelledby="settings-sound">
        <h3 id="settings-sound" className="settings-label">
          Sound
        </h3>
        <div className="setting-row">
          <div>
            <span className="setting-title" id="fade-label">
              Gentle fades
            </span>
            <p className="setting-desc">
              Sound eases in and out when you play, pause or change mixes.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={fadesEnabled}
            aria-labelledby="fade-label"
            className={cn('switch', fadesEnabled && 'is-on')}
            onClick={() => setFadesEnabled(!fadesEnabled)}
          >
            <span className="switch-thumb" />
          </button>
        </div>
      </section>

      <section className="settings-section" aria-labelledby="settings-about">
        <h3 id="settings-about" className="settings-label">
          About
        </h3>
        <div className="settings-list">
          <button
            type="button"
            className="settings-link"
            onClick={() => openDialog({ type: 'credits' })}
          >
            <span className="settings-link-main">
              <Info size={16} aria-hidden="true" />
              <span>Audio credits &amp; licenses</span>
            </span>
            <ChevronRight size={16} className="settings-chevron" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="settings-link settings-link-danger"
            onClick={resetEverything}
          >
            <span className="settings-link-main">
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reset local data</span>
            </span>
            <ChevronRight size={16} className="settings-chevron" aria-hidden="true" />
          </button>
        </div>
        <p className="settings-privacy">
          <ShieldCheck size={14} aria-hidden="true" />
          Your mixes, favorites and settings stay in this browser. No account needed.
        </p>
      </section>

      <p className="settings-version">
        Atmos 1.0 <span aria-hidden="true">·</span> Find your atmosphere.
      </p>
    </Modal>
  );
}
