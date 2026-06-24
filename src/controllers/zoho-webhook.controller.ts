import {
  Controller,
  Post,
  Body,
  Headers,
  HttpCode,
  HttpStatus,
  NotFoundException,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ZohoWebhookValidationService } from '../services/zoho-webhook-validation.service';
import { ZohoSignatureGuard } from 'src/guards/zoho-signature.guard';
import { decodeEnv } from '../utils/decodeEnv.utils';
import { ZohoWebhookBody } from 'src/types/zoho-webhook.types';
import {
  createZohoLogPayload,
  createZohoLogs,
} from 'src/utils/createZohoLogPayload.utils';

@Controller('webhooks/zoho')
export class ZohoWebhookController {
  constructor(
    private readonly validationService: ZohoWebhookValidationService,
  ) {}
  @Post('e-sign')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ZohoSignatureGuard)
  async receiveWebhook(
    @Req() req: Request & { traceId?: string },
    @Body() body: unknown,
    @Headers('x-zs-webhook-signature') signature: string,
  ) {
    // Extract partial info safely for logging, avoiding full payload

    const safeBody = body as Partial<ZohoWebhookBody>;
    const traceId = req.traceId;
    const logsData = createZohoLogPayload(signature, safeBody, traceId);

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
      createZohoLogs({
        success: false,
        msg: `Invalid Payload request. Request Info: ${JSON.stringify(requestInfo)}`,
        logsData,
      });
      throw new NotFoundException('Invalid JSON request');
    } else {
      createZohoLogs({
        success: true,
        msg: `Payload validation successful. Request Info: ${JSON.stringify(requestInfo)}`,
      });
    }

    // After validation, body is typed as ZohoWebhookBody (type guard narrows the type)

    const requests = body.requests;
    if (!requests) {
      createZohoLogs({
        success: false,
        msg: `Request is required in Payload.`,
        logsData,
      });
      return {
        success: false,
        message: 'Request is required',
        timestamp: new Date().toISOString(),
      };
    }

    if (!requests.request_status) {
      createZohoLogs({
        success: false,
        msg: `requests.request_status is required in Payload.`,
        logsData,
      });
      return {
        success: false,
        message: 'Request status is required',
        timestamp: new Date().toISOString(),
      };
    }

    const requestStatus = requests.request_status;
    if (!['completed', 'declined'].includes(requestStatus)) {
      createZohoLogs({
        success: false,
        msg: `Request status is not valid. Status: ${requestStatus}`,
        logsData,
      });
      return {
        success: false,
        message: 'Request status is not completed',
        timestamp: new Date().toISOString(),
      };
    }

    if (!process?.env?.WORKDAY_URL) {
      createZohoLogs({
        success: false,
        msg: 'WORKDAY_URL environment variable is not defined',
        logsData,
      });
      return {
        success: false,
        message: 'WORKDAY_URL environment variable is not defined',
        timestamp: new Date().toISOString(),
      };
    }

    try {
      // basic auth, post method
      createZohoLogs({
        success: true,
        msg: `Calling Workday for request_id=${requests.request_id}`,
      });
      const workdayUrl = decodeEnv(process.env.WORKDAY_URL) ?? '';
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
        createZohoLogs({
          success: false,
          msg: `Workday request failed. Status: ${requestData.status}. Body preview: ${response.substring(0, 200)}`,
          logsData,
        });
      } else {
        createZohoLogs({
          success: true,
          msg: `Webhook processed and sent to Workday. Status: ${requestData.status}.`,
          logsData,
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
      createZohoLogs({
        success: false,
        msg: `Error from Workday: ${error instanceof Error ? error.message : String(error)}`,
        logsData,
      });

      return {
        success: false,
        message: 'Failed to send request to Workday',
        timestamp: new Date().toISOString(),
      };
    }
  }
}
