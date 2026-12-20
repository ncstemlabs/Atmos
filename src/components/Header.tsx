import type { MouseEvent } from 'react';
import {
  Compass,
  Headphones,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../state/AppContext';
import type { RouteName } from '../types';
import { cn } from '../lib/utils';
import { LogoMark } from './ui/Logo';

export interface NavItem {
  route: RouteName;
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { route: 'player', label: 'Player', icon: Headphones },
  { route: 'discover', label: 'Discover', icon: Compass },
  { route: 'mixer', label: 'Mixer', icon: SlidersHorizontal },
];

export function routePath(route: RouteName): string {
  return route === 'player' ? '/' : `/${route}`;
}

export function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
  );
}

export function Header() {
  const { route, navigate, isPlaying, resolvedTheme, toggleTheme, openDialog } = useApp();
  const nextThemeLabel =
    resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';

  return (
    <header className="site-header">
      <div className="header-inner">
        <a
          className="wordmark"
          href="/"
          aria-label="Atmos — go to Player"
          onClick={(event) => {
            if (isModifiedClick(event)) return;
            event.preventDefault();
            navigate('player');
          }}
        >
          <LogoMark size={30} />
          <span className="wordmark-text">Atmos</span>
        </a>

        <nav className="desktop-nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active = route === item.route;
            const Icon = item.icon;
            return (
              <a
                key={item.route}
                href={routePath(item.route)}
                className={cn('nav-link', active && 'is-active')}
                aria-current={active ? 'page' : undefined}
                onClick={(event) => {
                  if (isModifiedClick(event)) return;
                  event.preventDefault();
                  navigate(item.route);
                }}
              >
                <Icon size={15} strokeWidth={1.9} aria-hidden="true" />
                <span>{item.label}</span>
                {item.route === 'player' && isPlaying ? (
                  <>
                    <span className="nav-live" aria-hidden="true" />
                    <span className="sr-only"> (audio playing)</span>
                  </>
                ) : null}
              </a>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn header-icon-btn"
            onClick={toggleTheme}
            aria-label={nextThemeLabel}
            title={nextThemeLabel}
          >
            {resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            type="button"
            className="icon-btn header-icon-btn"
            onClick={() => openDialog({ type: 'settings' })}
            aria-label="Open settings"
            title="Settings"
          >
            <Settings size={18} />
          </button>
        </div>
      </div>
    </header>
  );
}
