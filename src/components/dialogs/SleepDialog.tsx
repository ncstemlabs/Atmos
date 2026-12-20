import { Timer, X } from 'lucide-react';
import { useApp } from '../../state/AppContext';
import { cn } from '../../lib/utils';
import { Modal } from '../ui/Modal';
import { SleepCountdown } from '../ui/SleepCountdown';

const OPTIONS = [15, 30, 45, 60, 90];

function optionLabel(minutes: number): string {
  if (minutes === 60) return '1 hour';
  return `${minutes} min`;
}

export function SleepDialog() {
  const { closeDialog, sleepTimer, setSleepTimer } = useApp();

  return (
    <Modal
      title="Sleep timer"
      description="Sound fades out gently when the timer ends."
      onClose={closeDialog}
      size="sm"
    >
      {sleepTimer ? (
        <div className="sleep-active">
          <SleepCountdown endsAt={sleepTimer.endsAt} minutes={sleepTimer.minutes} />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSleepTimer(null);
              closeDialog();
            }}
          >
            <X size={14} aria-hidden="true" /> Turn off timer
          </button>
        </div>
      ) : null}

      <div className="sleep-options" role="group" aria-label="Sleep timer length">
        {OPTIONS.map((minutes) => {
          const active = sleepTimer?.minutes === minutes;
          return (
            <button
              key={minutes}
              type="button"
              className={cn('sleep-option', active && 'is-active')}
              aria-pressed={active}
              onClick={() => {
                setSleepTimer(minutes);
                closeDialog();
              }}
            >
              <Timer size={16} aria-hidden="true" />
              <span>{optionLabel(minutes)}</span>
            </button>
          );
        })}
      </div>

      <p className="sleep-note">
        The timer starts right away. When it ends, the sound fades out and playback pauses.
      </p>
    </Modal>
  );
}
