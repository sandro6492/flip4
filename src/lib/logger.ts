type LogLevel = "info" | "warn" | "error" | "debug";

class Logger {
  private isDev = process.env.NODE_ENV !== "production";

  private formatMessage(level: LogLevel, message: string, context?: Record<string, unknown>): string {
    const timestamp = new Date().toISOString();
    const ctxString = context ? ` | Context: ${JSON.stringify(context)}` : "";
    return `[${timestamp}] [${level.toUpperCase()}] ${message}${ctxString}`;
  }

  info(message: string, context?: Record<string, unknown>) {
    console.log(this.formatMessage("info", message, context));
  }

  warn(message: string, context?: Record<string, unknown>) {
    console.warn(this.formatMessage("warn", message, context));
  }

  error(message: string, error?: unknown, context?: Record<string, unknown>) {
    const errorDetails = error instanceof Error ? { name: error.name, message: error.message, stack: error.stack } : error;
    console.error(this.formatMessage("error", message, { ...context, errorDetails }));
  }

  debug(message: string, context?: Record<string, unknown>) {
    if (this.isDev) {
      console.debug(this.formatMessage("debug", message, context));
    }
  }
}

export const logger = new Logger();
