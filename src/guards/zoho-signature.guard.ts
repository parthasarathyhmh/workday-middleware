import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as crypto from 'crypto';

import { decodeEnv } from '../utils/decodeEnv.utils';
import {
  createZohoLogPayload,
  createZohoLogs,
  maskSignature,
} from 'src/utils/createZohoLogPayload.utils';
import { ZohoWebhookBody } from 'src/types/zoho-webhook.types';

@Injectable()
export class ZohoSignatureGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Request & { rawBody?: Buffer; traceId?: string }>();
    const traceId = crypto.randomUUID();
    const signature = request.headers['x-zs-webhook-signature'] as string;
    const payload = request.body as Partial<ZohoWebhookBody>;
    const logsData = createZohoLogPayload(signature, payload, traceId);

    createZohoLogs({
      success: true,
      msg: 'Received Zoho webhook at /webhooks/zoho/e-sign',
      logsData,
    });

    if (!signature) {
      createZohoLogs({
        success: false,
        msg: 'Missing x-zs-webhook-signature header',
        logsData,
      });

      throw new UnauthorizedException('Missing x-zoho-signature header');
    } else {
      createZohoLogs({
        success: true,
        msg: 'X-ZS-Webhook-Signature header is present',
      });
    }

    const payloadString =
      typeof payload === 'string' ? payload : JSON.stringify(payload);

    if (!payloadString) {
      createZohoLogs({
        success: false,
        msg: 'Request Body Not Found',
        logsData,
      });

      throw new UnauthorizedException('Request Body Not Found');
    } else {
      createZohoLogs({
        success: true,
        msg: 'Request Body Found',
      });
    }

    const secret = decodeEnv(process.env.ZOHO_WEBHOOK_KEY);
    if (!secret) {
      createZohoLogs({
        success: false,
        msg: 'ZOHO_WEBHOOK_KEY environment variable is not defined',
        logsData,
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
    const signatureValid = `Computed=${maskSignature(computedSignature)}, Received=${maskSignature(signature)}`;

    if (signatureBuffer.length !== computedBuffer.length) {
      createZohoLogs({
        success: false,
        msg: `Invalid Signature. Signature length mismatch. ${signatureValid}`,
        logsData,
      });
      throw new UnauthorizedException('Invalid signature');
    } else {
      createZohoLogs({
        success: true,
        msg: `Signature length is valid. ${signatureValid}`,
      });
    }

    if (!crypto.timingSafeEqual(signatureBuffer, computedBuffer)) {
      createZohoLogs({
        success: false,
        msg: `Signature mismatch. ${signatureValid}`,
        logsData,
      });
      throw new UnauthorizedException('Invalid signature');
    } else {
      createZohoLogs({
        success: true,
        msg: `Signature is valid. ${signatureValid}`,
      });
    }

    request.traceId = traceId;

    return true;
  }
}
