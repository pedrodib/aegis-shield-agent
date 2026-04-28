import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

@Injectable()
export class LoggerService implements NestLoggerService {
  private readonly level: LogLevel;

  constructor() {
    this.level = (process.env.LOG_LEVEL as LogLevel) ?? 'info';
  }

  private shouldLog(level: LogLevel): boolean {
    const order: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    return order.indexOf(level) >= order.indexOf(this.level);
  }

  private format(level: string, message: string, context?: string): string {
    const ts = new Date().toISOString();
    const ctx = context ? ` [${context}]` : '';
    return `${ts} ${level.toUpperCase()}${ctx} ${message}`;
  }

  log(message: string, context?: string): void {
    if (this.shouldLog('info')) {
      process.stdout.write(this.format('info', message, context) + '\n');
    }
  }

  debug(message: string, context?: string): void {
    if (this.shouldLog('debug')) {
      process.stdout.write(this.format('debug', message, context) + '\n');
    }
  }

  warn(message: string, context?: string): void {
    if (this.shouldLog('warn')) {
      process.stderr.write(this.format('warn', message, context) + '\n');
    }
  }

  error(message: string, trace?: string, context?: string): void {
    if (this.shouldLog('error')) {
      process.stderr.write(this.format('error', message, context) + '\n');
      if (trace) process.stderr.write(trace + '\n');
    }
  }

  verbose(message: string, context?: string): void {
    this.debug(message, context);
  }

  fatal(message: string, context?: string): void {
    this.error(message, undefined, context);
  }
}
