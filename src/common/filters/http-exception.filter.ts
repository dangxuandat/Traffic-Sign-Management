import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const status = exception instanceof HttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const message = exception instanceof HttpException
      ? (exception.getResponse() as any)
      : { message: 'Internal server error' };

    const errorResponse = {
      statusCode: status,
      path: request.url,
      method: request.method,
      requestId: request.id,
      error: typeof message === 'string' ? { message } : message,
      timestamp: new Date().toISOString(),
    };

    response.status(status).json(errorResponse);
  }
}


