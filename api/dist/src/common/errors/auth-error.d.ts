export type AuthErrorCode = 'EMAIL_TAKEN' | 'INVALID_CREDENTIALS' | 'EMAIL_NOT_VERIFIED' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'INVALID_TOKEN' | 'TOKEN_EXPIRED' | 'TOKEN_CONSUMED' | 'RATE_LIMITED' | 'VALIDATION_ERROR' | 'OAUTH_FAILED' | 'NOT_FOUND';
export declare class AuthError extends Error {
    readonly code: AuthErrorCode;
    constructor(code: AuthErrorCode, message: string);
}
