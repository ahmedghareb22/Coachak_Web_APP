import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { AiError } from './ai-error';

const STATUS_MAP: Record<string, HttpStatus> = {
  MISSING_USER_CONTEXT: HttpStatus.BAD_REQUEST,
  MODEL_RATE_LIMITED: HttpStatus.TOO_MANY_REQUESTS,
  MODEL_UNAVAILABLE: HttpStatus.SERVICE_UNAVAILABLE,
  MODEL_TIMEOUT: HttpStatus.SERVICE_UNAVAILABLE,
  CONTEXT_ASSEMBLY_FAILED: HttpStatus.INTERNAL_SERVER_ERROR,
  PROMPT_BUILD_FAILED: HttpStatus.INTERNAL_SERVER_ERROR,
  OUTPUT_VALIDATION_FAILED: HttpStatus.INTERNAL_SERVER_ERROR,
  UNKNOWN_AI_ERROR: HttpStatus.INTERNAL_SERVER_ERROR,
};

@Catch(AiError)
export class AiExceptionFilter implements ExceptionFilter {
  catch(exception: AiError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const status =
      STATUS_MAP[exception.code] ?? HttpStatus.INTERNAL_SERVER_ERROR;

    response.status(status).json({
      success: false,
      error: {
        code: exception.code,
        message: exception.message,
        requestId: crypto.randomUUID(),
      },
    });
  }
}
