import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response } from 'express';
import { AppLoggerService } from '../logger/app-logger.service';

interface ErrorResponseBody {
  readonly statusCode: number;
  readonly timestamp: string;
  readonly path: string;
  readonly method: string;
  readonly message: unknown;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: AppLoggerService) {}

  public catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = this.getHttpStatus(exception);
    const message = this.getErrorMessage(exception);
    const responseBody: ErrorResponseBody = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
    };
    this.logger.error(`HTTP ${status} ${request.method} ${request.url}`, this.extractStack(exception), 'HttpExceptionFilter');
    response.status(status).json(responseBody);
  }

  private getHttpStatus(exception: unknown): number {
    if (exception instanceof HttpException) {
      return exception.getStatus();
    }
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private getErrorMessage(exception: unknown): unknown {
    if (exception instanceof HttpException) {
      const resp = exception.getResponse();
      return resp;
    }
    return 'Internal server error';
  }

  private extractStack(exception: unknown): string | undefined {
    if (exception && typeof exception === 'object' && 'stack' in exception) {
      const stackValue = (exception as { stack?: unknown }).stack;
      if (typeof stackValue === 'string') {
        return stackValue;
      }
    }
    return undefined;
  }
}


