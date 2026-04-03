import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { ZohoWebhookValidationService } from '../services/zoho-webhook-validation.service';
import { ZohoSignatureGuard } from 'src/guards/zoho-signature.guard';
import { decodeEnv } from '../utils/decodeEnv.utils';
import { lokiLogger } from 'src/logger/loki.logger';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { ZohoWebhookBody } from 'src/types/zoho-webhook.types';

@Controller('webhooks/zoho')
export class ZohoWebhookController {
  constructor(
    private readonly validationService: ZohoWebhookValidationService,
  ) {}
  @Post('e-sign')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ZohoSignatureGuard)
  async receiveWebhook(@Body() body: unknown) {
    // Extract partial info safely for logging, avoiding full payload
    const safeBody = body as Partial<ZohoWebhookBody>;
    const requestInfo = safeBody?.requests
      ? {
          request_id: safeBody?.requests?.request_id,
          request_status: safeBody?.requests?.request_status,
          request_name: safeBody?.requests?.request_name,
          owner_email: safeBody?.requests?.owner_email,
        }
      : 'No requests object';

    // Validate the webhook body
    if (!this.validationService.validateWebhookBody(body)) {
      lokiLogger.log({
        level: 'error',
        message: `Invalid JSON request. Request Info: ${JSON.stringify(requestInfo)}`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
      });
      throw new NotFoundException('Invalid JSON request');
    }

    // After validation, body is typed as ZohoWebhookBody (type guard narrows the type)

    const requests = body.requests;
    if (!requests) {
      lokiLogger.log({
        level: 'error',
        message: `Request is required`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
      });
      return {
        success: false,
        message: 'Request is required',
        timestamp: new Date().toISOString(),
      };
    }

    if (!requests.request_status) {
      lokiLogger.log({
        level: 'error',
        message: `Request status is required`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
      });
      return {
        success: false,
        message: 'Request status is required',
        timestamp: new Date().toISOString(),
      };
    }

    const requestStatus = requests.request_status;
    if (requestStatus !== 'completed') {
      lokiLogger.log({
        level: 'error',
        message: `Request status is not completed. Status: ${requestStatus}`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
      });
      return {
        success: false,
        message: 'Request status is not completed',
        timestamp: new Date().toISOString(),
      };
    }

    try {
      // basic auth, post method
      const workdayUrl = decodeEnv(process.env.WORKDAY_URL) ?? '';
      const workDayPayload = JSON.stringify({
        requests: body.requests,
        notifications: body.notifications,
      });
      const requestData = await fetch(workdayUrl, {
        method: 'POST',
        body: JSON.stringify({
          requests: body.requests,
          notifications: body.notifications,
        }),
        headers: {
          Authorization: `Basic ${Buffer.from(`${decodeEnv(process.env.WORKDAY_USERNAME)}:${decodeEnv(process.env.WORKDAY_PASS)}`).toString('base64')}`,
          'Content-Type': 'application/json',
        },
      });

      const response = await requestData.text();

      if (!requestData.ok) {
        lokiLogger.log({
          level: 'error',
          message: `Workday request failed. Status: ${requestData.status}. Body preview: ${response.substring(0, 200)}`,
          status: 'failed',
          api: LogApi.E_SIGN,
          middleware: LogMiddleware.ZOHO_WEBHOOK,
          workdayUrl: workdayUrl,
          workDayPayload: workDayPayload,
          workdayResponse: response,
        });
      } else {
        lokiLogger.log({
          level: 'info',
          message: `Webhook processed and sent to Workday. Status: ${requestData.status}`,
          status: 'success',
          api: LogApi.E_SIGN,
          middleware: LogMiddleware.ZOHO_WEBHOOK,
        });
      }

      return {
        success: requestData.ok,
        message: requestData.ok
          ? 'Webhook received successfully'
          : 'Failed to send request to Workday',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      lokiLogger.log({
        level: 'error',
        message: `Error from Workday: ${error instanceof Error ? error.message : String(error)}`,
        status: 'failed',
        api: LogApi.E_SIGN,
        middleware: LogMiddleware.ZOHO_WEBHOOK,
      });

      return {
        success: false,
        message: 'Failed to send request to Workday',
        timestamp: new Date().toISOString(),
      };
    }
  }
}
