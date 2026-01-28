import { Injectable, Logger } from '@nestjs/common';
import { ZohoWebhookBody } from 'src/types/zoho-webhook.types';

@Injectable()
export class ZohoWebhookValidationService {
  private readonly logger = new Logger(ZohoWebhookValidationService.name);

  validateWebhookBody(body: unknown): body is ZohoWebhookBody {
    if (!body || typeof body !== 'object') {
      this.logInvalidRequest('Body is not an object', body);

      return false;
    }

    const b = body as Record<string, unknown>;

    // Validate top-level keys

    // if (!this.validateString(b.event, 'event')) return false;
    // if (!this.validateString(b.timestamp, 'timestamp')) return false;
    if (!this.validateRequests(b.requests)) return false;
    // if (!this.validateNotifications(b.notifications)) return false;
    return true;
  }

  private validateRequests(requests: unknown): boolean {
    if (!requests || typeof requests !== 'object') {
      this.logInvalidRequest('requests is not an object', requests);

      return false;
    }

    const r = requests as Record<string, unknown>;

    if (!this.validateString(r.request_status, 'requests.request_status'))
      return false;

    if (!this.validateString(r.owner_email, 'requests.owner_email'))
      return false;

    if (!this.validateDocumentIds(r.document_ids)) return false;

    // if (!this.validateBoolean(r.self_sign, 'requests.self_sign')) return false;

    if (!this.validateString(r.owner_id, 'requests.owner_id')) return false;

    // if (!this.validateString(r.request_name, 'requests.request_name'))
    //   return false;

    // if (!this.validateNumber(r.modified_time, 'requests.modified_time'))
    //   return false;

    if (!this.validateNumber(r.action_time, 'requests.action_time'))
      return false;

    // if (!this.validateBoolean(r.is_deleted, 'requests.is_deleted'))
    //   return false;

    // if (!this.validateBoolean(r.is_sequential, 'requests.is_sequential'))
    //   return false;

    // if (!this.validateString(r.org_id, 'requests.org_id')) return false;

    // if (!this.validateString(r.owner_first_name, 'requests.owner_first_name'))
    //   return false;

    // if (!this.validateString(r.request_type_name, 'requests.request_type_name'))
    //   return false;

    // if (!this.validateString(r.owner_last_name, 'requests.owner_last_name'))
    //   return false;

    // if (!this.validateString(r.request_id, 'requests.request_id')) return false;

    // if (!this.validateString(r.request_type_id, 'requests.request_type_id'))
    //   return false;

    // if (!this.validateString(r.zsdocumentid, 'requests.zsdocumentid'))
    //   return false;

    // if (!this.validateActions(r.actions)) return false;

    return true;
  }

  private validateDocumentIds(documentIds: unknown): boolean {
    if (!Array.isArray(documentIds)) {
      this.logInvalidRequest('document_ids is not an array', documentIds);

      return false;
    }

    for (let i = 0; i < documentIds.length; i++) {
      const doc = documentIds[i];

      if (!doc || typeof doc !== 'object') {
        this.logInvalidRequest(`document_ids[${i}] is not an object`, doc);

        return false;
      }

      const d = doc as Record<string, unknown>;

      if (
        !this.validateString(
          d.document_name,

          `document_ids[${i}].document_name`,
        )
      )
        return false;

      // if (
      //   !this.validateNumber(
      //     d.document_size,

      //     `document_ids[${i}].document_size`,
      //   )
      // )
      //   return false;

      // if (
      //   !this.validateString(
      //     d.document_order,

      //     `document_ids[${i}].document_order`,
      //   )
      // )
      //   return false;

      // if (
      //   !this.validateBoolean(
      //     d.is_nom151_present,

      //     `document_ids[${i}].is_nom151_present`,
      //   )
      // )
      //   return false;

      // if (
      //   !this.validateBoolean(d.is_editable, `document_ids[${i}].is_editable`)
      // )
      //   return false;

      // if (
      //   !this.validateBoolean(
      //     d.is_html_content_present,

      //     `document_ids[${i}].is_html_content_present`,
      //   )
      // )
      //   return false;

      // if (!this.validateNumber(d.total_pages, `document_ids[${i}].total_pages`))
      //   return false;

      if (!this.validateString(d.document_id, `document_ids[${i}].document_id`))
        return false;
    }

    return true;
  }

  private validateActions(actions: unknown): boolean {
    if (!Array.isArray(actions)) {
      this.logInvalidRequest('actions is not an array', actions);

      return false;
    }

    for (let i = 0; i < actions.length; i++) {
      const action = actions[i];

      if (!action || typeof action !== 'object') {
        this.logInvalidRequest(`actions[${i}] is not an object`, action);

        return false;
      }

      const a = action as Record<string, unknown>;

      if (
        !this.validateBoolean(
          a.verify_recipient,

          `actions[${i}].verify_recipient`,
        )
      )
        return false;

      if (!this.validateString(a.action_type, `actions[${i}].action_type`))
        return false;

      if (!this.validateString(a.action_id, `actions[${i}].action_id`))
        return false;

      if (!this.validateBoolean(a.is_revoked, `actions[${i}].is_revoked`))
        return false;

      if (
        !this.validateString(a.recipient_email, `actions[${i}].recipient_email`)
      )
        return false;

      if (!this.validateBoolean(a.is_embedded, `actions[${i}].is_embedded`))
        return false;

      if (!this.validateNumber(a.signing_order, `actions[${i}].signing_order`))
        return false;

      if (
        !this.validateString(
          a.verification_type,

          `actions[${i}].verification_type`,
        )
      )
        return false;

      if (
        !this.validateString(a.recipient_name, `actions[${i}].recipient_name`)
      )
        return false;

      if (
        !this.validateString(
          a.recipient_phonenumber,

          `actions[${i}].recipient_phonenumber`,
        )
      )
        return false;

      if (
        !this.validateString(
          a.recipient_countrycode,

          `actions[${i}].recipient_countrycode`,
        )
      )
        return false;

      if (!this.validateString(a.action_status, `actions[${i}].action_status`))
        return false;
    }

    return true;
  }

  private validateNotifications(notifications: unknown): boolean {
    if (!notifications || typeof notifications !== 'object') {
      this.logInvalidRequest('notifications is not an object', notifications);

      return false;
    }

    const n = notifications as Record<string, unknown>;

    if (
      !this.validateString(
        n.performed_by_email,

        'notifications.performed_by_email',
      )
    )
      return false;

    if (!this.validateNumber(n.performed_at, 'notifications.performed_at'))
      return false;

    if (!this.validateString(n.country, 'notifications.country')) return false;

    if (!this.validateString(n.activity, 'notifications.activity'))
      return false;

    if (!this.validateString(n.operation_type, 'notifications.operation_type'))
      return false;

    if (!this.validateString(n.action_id, 'notifications.action_id'))
      return false;

    if (!this.validateNumber(n.latitude, 'notifications.latitude'))
      return false;

    if (
      !this.validateString(
        n.performed_by_name,

        'notifications.performed_by_name',
      )
    )
      return false;

    if (!this.validateNumber(n.signing_order, 'notifications.signing_order'))
      return false;

    if (!this.validateString(n.ip_address, 'notifications.ip_address'))
      return false;

    if (!this.validateNumber(n.longitude, 'notifications.longitude'))
      return false;

    return true;
  }

  private validateString(value: unknown, path: string): boolean {
    if (typeof value !== 'string') {
      this.logInvalidRequest(`${path} is not a string`, value);

      return false;
    }

    return true;
  }

  private validateNumber(value: unknown, path: string): boolean {
    if (typeof value !== 'number') {
      this.logInvalidRequest(`${path} is not a number`, value);

      return false;
    }

    return true;
  }

  private validateBoolean(value: unknown, path: string): boolean {
    if (typeof value !== 'boolean') {
      this.logInvalidRequest(`${path} is not a boolean`, value);

      return false;
    }

    return true;
  }

  private logInvalidRequest(message: string, data: unknown): void {
    this.logger.error(`Invalid JSON request: ${message}`, {
      message,

      data: JSON.stringify(data, null, 2),
    });
  }
}
