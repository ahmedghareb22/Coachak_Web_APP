export type AiErrorCode =
  | 'MISSING_USER_CONTEXT'
  | 'CONTEXT_ASSEMBLY_FAILED'
  | 'PROMPT_BUILD_FAILED'
  | 'OUTPUT_VALIDATION_FAILED'
  | 'MODEL_UNAVAILABLE'
  | 'MODEL_TIMEOUT'
  | 'MODEL_RATE_LIMITED'
  | 'UNKNOWN_AI_ERROR';

export class AiError extends Error {
  readonly code: AiErrorCode;
  readonly requestType?: string;

  constructor(code: AiErrorCode, message: string, requestType?: string) {
    super(message);
    this.name = 'AiError';
    this.code = code;
    this.requestType = requestType;
  }
}
