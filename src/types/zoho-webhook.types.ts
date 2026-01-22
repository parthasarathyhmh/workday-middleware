export interface DocumentId {
  document_name: string;
  document_size: number;
  document_order: string;
  is_nom151_present: boolean;
  is_editable: boolean;
  is_html_content_present: boolean;
  total_pages: number;
  document_id: string;
}

export interface Action {
  verify_recipient: boolean;
  action_type: string;
  action_id: string;
  is_revoked: boolean;
  recipient_email: string;
  is_embedded: boolean;
  signing_order: number;
  verification_type: string;
  recipient_name: string;
  recipient_phonenumber: string;
  recipient_countrycode: string;
  action_status: string;
}

export interface Requests {
  request_status: string;
  owner_email: string;
  document_ids: DocumentId[];
  self_sign: boolean;
  owner_id: string;
  request_name: string;
  modified_time: number;
  action_time: number;
  is_deleted: boolean;
  is_sequential: boolean;
  org_id: string;
  owner_first_name: string;
  request_type_name: string;
  owner_last_name: string;
  request_id: string;
  request_type_id: string;
  zsdocumentid: string;
  actions: Action[];
}

export interface Notifications {
  performed_by_email: string;
  performed_at: number;
  country: string;
  activity: string;
  operation_type: string;
  action_id: string;
  latitude: number;
  performed_by_name: string;
  signing_order: number;
  ip_address: string;
  longitude: number;
}

export interface ZohoWebhookBody {
  event: string;
  timestamp: string;
  requests: Requests;
  notifications: Notifications;
}
