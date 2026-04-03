import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { lokiLogger } from 'src/logger/loki.logger';
import { decodeEnv } from '../utils/decodeEnv.utils';

@Injectable()
export class ZohoSignatureGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { rawBody?: Buffer }>();

    const signature = request.headers['x-zs-webhook-signature'] as string;
    const payload = request.body;

    if (!signature) {
      lokiLogger.log({
        level: 'error',
        message: `Missing x-zoho-signature header`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
        'z-zs-webhook-signature': signature,
        payload,
        headers: request.headers,
      });
      throw new UnauthorizedException('Missing x-zoho-signature header');
    }

    const payloadString =
      typeof payload === 'string' ? payload : JSON.stringify(payload);

    if (!payloadString) {
      lokiLogger.log({
        level: 'error',
        message: `Request Body Not Found`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
        'z-zs-webhook-signature': signature,
        payload,
        headers: request.headers,
      });
      throw new UnauthorizedException('Request Body Not Found');
    }

    const secret = decodeEnv(process.env.ZOHO_WEBHOOK_KEY);
    if (!secret) {
      lokiLogger.log({
        level: 'error',
        message: `ZOHO_WEBHOOK_KEY environment variable is not defined`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
        'z-zs-webhook-signature': signature,
        payload,
        headers: request.headers,
      });
      throw new UnauthorizedException(
        'Webhook verification configuration missing',
      );
    }

    // const rawBody = request.rawBody;

    // if (!rawBody) {
    //   this.logger.error(
    //     'Raw body not available. Ensure body-parser is configured with verify callback.',
    //   );
    //   throw new UnauthorizedException('Webhook verification failed');
    // }

    const computedSignature = crypto
      .createHmac('sha256', secret)
      .update(payloadString)
      .digest('base64');

    const signatureBuffer = Buffer.from(signature, 'base64');
    const computedBuffer = Buffer.from(computedSignature, 'base64');

    if (signatureBuffer.length !== computedBuffer.length) {
      lokiLogger.log({
        level: 'error',
        message: `Signature length mismatch. Computed=${computedSignature}, Received=${signature}`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
        'z-zs-webhook-signature': signature,
        payload,
        headers: request.headers,
      });
      throw new UnauthorizedException('Invalid signature');
    }

    if (!crypto.timingSafeEqual(signatureBuffer, computedBuffer)) {
      lokiLogger.log({
        level: 'error',
        message: `Signature mismatch`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
        'z-zs-webhook-signature': signature,
        payload,
        headers: request.headers,
      });
      throw new UnauthorizedException('Invalid signature');
    }

    return true;
  }
}
