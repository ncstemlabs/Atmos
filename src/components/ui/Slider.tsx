import type { CSSProperties } from 'react';
import { cn } from '../../lib/utils';

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  ariaLabel: string;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
  size?: 'sm' | 'md';
  light?: boolean;
}

export function Slider({
  value,
  onChange,
  ariaLabel,
  min = 0,
  max = 1,
  step = 0.01,
  disabled = false,
  className,
  size = 'md',
  light = false,
}: SliderProps) {
  const safeValue = Math.min(max, Math.max(min, value));
  const percent = max === min ? 0 : ((safeValue - min) / (max - min)) * 100;

  return (
    <span
      className={cn(
        'slider',
        `slider-${size}`,
        light && 'slider-light',
        disabled && 'is-disabled',
        className,
      )}
      style={{ '--slider-fill-pct': `${percent}%` } as CSSProperties}
    >
      <span className="slider-track" aria-hidden="true">
        <span className="slider-fill" />
        <span className="slider-thumb" />
      </span>
      <input
        type="range"
        className="slider-input"
        min={min}
        max={max}
        step={step}
        value={safeValue}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-valuetext={`${Math.round(percent)}%`}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </span>
  );
}
