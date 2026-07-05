import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { ZodValidationException } from 'nestjs-zod';
import { z } from 'zod';
import { ApiErrorResponse } from '../types/api-response.type';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const { statusCode, message } = this.resolve(exception);

    if (statusCode >= Number(HttpStatus.INTERNAL_SERVER_ERROR)) {
      this.logger.error(
        exception instanceof Error ? exception.stack : exception,
      );
    }

    const errorResponse: ApiErrorResponse = {
      statusCode,
      message,
      success: false,
      data: null,
    };

    response.status(statusCode).json(errorResponse);
  }

  private resolve(exception: unknown): {
    statusCode: number;
    message: string;
  } {
    if (exception instanceof ZodValidationException) {
      const zodError = exception.getZodError() as z.ZodError;
      const message = zodError.issues
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
        .join('; ');
      return { statusCode: HttpStatus.BAD_REQUEST, message };
    }

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      const message =
        typeof body === 'string'
          ? body
          : this.extractMessage(body, exception.message);
      return { statusCode: exception.getStatus(), message };
    }

    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Internal server error',
    };
  }

  private extractMessage(body: object, fallback: string): string {
    const candidate = (body as { message?: string | string[] }).message;
    if (Array.isArray(candidate)) return candidate.join('; ');
    return candidate ?? fallback;
  }
}
