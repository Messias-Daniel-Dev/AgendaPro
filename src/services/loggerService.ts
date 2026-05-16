// ========================================
// AgendaPro - Logger Service
// ========================================

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogContext {
  [key: string]: any;
}

class LoggerService {
  private isDevelopment = import.meta.env.DEV;

  private log(level: LogLevel, message: string, context?: LogContext) {
    const timestamp = new Date().toISOString();
    const logData = {
      timestamp,
      level: level.toUpperCase(),
      message,
      ...context,
      environment: this.isDevelopment ? 'development' : 'production'
    };

    if (this.isDevelopment) {
      const colors = {
        info: '\x1b[34m', // Blue
        warn: '\x1b[33m', // Yellow
        error: '\x1b[31m', // Red
        debug: '\x1b[32m', // Green
        reset: '\x1b[0m'
      };

      console.log(
        `${colors[level]}[${logData.level}]${colors.reset} ${message}`,
        context || ''
      );
    } else {
      // Em produção, aqui enviaríamos para um serviço como Datadog, Loggly ou Supabase Edge Functions
      // Por enquanto, apenas console.error para erros críticos para que o Sentry (futuro) capture
      if (level === 'error') {
        console.error(JSON.stringify(logData));
      }
    }
  }

  info(message: string, context?: LogContext) {
    this.log('info', message, context);
  }

  warn(message: string, context?: LogContext) {
    this.log('warn', message, context);
  }

  error(message: string, context?: LogContext) {
    this.log('error', message, context);
  }

  debug(message: string, context?: LogContext) {
    this.log('debug', message, context);
  }
}

export const logger = new LoggerService();
