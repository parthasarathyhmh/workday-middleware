import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { randomUUID } from 'crypto';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { lokiLogger } from 'src/logger/loki.logger';
import { PurchaseOrderService } from 'src/services/purchase-order.service';
import { SupplierInvoiceService } from 'src/services/supplier-invoice.service';
import { CustomerMasterService } from 'src/services/customer-master.service';
import { SupplierMasterService } from 'src/services/supplier-master.service';
import { SupplierPaymentDetailsService } from 'src/services/supplier-payment-details.service';
import { CustomerInvoiceService } from 'src/services/customer-invoice.service';
import { HrMasterService } from 'src/services/hr-master.service';
import { AssetMasterService } from 'src/services/asset-master.service';
import { ExpensesService } from 'src/services/expenses.service';
import { SpendAuthorizationsService } from 'src/services/spend-authorizations.service';
import { GlPostingsService } from 'src/services/gl-postings.service';
import { ProjectService } from 'src/services/project.service';
import { BackupFailureAttempt, MailService } from 'src/mail/mail.service';
import { decodeEnv } from 'src/utils/decodeEnv.utils';

type BackupCronConfig = {
  label: string;
  api: LogApi;
  middleware: LogMiddleware;
  run: (traceId: string) => Promise<{ insertedCount: number; ids: string[] }>;
};

@Injectable()
export class PurchaseOrderLogsScheduler {
  constructor(
    private readonly purchaseOrderService: PurchaseOrderService,
    private readonly supplierInvoiceService: SupplierInvoiceService,
    private readonly customerMasterService: CustomerMasterService,
    private readonly supplierMasterService: SupplierMasterService,
    private readonly supplierPaymentDetailsService: SupplierPaymentDetailsService,
    private readonly customerInvoiceService: CustomerInvoiceService,
    private readonly hrMasterService: HrMasterService,
    private readonly assetMasterService: AssetMasterService,
    private readonly expensesService: ExpensesService,
    private readonly spendAuthorizationsService: SpendAuthorizationsService,
    private readonly glPostingsService: GlPostingsService,
    private readonly projectService: ProjectService,
    private readonly mailService: MailService,
  ) {}

  // onModuleInit(): void {
  //   // this.runPurchaseOrderDailyBackup();
  //   // this.runSupplierInvoiceDailyBackup();
  //   // this.runCustomerMasterDailyBackup();
  //   // this.runSupplierPaymentDetailsDailyBackup();
  // }

  // @Cron('30 0 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runPurchaseOrderDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Purchase Order Logs',
      api: LogApi.PURCHASE_ORDER_LOGS_CRON,
      middleware: LogMiddleware.PURCHASE_ORDER_LOGS,
      run: (traceId) => this.purchaseOrderService.saveReportPayload(traceId),
    });
  }

  // @Cron('40 0 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runSupplierInvoiceDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Supplier Invoice Logs',
      api: LogApi.SUPPLIER_INVOICE_LOGS_CRON,
      middleware: LogMiddleware.SUPPLIER_INVOICE_LOGS,
      run: (traceId) => this.supplierInvoiceService.saveReportPayload(traceId),
    });
  }

  // @Cron('50 0 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runCustomerMasterDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Customer Master Logs',
      api: LogApi.CUSTOMER_MASTER_LOGS_CRON,
      middleware: LogMiddleware.CUSTOMER_MASTER_LOGS,
      run: (traceId) => this.customerMasterService.saveReportPayload(traceId),
    });
  }

  // @Cron('10 1 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runSupplierMasterDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Supplier Master Logs',
      api: LogApi.SUPPLIER_MASTER_LOGS_CRON,
      middleware: LogMiddleware.SUPPLIER_MASTER_LOGS,
      run: (traceId) => this.supplierMasterService.saveReportPayload(traceId),
    });
  }

  // @Cron('0 1 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runSupplierPaymentDetailsDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Supplier Payment Details Logs',
      api: LogApi.SUPPLIER_PAYMENT_DETAILS_LOGS_CRON,
      middleware: LogMiddleware.SUPPLIER_PAYMENT_DETAILS_LOGS,
      run: (traceId) =>
        this.supplierPaymentDetailsService.saveReportPayload(traceId),
    });
  }

  // @Cron('20 1 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runCustomerInvoiceDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Customer Invoice Logs',
      api: LogApi.CUSTOMER_INVOICE_LOGS_CRON,
      middleware: LogMiddleware.CUSTOMER_INVOICE_LOGS,
      run: (traceId) => this.customerInvoiceService.saveReportPayload(traceId),
    });
  }

  // @Cron('30 1 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runHrMasterDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'HR Master Logs',
      api: LogApi.HR_MASTER_LOGS_CRON,
      middleware: LogMiddleware.HR_MASTER_LOGS,
      run: (traceId) => this.hrMasterService.saveReportPayload(traceId),
    });
  }

  // @Cron('40 1 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runAssetMasterDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Asset Master Logs',
      api: LogApi.ASSET_MASTER_LOGS_CRON,
      middleware: LogMiddleware.ASSET_MASTER_LOGS,
      run: (traceId) => this.assetMasterService.saveReportPayload(traceId),
    });
  }

  // @Cron('50 1 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runExpensesDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Expenses Logs',
      api: LogApi.EXPENSES_LOGS_CRON,
      middleware: LogMiddleware.EXPENSES_LOGS,
      run: (traceId) => this.expensesService.saveReportPayload(traceId),
    });
  }

  // @Cron('0 2 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runSpendAuthorizationsDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Spend Authorizations Logs',
      api: LogApi.SPEND_AUTHORIZATIONS_LOGS_CRON,
      middleware: LogMiddleware.SPEND_AUTHORIZATIONS_LOGS,
      run: (traceId) =>
        this.spendAuthorizationsService.saveReportPayload(traceId),
    });
  }

  // @Cron('10 2 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runGlPostingsDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'GL Postings Logs',
      api: LogApi.GL_POSTINGS_LOGS_CRON,
      middleware: LogMiddleware.GL_POSTINGS_LOGS,
      run: (traceId) => this.glPostingsService.saveReportPayload(traceId),
    });
  }

  // @Cron('20 2 * * *', { timeZone: 'Asia/Kolkata' }) // Uncomment this line when you want to start the cron job.
  async runProjectDailyBackup(): Promise<void> {
    await this.runDailyBackup({
      label: 'Project Logs',
      api: LogApi.PROJECT_LOGS_CRON,
      middleware: LogMiddleware.PROJECT_LOGS,
      run: (traceId) => this.projectService.saveReportPayload(traceId),
    });
  }

  private async runDailyBackup(config: BackupCronConfig): Promise<void> {
    const traceId = randomUUID();
    const maxAttempts = 3;
    const retryDelayMs = 5000;
    let attempt = 1;
    let success = false;
    let lastError: any = null;
    const attemptErrors: BackupFailureAttempt[] = [];

    while (attempt <= maxAttempts && !success) {
      const startedAt = new Date().toISOString();
      lokiLogger.log({
        level: 'info',
        message: `${config.label} backup cron started at ${startedAt} (Attempt ${attempt}/${maxAttempts})`,
        status: 'success',
        api: config.api,
        middleware: config.middleware,
        traceId,
      });

      try {
        const result = await config.run(traceId);
        const finishedAt = new Date().toISOString();
        const humanMsg = `${config.label} backup cron finished: ${result.insertedCount} record(s) inserted`;
        lokiLogger.log({
          level: 'info',
          message: `${humanMsg} | startedAt=${startedAt} | finishedAt=${finishedAt} | insertedCount=${result.insertedCount} | idCount=${result.ids.length}`,
          status: 'success',
          api: config.api,
          middleware: config.middleware,
          traceId,
        });
        success = true;
      } catch (err) {
        lastError = err;
        const errMsg = err instanceof Error ? err.message : String(err);
        attemptErrors.push({
          attempt,
          startedAt,
          error: errMsg,
        });
        const finishedAt = new Date().toISOString();
        lokiLogger.log({
          level: 'error',
          message: `Attempt ${attempt}/${maxAttempts} failed: ${errMsg} | startedAt=${startedAt} | finishedAt=${finishedAt}`,
          status: 'failed',
          api: config.api,
          middleware: config.middleware,
          traceId,
        });

        if (attempt < maxAttempts) {
          attempt++;
          // Wait before retrying
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
        } else {
          break;
        }
      }
    }

    if (!success) {
      const errMsg =
        lastError instanceof Error ? lastError.message : String(lastError);
      lokiLogger.log({
        level: 'error',
        message: `All ${maxAttempts} retry attempts failed for ${config.label}. Final Error: ${errMsg}`,
        status: 'failed',
        api: config.api,
        middleware: config.middleware,
        traceId,
      });
      // TODO: Integrate mail notification here

      const subject = this.getMailSubject(config.label);

      await this.mailService.sendBackupFailureAlert(
        decodeEnv(process.env.BACKUP_FAILURE_ALERT_EMAILS).split(','),
        subject,
        {
          jobLabel: config.label,
          traceId,
          maxAttempts,
          attempts: attemptErrors,
        },
      );
    }
  }

  private getMailSubject(label: string): string {
    const reportedAt = this.mailService.formatIST();
    return `[Alert] ${label} Backup Failed — ${reportedAt} IST`;
  }
}
