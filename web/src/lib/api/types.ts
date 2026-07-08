export type ApiErrorCode =
  | 'NETWORK'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'CONFLICT'
  | 'RATE_LIMIT'
  | 'SERVER'
  | 'UNKNOWN';

export type ApiEnvelope<T> = {
  success: true;
  data: T;
};

export type ApiError = {
  status: number;
  code: ApiErrorCode;
  messageKey: string;
  details?: unknown;
  retryable: boolean;
};
