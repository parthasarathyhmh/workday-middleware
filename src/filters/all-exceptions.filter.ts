import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { lokiLogger } from 'src/logger/loki.logger';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : 500;

    // Log 404 errors for unknown URLs
    if (exception instanceof NotFoundException || status === 404) {
      if (request.url !== '/favicon.ico') {
        lokiLogger.log({
          level: 'warn',
          message: `Unknown URL access attempt: ${request.method} ${request.url}`,
          status: 'failed',
          api: 'Unknown', // Fallback for unknown
          middleware: 'Unknown', // Fallback for unknown
        });
      }
    }

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception?.message || 'Internal server error',
    });
  }
}
