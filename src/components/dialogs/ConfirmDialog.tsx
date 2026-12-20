import { useApp } from '../../state/AppContext';
import { cn } from '../../lib/utils';
import { Modal } from '../ui/Modal';

interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'default' | 'danger';
  onConfirm: () => void;
}

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'default',
  onConfirm,
}: ConfirmDialogProps) {
  const { closeDialog } = useApp();

  return (
    <Modal title={title} onClose={closeDialog} size="sm">
      <p className="confirm-message">{message}</p>
      <div className="form-actions confirm-actions">
        <button type="button" className="btn btn-ghost" onClick={closeDialog} data-autofocus>
          {cancelLabel}
        </button>
        <button
          type="button"
          className={cn('btn', tone === 'danger' ? 'btn-danger' : 'btn-primary')}
          onClick={() => {
            onConfirm();
            closeDialog();
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
