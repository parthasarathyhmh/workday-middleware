import { Injectable } from '@nestjs/common';
import { DateTime } from 'luxon';
import { decodeEnv } from 'src/utils/decodeEnv.utils';
import { processDoc } from '../database/plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

@Injectable()
export class WorkdayBackupService {
  constructor() {}

  encryptBackupRowIfEnabled(
    row: Record<string, unknown>,
    schema: BackupEncryptionSchema = BackupEncryptionSchema.PurchaseOrder,
  ): void {
    if (decodeEnv(process.env.DB_ENCRYPTION_ENABLED) !== 'true') {
      return;
    }
    processDoc(
      row,
      undefined,
      true,
      'encrypt',
      getBackupEncryptionExcludeFields(schema),
    );
  }

  async getPurchaseOrderLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_PURCHASE_ORDER_REPORT_BASE_URL',
      reportLabel: 'Purchase Order Logs',
      updatedFrom,
      updatedTo,
    });
  }

  async getSupplierInvoiceLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_SUPPLIER_INVOICE_REPORT_BASE_URL',
      reportLabel: 'Supplier Invoice Logs',
      updatedFrom,
      updatedTo,
    });
  }

  async getCustomerMasterLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_CUSTOMER_MASTER_REPORT_BASE_URL',
      reportLabel: 'Customer Master Logs',
      updatedFrom,
      updatedTo,
    });
  }

  async getSupplierMasterLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_SUPPLIER_MASTER_REPORT_BASE_URL',
      reportLabel: 'Supplier Master Logs',
      updatedFrom,
      updatedTo,
    });
  }

  async getHrMasterLogs(
    completedDateFrom: string,
    completedDateTo: string,
  ): Promise<unknown> {
    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_HR_MASTER_REPORT_BASE_URL',
      reportLabel: 'HR Master Logs',
      updatedFrom: completedDateFrom,
      updatedTo: completedDateTo,
      dateFromParam: 'Completed_Date_From',
      dateToParam: 'Completed_Date_To',
    });
  }

  async getAssetMasterLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_ASSET_MASTER_REPORT_BASE_URL',
      reportLabel: 'Asset Master Logs',
      updatedFrom,
      updatedTo,
      extraQueryParams: { Accounting_Information_not_Assigned: '0' },
    });
  }

  async getSpendAuthorizationsLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    const companyWid = decodeEnv(
      process.env.BACKUP_API_SPEND_AUTHORIZATIONS_COMPANY_WID,
    );
    if (!companyWid) {
      throw new Error(
        'BACKUP_API_SPEND_AUTHORIZATIONS_COMPANY_WID is not set (base64-encoded Company!WID)',
      );
    }

    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_SPEND_AUTHORIZATIONS_REPORT_BASE_URL',
      reportLabel: 'Spend Authorizations Logs',
      updatedFrom,
      updatedTo,
      extraQueryParams: { 'Company!WID': companyWid },
    });
  }

  async getExpensesLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    const companyWid = decodeEnv(process.env.BACKUP_API_EXPENSES_COMPANY_WID);
    if (!companyWid) {
      throw new Error(
        'BACKUP_API_EXPENSES_COMPANY_WID is not set (base64-encoded Company!WID)',
      );
    }

    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_EXPENSES_REPORT_BASE_URL',
      reportLabel: 'Expenses Logs',
      updatedFrom,
      updatedTo,
      extraQueryParams: { 'Company!WID': companyWid },
    });
  }

  async getCustomerInvoiceLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    const companyWid = decodeEnv(
      process.env.BACKUP_API_CUSTOMER_INVOICE_COMPANY_WID,
    );
    if (!companyWid) {
      throw new Error(
        'BACKUP_API_CUSTOMER_INVOICE_COMPANY_WID is not set (base64-encoded Company!WID)',
      );
    }

    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_CUSTOMER_INVOICE_REPORT_BASE_URL',
      reportLabel: 'Customer Invoice Logs',
      updatedFrom,
      updatedTo,
      extraQueryParams: { 'Company!WID': companyWid },
    });
  }

  async getGlPostingsLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    const companyWid = decodeEnv(
      process.env.BACKUP_API_GL_POSTINGS_COMPANY_WID,
    );
    const periodWid = decodeEnv(process.env.BACKUP_API_GL_POSTINGS_PERIOD_WID);
    const yearWid = decodeEnv(process.env.BACKUP_API_GL_POSTINGS_YEAR_WID);
    if (!companyWid) {
      throw new Error(
        'BACKUP_API_GL_POSTINGS_COMPANY_WID is not set (base64-encoded Company!WID)',
      );
    }
    if (!periodWid) {
      throw new Error(
        'BACKUP_API_GL_POSTINGS_PERIOD_WID is not set (base64-encoded Period!WID)',
      );
    }
    if (!yearWid) {
      throw new Error(
        'BACKUP_API_GL_POSTINGS_YEAR_WID is not set (base64-encoded Year!WID)',
      );
    }

    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_GL_POSTINGS_REPORT_BASE_URL',
      reportLabel: 'GL Postings Logs',
      updatedFrom,
      updatedTo,
      extraQueryParams: {
        'Period!WID': periodWid,
        'Year!WID': yearWid,
        'Company!WID': companyWid,
        Include_System_Generated_Retained_Earnings: '0',
        Include_Beginning_Balance: '0',
      },
    });
  }

  async getSupplierPaymentDetailsLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    const companyWid = decodeEnv(
      process.env.BACKUP_API_SUPPLIER_PAYMENT_DETAILS_COMPANY_WID,
    );
    if (!companyWid) {
      throw new Error(
        'BACKUP_API_SUPPLIER_PAYMENT_DETAILS_COMPANY_WID is not set (base64-encoded Company!WID)',
      );
    }

    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_SUPPLIER_PAYMENT_DETAILS_REPORT_BASE_URL',
      reportLabel: 'Supplier Payment Details Logs',
      updatedFrom,
      updatedTo,
      extraQueryParams: { 'Company!WID': companyWid },
    });
  }

  async getProjectLogs(
    updatedFrom: string,
    updatedTo: string,
  ): Promise<unknown> {
    const hierarchiesWid = decodeEnv(
      process.env.BACKUP_API_PROJECT_HIERARCHIES_WID,
    );
    if (!hierarchiesWid) {
      throw new Error(
        'BACKUP_API_PROJECT_HIERARCHIES_WID is not set (base64-encoded Projects_and_Project_Hierarchies!WID)',
      );
    }

    return this.fetchBackupReport({
      baseUrlEnvKey: 'BACKUP_API_PROJECT_REPORT_BASE_URL',
      reportLabel: 'Project Logs',
      updatedFrom,
      updatedTo,
      extraQueryParams: {
        Include_Subordinate_Project_Hierarchies: '1',
        'Projects_and_Project_Hierarchies!WID': hierarchiesWid,
      },
    });
  }

  private async fetchBackupReport(options: {
    baseUrlEnvKey: string;
    reportLabel: string;
    updatedFrom: string;
    updatedTo: string;
    dateFromParam?: string;
    dateToParam?: string;
    extraQueryParams?: Record<string, string>;
  }): Promise<unknown> {
    const base = decodeEnv(process.env[options.baseUrlEnvKey])?.replace(
      /\/$/,
      '',
    );
    if (!base) {
      throw new Error(
        `${options.baseUrlEnvKey} is not set (base64-encoded report URL without query string)`,
      );
    }

    const dateFromParam = options.dateFromParam ?? 'Updated_From';
    const dateToParam = options.dateToParam ?? 'Updated_To';

    const qs = new URLSearchParams({
      [dateFromParam]: options.updatedFrom,
      [dateToParam]: options.updatedTo,
      format: 'json',
      ...options.extraQueryParams,
    });
    const url = `${base}?${qs.toString()}`;

    console.log('fetchBackupReport url:- ', url);

    const token = await this.getBackupApiToken();

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    if (!response.ok) {
      throw new Error(
        `${options.reportLabel} request failed (HTTP ${response.status}): ${text.slice(0, 500)}`,
      );
    }

    try {
      return JSON.parse(text) as unknown;
    } catch {
      throw new Error(
        `${options.reportLabel} response was not valid JSON: ${text.slice(0, 500)}`,
      );
    }
  }

  private async getBackupApiToken(): Promise<string> {
    const tokenUrl = decodeEnv(process.env.BACKUP_API_GENERATE_TOKEN);
    const refreshToken = decodeEnv(process.env.BACKUP_API_REFRESH_TOKEN);
    const clientId = decodeEnv(process.env.BACKUP_API_CLIENT_ID);
    const clientSecret = decodeEnv(process.env.BACKUP_API_CLIENT_SECRET);

    if (!tokenUrl || !refreshToken || !clientId || !clientSecret) {
      throw new Error(
        'BACKUP_API_GENERATE_TOKEN, BACKUP_API_REFRESH_TOKEN, BACKUP_API_CLIENT_ID, and BACKUP_API_CLIENT_SECRET must be set (base64-encoded values)',
      );
    }

    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
    }).toString();

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain',
      },
      body,
    });

    const text = await response.text();
    const statusCode = response.status;
    let parsed: {
      access_token?: string;
      token_type?: string;
      refresh_token?: string;
      error?: string;
      error_description?: string;
    };
    try {
      parsed = JSON.parse(text) as typeof parsed;
    } catch {
      throw new Error(
        `Get Backup API token endpoint did not return JSON (HTTP ${statusCode})`,
      );
    }

    if (parsed.error) {
      const detail = `${parsed.error}${parsed.error_description ? `: ${parsed.error_description}` : ''}`;
      throw new Error(`getBackupApiToken OAuth error ${detail}`);
    }

    if (statusCode < 200 || statusCode >= 300) {
      throw new Error(
        `getBackupApiToken HTTP ${statusCode} bodyPreview=${text.slice(0, 500)}`,
      );
    }

    const accessToken = parsed.access_token;
    if (!accessToken) {
      throw new Error('getBackupApiToken response JSON missing access_token');
    }

    return accessToken;
  }

  generateLogsTimeFilter() {
    // const from = '2026-03-31T14:00:00.000-07:00';
    // const to = '2026-04-30T15:00:00.000-07:00';

    const from = DateTime.now()
      .setZone('Asia/Kolkata')
      .minus({ days: 1 })
      .startOf('day')
      .setZone('America/Los_Angeles')
      .toISO();

    const to = DateTime.now()
      .setZone('Asia/Kolkata')
      .minus({ days: 1 })
      .endOf('day')
      .setZone('America/Los_Angeles')
      .toISO();

    return { from, to };
  }
}
