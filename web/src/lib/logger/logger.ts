import { env } from '@/config/env';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levelPriority: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

function shouldLog(level: LogLevel) {
  if (env.NEXT_PUBLIC_APP_ENV === 'production') {
    return levelPriority[level] >= levelPriority.warn;
  }
  return true;
}

function log(level: LogLevel, event: string, context?: Record<string, unknown>) {
  if (!shouldLog(level)) return;
  const payload = {
    level,
    event,
    timestamp: new Date().toISOString(),
    ...context,
  };
  const line = JSON.stringify(payload);
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const logger = {
  debug: (event: string, context?: Record<string, unknown>) =>
    log('debug', event, context),
  info: (event: string, context?: Record<string, unknown>) =>
    log('info', event, context),
  warn: (event: string, context?: Record<string, unknown>) =>
    log('warn', event, context),
  error: (event: string, context?: Record<string, unknown>) =>
    log('error', event, context),
};
