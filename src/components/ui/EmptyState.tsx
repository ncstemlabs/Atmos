import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../../lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  body?: string;
  children?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({ icon: Icon, title, body, children, compact, className }: EmptyStateProps) {
  return (
    <div className={cn('empty-state', compact && 'is-compact', className)}>
      <span className="empty-icon" aria-hidden="true">
        <Icon size={compact ? 18 : 22} strokeWidth={1.7} />
      </span>
      <h3>{title}</h3>
      {body ? <p>{body}</p> : null}
      {children ? <div className="empty-actions">{children}</div> : null}
    </div>
  );
}
