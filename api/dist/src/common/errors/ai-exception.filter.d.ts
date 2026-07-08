import { ArgumentsHost, ExceptionFilter } from '@nestjs/common';
import { AiError } from './ai-error';
export declare class AiExceptionFilter implements ExceptionFilter {
    catch(exception: AiError, host: ArgumentsHost): void;
}
