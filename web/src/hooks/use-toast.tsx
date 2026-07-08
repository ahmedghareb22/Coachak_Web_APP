'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import {
  CheckCircle2,
  AlertTriangle,
  Info,
  XCircle,
} from 'lucide-react';

type ToastType = 'success' | 'warning' | 'info' | 'error';

type NotifyOptions = {
  type: ToastType;
  messageKey: string;
  values?: Record<string, string | number>;
  durationMs?: number;
};

const icons: Record<ToastType, React.ReactNode> = {
  success: <CheckCircle2 className="size-5 text-success" />,
  warning: <AlertTriangle className="size-5 text-warning" />,
  info: <Info className="size-5 text-info" />,
  error: <XCircle className="size-5 text-danger" />,
};

export function useToast() {
  const t = useTranslations();

  const notify = ({
    type,
    messageKey,
    values,
    durationMs = 3000,
  }: NotifyOptions) => {
    const message = values
      ? String(t(messageKey as never, values as never))
      : t(messageKey as never);
    toast(message, {
      duration: durationMs,
      icon: icons[type],
      className: 'bg-surface text-text border border-border',
    });
  };

  return { notify };
}
