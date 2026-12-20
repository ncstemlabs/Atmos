import { useEffect, type CSSProperties } from 'react';
import { AppProvider, useApp } from './state/AppContext';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { ToastViewport } from './components/ui/ToastViewport';
import { DialogHost } from './components/dialogs/DialogHost';
import { AtmosBridge } from './integration/AtmosBridge';
import { LogoMark } from './components/ui/Logo';
import { PlayerPage } from './pages/PlayerPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { MixerPage } from './pages/MixerPage';

function AppShell() {
  const { route, current, openDialog } = useApp();

  useEffect(() => {
    if (route === 'discover') document.title = 'Discover · Atmos';
    else if (route === 'mixer') document.title = 'Mixer · Atmos';
    else document.title = `${current.title} · Atmos`;
  }, [route, current.title]);

  return (
    <div
      className="app"
      style={
        {
          '--aura-a': current.accent[0],
          '--aura-b': current.accent[1],
        } as CSSProperties
      }
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div className="ambient-backdrop" aria-hidden="true">
        <span className="aura aura-a" />
        <span className="aura aura-b" />
        <span className="aura-grain" />
      </div>

      <Header />

      <main id="main-content" className="app-main" tabIndex={-1}>
        <div className="page-container">
          <div key={route} className="page-enter">
            {route === 'player' ? <PlayerPage /> : route === 'mixer' ? <MixerPage /> : <DiscoverPage />}
          </div>

          <footer className="site-footer">
            <div className="footer-brand">
              <LogoMark size={20} />
              <span>
                Atmos <span className="footer-sep" aria-hidden="true">·</span> Find your atmosphere.
              </span>
            </div>
            <div className="footer-links">
              <button
                type="button"
                className="footer-link"
                onClick={() => openDialog({ type: 'credits' })}
              >
                Audio credits
              </button>
              <button
                type="button"
                className="footer-link"
                onClick={() => openDialog({ type: 'settings' })}
              >
                Settings
              </button>
            </div>
          </footer>
        </div>
      </main>

      <BottomNav />
      <ToastViewport />
      <DialogHost />
      <AtmosBridge />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}
