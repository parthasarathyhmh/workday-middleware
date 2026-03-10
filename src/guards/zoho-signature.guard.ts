import {
  Body,
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { decodeEnv } from '../utils/decodeEnv.utils';

@Injectable()
export class ZohoSignatureGuard implements CanActivate {
  private readonly logger = new Logger(ZohoSignatureGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { rawBody?: Buffer }>();

    const signature = request.headers['x-zs-webhook-signature'] as string;
    const payload = request.body;

    if (!signature) {
      this.logger.warn('Missing x-zoho-signature header');
      throw new UnauthorizedException('Missing x-zoho-signature header');
    }

    const payloadString =
      typeof payload === 'string' ? payload : JSON.stringify(payload);

    if (!payloadString) {
      this.logger.error('Request Body Not Found');
      throw new UnauthorizedException('Request Body Not Found');
    }

    const secret = decodeEnv(process.env.ZOHO_WEBHOOK_KEY);
    if (!secret) {
      this.logger.error('ZOHO_WEBHOOK_KEY environment variable is not defined');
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

    console.log('computedSignature', computedSignature);
    console.log('signature', signature);

    const signatureBuffer = Buffer.from(signature, 'base64');
    const computedBuffer = Buffer.from(computedSignature, 'base64');

    if (signatureBuffer.length !== computedBuffer.length) {
      this.logger.warn(
        `Signature length mismatch. Computed=${computedSignature}, Received=${signature}`,
      );
      throw new UnauthorizedException('Invalid signature');
    }

    if (!crypto.timingSafeEqual(signatureBuffer, computedBuffer)) {
      this.logger.warn('Signature mismatch');
      throw new UnauthorizedException('Invalid signature');
    }

    this.logger.log('Hashes match,webhook payload is valid!!');

    return true;
  }
}
