import { PipeTransform } from '@nestjs/common';
import { ZodType } from 'zod';
import { AuthError } from '../errors/auth-error';

export class ZodValidationPipe implements PipeTransform {
  constructor(private readonly schema: ZodType) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const message = result.error.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ');
      throw new AuthError('VALIDATION_ERROR', message);
    }
    return result.data;
  }
}
