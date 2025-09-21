import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { AppLoggerService } from '../logger/app-logger.service';

@Injectable()
export class RequestLoggerInterceptor implements NestInterceptor {
  constructor(private readonly logger: AppLoggerService) {}

  public intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const req = http.getRequest<Request & { ip?: string }>();
    const { method, url } = req as { method: string; url: string };
    const started = Date.now();
    return next.handle().pipe(
      tap(() => {
        const elapsedMs = Date.now() - started;
        this.logger.log(`HTTP ${method} ${url} ${elapsedMs}ms`, 'Request');
      }),
    );
  }
}


