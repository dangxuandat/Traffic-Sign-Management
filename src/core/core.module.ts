import { Global, Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { AppLoggerService } from './logger/app-logger.service';
import { HttpExceptionFilter } from './filters/http-exception.filter';
import { RequestLoggerInterceptor } from './interceptors/request-logger.interceptor';

@Global()
@Module({
  providers: [
    AppLoggerService,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: RequestLoggerInterceptor,
    },
  ],
  exports: [AppLoggerService],
})
export class CoreModule {}


