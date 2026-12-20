import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

export interface PillOption {
  id: string;
  label: string;
  icon?: LucideIcon;
}

interface PillGroupProps {
  options: PillOption[];
  value: string;
  onChange: (id: string) => void;
  ariaLabel: string;
  className?: string;
}

export function PillGroup({ options, value, onChange, ariaLabel, className }: PillGroupProps) {
  return (
    <div className={cn('pill-scroll', className)} role="group" aria-label={ariaLabel}>
      {options.map((option) => {
        const Icon = option.icon;
        const active = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            className={cn('pill', active && 'is-active')}
            aria-pressed={active}
            onClick={() => onChange(option.id)}
          >
            {Icon ? <Icon size={14} strokeWidth={2} aria-hidden="true" /> : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
