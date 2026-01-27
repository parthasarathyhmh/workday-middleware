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
import { AllowedAccess } from '../decorators/allowed-domains.decorator';
import { ZohoWebhookValidationService } from '../services/zoho-webhook-validation.service';
import { ZohoSignatureGuard } from 'src/guards/zoho-signature.guard';

@Controller('webhooks/zoho')
export class ZohoWebhookController {
  constructor(
    private readonly validationService: ZohoWebhookValidationService,
  ) {}
  @Post('e-sign')
  @HttpCode(HttpStatus.OK)
  // @AllowedAccess(
  //   process.env.ACCESS_KEY || '',
  //   'zoho.com',
  //   'zoho.in',
  //   'zoho.eu',
  // )
  @UseGuards(ZohoSignatureGuard)
  async receiveWebhook(
    @Body() body: unknown,

    @Headers() headers: Record<string, string>,
  ) {
    // Validate the webhook body

    if (!this.validationService.validateWebhookBody(body)) {
      throw new NotFoundException('Invalid JSON request');
    }

    // After validation, body is typed as ZohoWebhookBody (type guard narrows the type)

    console.log('Received Zoho webhook:', {

      body,

      headers
      // : {

      //   'x-webhook-key': headers['x-webhook-key'],

      //   origin: headers.origin,

      //   referer: headers.referer,

      // },

    });
    console.log(headers,"header")

    const requests = body.requests;
    if (!requests) {
      return {
        success: false,
        message: 'Request is required',
        timestamp: new Date().toISOString(),
      };
    }

    if (!requests.request_status) {
      return {
        success: false,
        message: 'Request status is required',
        timestamp: new Date().toISOString(),
      };
    }

    const requestStatus = requests.request_status;
    if (requestStatus !== 'completed') {
      return {
        success: false,
        message: 'Request status is not completed',
        timestamp: new Date().toISOString(),
      };
    }

    try {
      // basic auth, post method
      const requestData = await fetch(process.env.WORKDAY_URL || '', {
        method: 'POST',
        body: JSON.stringify({
          requests: body.requests,

          notifications: body.notifications,
        }),
        headers: {
          Authorization: `Basic ${Buffer.from(`${process.env.WORKDAY_USERNAME}:${process.env.WORKDAY_PASS}`).toString('base64')}`,
          // 'Content-Type': 'application/json',
        },
      });

      const response = await requestData.text();

      console.log('Response from Workday:', response);

      return {
        success: true,
        message: 'Webhook received successfully',
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      console.log('Error from Workday:', error);

      return {
        success: false,
        message: 'Failed to send request to Workday',
        timestamp: new Date().toISOString(),
      };
    }
  }

  @Post('summit')
  @HttpCode(HttpStatus.OK)
  @AllowedAccess(
    process.env.ACCESS_KEY || '',

    'zoho.com',

    'zoho.in',

    'zoho.eu',
  )
  receiveSummitWebhook(
    @Body() body: Record<string, unknown>,
    @Headers() headers: Record<string, string>,
  ) {
    console.log('Received Zoho Summit webhook:', {
      body,
      headers: {
        'x-webhook-key': headers['x-webhook-key'],
        origin: headers.origin,
        referer: headers.referer,
      },
    });

    return {
      success: true,
      message: 'Summit webhook received successfully',
      timestamp: new Date().toISOString(),
      data: body,
    };
  }
}
