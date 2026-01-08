import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import * as crypto from 'crypto';

@Injectable()
export class ZohoSignatureGuard implements CanActivate {
  private readonly logger = new Logger(ZohoSignatureGuard.name);

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request & { rawBody?: Buffer }>();

    const signature = request.headers['x-zoho-signature'] as string;

    if (!signature) {
      this.logger.warn('Missing x-zoho-signature header');
      throw new UnauthorizedException('Missing x-zoho-signature header');
    }

    const rawBody = request.rawBody;
    if (!rawBody) {
      this.logger.error(
        'Raw body not available. Ensure body-parser is configured with verify callback.',
      );
      throw new UnauthorizedException('Webhook verification failed');
    }

    const secret = process.env.ZOHO_WEBHOOK_KEY;
    if (!secret) {
      this.logger.error('ZOHO_WEBHOOK_KEY environment variable is not defined');
      throw new UnauthorizedException('Webhook verification configuration missing');
    }

    const computedSignature = crypto
      .createHmac('sha256', secret)
      .update(rawBody)
      .digest('base64');

    const receivedBuffer = Buffer.from(signature, 'base64');
    const computedBuffer = Buffer.from(computedSignature, 'base64');

    if (receivedBuffer.length !== computedBuffer.length) {
      this.logger.warn(
        `Signature length mismatch. Computed=${computedSignature}, Received=${signature}`,
      );
      throw new UnauthorizedException('Invalid signature');
    }

    if (!crypto.timingSafeEqual(receivedBuffer, computedBuffer)) {
      this.logger.warn('Signature mismatch');
      throw new UnauthorizedException('Invalid signature');
    }

    return true;
  }
}
