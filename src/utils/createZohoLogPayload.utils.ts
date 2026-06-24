import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { lokiLogger } from 'src/logger/loki.logger';
import { ZohoWebhookBody } from 'src/types/zoho-webhook.types';

export const createZohoLogPayload = (
  signature: string,
  payload: Partial<ZohoWebhookBody>,
  traceId?: string,
) => {
  return {
    traceId,
    'x-zoho-signature': maskSignature(signature),
    payload: JSON.stringify({
      event: payload?.event,
      requests: {
        request_id: payload?.requests?.request_id,
        request_status: payload?.requests?.request_status,
        owner_id: payload?.requests?.owner_id,
        zsdocumentid: payload?.requests?.zsdocumentid,
        owner_email: payload?.requests?.owner_email,
      },
      notifications: {
        action_id: payload?.notifications?.action_id,
      },
      timestamp: payload?.timestamp,
    }),
  };
};

export const maskSignature = (signature: string): string => {
  if (!signature || signature.length <= 8) {
    return signature; // or handle edge case differently
  }

  const start = signature.slice(0, 4);
  const end = signature.slice(-4);
  const maskedMiddle = 'X'.repeat(signature.length - 8);

  return start + maskedMiddle + end;
};

export const createZohoLogs = ({
  success,
  msg,
  logsData = {},
}: {
  success: boolean;
  msg: string;
  logsData?: object;
}) =>
  lokiLogger.log({
    level: success ? 'info' : 'error',
    message: msg,
    status: success ? 'success' : 'failed',
    api: LogApi.E_SIGN,
    middleware: LogMiddleware.ZOHO_WEBHOOK,
    ...logsData,
  });
