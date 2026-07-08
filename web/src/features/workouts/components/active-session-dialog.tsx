'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

type ActiveSessionDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  workoutName: string;
  onResume: () => void;
  onDiscard: () => void;
  isDiscarding?: boolean;
};

export function ActiveSessionDialog({
  open,
  onOpenChange,
  workoutName,
  onResume,
  onDiscard,
  isDiscarding,
}: ActiveSessionDialogProps) {
  const t = useTranslations('workouts.activeSession');

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('dialogTitle')}</DialogTitle>
          <DialogDescription>
            {t('dialogDescription', { name: workoutName })}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
          <Button
            variant="danger"
            loading={isDiscarding}
            onClick={() => void onDiscard()}
            className="min-h-11"
          >
            {isDiscarding ? t('discarding') : t('discard')}
          </Button>
          <Button
            onClick={() => {
              onResume();
              onOpenChange(false);
            }}
            className="min-h-11"
          >
            {t('resume')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
