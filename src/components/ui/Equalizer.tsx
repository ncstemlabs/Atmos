import { cn } from '../../lib/utils';

export function Equalizer({
  active = true,
  className,
}: {
  active?: boolean;
  className?: string;
}) {
  return (
    <span className={cn('eq', active && 'is-active', className)} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}
