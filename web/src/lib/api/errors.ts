import axios, { type AxiosError } from 'axios';
import type { ApiError } from './types';
import { logger } from '@/lib/logger/logger';

function getServerErrorPayload(
  details: unknown,
): { code?: string; activeWorkoutId?: string } | undefined {
  if (typeof details !== 'object' || details === null) return undefined;

  if (
    'error' in details &&
    typeof details.error === 'object' &&
    details.error !== null
  ) {
    const err = details.error as Record<string, unknown>;
    return {
      code: typeof err.code === 'string' ? err.code : undefined,
      activeWorkoutId:
        typeof err.activeWorkoutId === 'string' ? err.activeWorkoutId : undefined,
    };
  }

  if (
    'message' in details &&
    typeof details.message === 'object' &&
    details.message !== null
  ) {
    const msg = details.message as Record<string, unknown>;
    return {
      code: typeof msg.code === 'string' ? msg.code : undefined,
      activeWorkoutId:
        typeof msg.activeWorkoutId === 'string' ? msg.activeWorkoutId : undefined,
    };
  }

  return undefined;
}

function getServerErrorCode(details: unknown): string | undefined {
  return getServerErrorPayload(details)?.code;
}

export function getActiveWorkoutIdFromError(details: unknown): string | undefined {
  return getServerErrorPayload(details)?.activeWorkoutId;
}

export function getAuthErrorCode(error: ApiError): string | undefined {
  return getServerErrorCode(error.details);
}

function mapStatusToError(
  status: number,
  details?: unknown,
): ApiError {
  const serverCode = getServerErrorCode(details);

  if (serverCode === 'INVALID_CREDENTIALS') {
    return {
      status,
      code: 'UNAUTHORIZED',
      messageKey: 'auth.login.invalidCredentials',
      retryable: false,
      details,
    };
  }

  if (serverCode === 'EMAIL_NOT_VERIFIED') {
    return {
      status,
      code: 'FORBIDDEN',
      messageKey: 'auth.login.emailNotVerified',
      retryable: false,
      details,
    };
  }

  if (
    serverCode === 'INVALID_TOKEN' ||
    serverCode === 'TOKEN_EXPIRED' ||
    serverCode === 'TOKEN_CONSUMED'
  ) {
    return {
      status,
      code: 'UNAUTHORIZED',
      messageKey: 'errors.session_expired',
      retryable: false,
      details,
    };
  }

  if (serverCode === 'VALIDATION_ERROR') {
    return {
      status,
      code: 'VALIDATION',
      messageKey: 'errors.validation',
      retryable: false,
      details,
    };
  }

  if (serverCode === 'ACTIVE_SESSION_EXISTS') {
    return {
      status,
      code: 'CONFLICT',
      messageKey: 'workouts.activeSession.conflict',
      retryable: false,
      details,
    };
  }

  const map: Record<number, Omit<ApiError, 'status' | 'details'>> = {
    409: { code: 'CONFLICT', messageKey: 'errors.conflict', retryable: false },
    400: { code: 'VALIDATION', messageKey: 'errors.validation', retryable: false },
    401: { code: 'UNAUTHORIZED', messageKey: 'errors.session_expired', retryable: false },
    403: { code: 'FORBIDDEN', messageKey: 'errors.forbidden', retryable: false },
    404: { code: 'NOT_FOUND', messageKey: 'errors.not_found', retryable: false },
    422: { code: 'VALIDATION', messageKey: 'errors.validation', retryable: false },
    429: { code: 'RATE_LIMIT', messageKey: 'errors.rate_limit', retryable: true },
  };

  if (status >= 500) {
    return {
      status,
      code: 'SERVER',
      messageKey: 'errors.server',
      retryable: true,
      details,
    };
  }

  const mapped = map[status];
  if (mapped) {
    return { status, ...mapped, details };
  }

  return {
    status,
    code: 'UNKNOWN',
    messageKey: 'errors.unknown',
    retryable: true,
    details,
  };
}

export function toApiError(
  error: unknown,
  options: { silent?: boolean } = {},
): ApiError {
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    'messageKey' in error
  ) {
    return error as ApiError;
  }

  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError;
    if (!axiosError.response) {
      const apiError: ApiError = {
        status: 0,
        code: 'NETWORK',
        messageKey: 'errors.network',
        retryable: true,
      };
      if (!options.silent) {
        logger.error('api.network_error', { message: axiosError.message });
      }
      return apiError;
    }
    const apiError = mapStatusToError(
      axiosError.response.status,
      axiosError.response.data,
    );
    if (!options.silent) {
      logger.error('api.request_failed', {
        status: apiError.status,
        code: apiError.code,
      });
    }
    return apiError;
  }

  if (!options.silent) {
    logger.error('api.unknown_error', { error: String(error) });
  }
  return {
    status: 0,
    code: 'UNKNOWN',
    messageKey: 'errors.unknown',
    retryable: true,
  };
}
