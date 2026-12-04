import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

interface ApiError {
  error: {
    code: string;
    message: string;
    details: unknown | null;
  };
}

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ApiExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
    } else if (this.isDatabaseUnavailable(exception)) {
      status = HttpStatus.SERVICE_UNAVAILABLE;
    } else {
      this.logger.error(
        'Необработанная ошибка',
        exception instanceof Error ? exception.stack : String(exception),
      );
    }

    const codes: Record<number, string> = {
      400: 'VALIDATION_ERROR',
      404: 'NOT_FOUND',
      503: 'SERVICE_UNAVAILABLE',
    };

    const messages: Record<number, string> = {
      400: 'Некорректные параметры запроса',
      404: 'Запрашиваемый ресурс не найден',
      503: 'Сервис временно недоступен. Попробуйте позже.',
    };

    const body: ApiError = {
      error: {
        code: codes[status] ?? 'INTERNAL_ERROR',
        message: messages[status] ?? 'Внутренняя ошибка сервера',
        details: null,
      },
    };

    if (exception instanceof HttpException) {
      const original = exception.getResponse();

      if (
        typeof original === 'object' &&
        original !== null &&
        'error' in original
      ) {
        const customError = original.error;

        if (
          typeof customError === 'object' &&
          customError !== null &&
          'code' in customError &&
          'message' in customError &&
          typeof customError.code === 'string' &&
          typeof customError.message === 'string'
        ) {
          body.error = {
            code: customError.code,
            message: customError.message,
            details:
              'details' in customError
                ? customError.details ?? null
                : null,
          };
        }
      }
    }

    response.status(status).json(body);
  }

  private isDatabaseUnavailable(exception: unknown): boolean {
    if (typeof exception !== 'object' || exception === null) {
      return false;
    }

    const error = exception as { code?: unknown };

    return (
      typeof error.code === 'string' &&
      (
        error.code.startsWith('08') ||
        ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', '57P01', '57P02', '57P03'].includes(error.code)
      )
    );
  }
}