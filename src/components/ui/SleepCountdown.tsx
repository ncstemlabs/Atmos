import { useEffect, useState } from 'react';
import { Timer } from 'lucide-react';
import { cn, formatCountdown } from '../../lib/utils';

export function useNow(active = true, interval = 500): number {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), interval);
    return () => window.clearInterval(id);
  }, [active, interval]);

  return now;
}

interface SleepCountdownProps {
  endsAt: number;
  minutes: number;
  compact?: boolean;
  light?: boolean;
}

export function SleepCountdown({ endsAt, minutes, compact, light }: SleepCountdownProps) {
  const now = useNow(true, 500);
  const remaining = Math.max(0, endsAt - now);
  const total = Math.max(1, minutes * 60_000);
  const fraction = Math.max(0, Math.min(1, remaining / total));

  return (
    <span
      className={cn('sleep-countdown', compact && 'is-compact', light && 'is-light')}
      role="timer"
      aria-label={`Sleep timer: ${formatCountdown(remaining)} remaining`}
    >
      <span className="sleep-countdown-row">
        <span className="sleep-label">
          <Timer size={14} aria-hidden="true" /> Sleep timer
        </span>
        <span className="sleep-time">{formatCountdown(remaining)}</span>
      </span>
      <span className="sleep-progress" aria-hidden="true">
        <span style={{ width: `${fraction * 100}%` }} />
      </span>
    </span>
  );
}
