import { useApp } from '../../state/AppContext';
import { ConfirmDialog } from './ConfirmDialog';
import { CreditsDialog } from './CreditsDialog';
import { SaveMixDialog } from './SaveMixDialog';
import { SettingsDialog } from './SettingsDialog';
import { SleepDialog } from './SleepDialog';

export function DialogHost() {
  const { dialog } = useApp();
  if (!dialog) return null;

  switch (dialog.type) {
    case 'settings':
      return <SettingsDialog />;
    case 'credits':
      return <CreditsDialog />;
    case 'sleep':
      return <SleepDialog />;
    case 'save':
      return <SaveMixDialog />;
    case 'confirm':
      return (
        <ConfirmDialog
          title={dialog.title}
          message={dialog.message}
          confirmLabel={dialog.confirmLabel}
          cancelLabel={dialog.cancelLabel}
          tone={dialog.tone}
          onConfirm={dialog.onConfirm}
        />
      );
    default:
      return null;
  }
}
