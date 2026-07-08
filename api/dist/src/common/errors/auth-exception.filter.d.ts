import { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { AuthError } from './auth-error';
export declare class AuthExceptionFilter implements ExceptionFilter {
    catch(exception: AuthError, host: ArgumentsHost): void;
}
