import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { cn } from '../../lib/utils';

export function ToastViewport() {
  const { toasts, dismissToast } = useApp();

  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => {
        const Icon =
          toast.tone === 'success' ? CircleCheck : toast.tone === 'error' ? CircleAlert : Info;
        return (
          <div key={toast.id} className={cn('toast', `toast-${toast.tone}`)} role="status">
            <Icon size={17} className="toast-icon" aria-hidden="true" />
            <span className="toast-message">{toast.message}</span>
            {toast.action ? (
              <button
                type="button"
                className="toast-action"
                onClick={() => {
                  toast.action?.onClick();
                  dismissToast(toast.id);
                }}
              >
                {toast.action.label}
              </button>
            ) : null}
            <button
              type="button"
              className="toast-close"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
