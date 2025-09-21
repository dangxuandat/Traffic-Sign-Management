import { ConsoleLogger, Injectable, LogLevel } from '@nestjs/common';

/**
 * Application-wide structured logger.
 */
@Injectable()
export class AppLoggerService extends ConsoleLogger {
  private readonly contextName: string;
  private readonly enabledLevels: LogLevel[];

  constructor(context = 'App') {
    super(context, { timestamp: true });
    this.contextName = context;
    this.enabledLevels = this.resolveLogLevels();
    this.setLogLevels(this.enabledLevels);
  }

  public setContext(context: string): void {
    this.context = context;
  }

  public log(message: string, context?: string): void {
    super.log(this.formatPayload(message), context ?? this.contextName);
  }

  public error(message: string, trace?: string, context?: string): void {
    super.error(this.formatPayload(message), trace, context ?? this.contextName);
  }

  public warn(message: string, context?: string): void {
    super.warn(this.formatPayload(message), context ?? this.contextName);
  }

  public debug(message: string, context?: string): void {
    super.debug(this.formatPayload(message), context ?? this.contextName);
  }

  public verbose(message: string, context?: string): void {
    super.verbose(this.formatPayload(message), context ?? this.contextName);
  }

  private formatPayload(message: string): string {
    const payload = { message } as const;
    return JSON.stringify(payload);
  }

  private resolveLogLevels(): LogLevel[] {
    const env = process.env.NODE_ENV ?? 'development';
    if (env === 'production') {
      return ['log', 'error', 'warn'];
    }
    return ['log', 'error', 'warn', 'debug', 'verbose'];
  }
}


