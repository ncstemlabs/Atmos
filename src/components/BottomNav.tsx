import { useApp } from '../state/AppContext';
import { cn } from '../lib/utils';
import { isModifiedClick, NAV_ITEMS, routePath } from './Header';

export function BottomNav() {
  const { route, navigate, isPlaying } = useApp();

  return (
    <nav className="bottom-nav" aria-label="Primary mobile">
      {NAV_ITEMS.map((item) => {
        const active = route === item.route;
        const Icon = item.icon;
        return (
          <a
            key={item.route}
            href={routePath(item.route)}
            className={cn('bottom-nav-link', active && 'is-active')}
            aria-current={active ? 'page' : undefined}
            onClick={(event) => {
              if (isModifiedClick(event)) return;
              event.preventDefault();
              navigate(item.route);
            }}
          >
            <span className="bottom-nav-icon">
              <Icon size={20} strokeWidth={active ? 2.1 : 1.8} aria-hidden="true" />
              {item.route === 'player' && isPlaying ? (
                <span className="bottom-nav-live" aria-hidden="true" />
              ) : null}
            </span>
            <span>{item.label}</span>
            {item.route === 'player' && isPlaying ? (
              <span className="sr-only"> (audio playing)</span>
            ) : null}
          </a>
        );
      })}
    </nav>
  );
}
