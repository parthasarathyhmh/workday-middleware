import { Module } from '@nestjs/common';
import { PurchaseOrderLogsMongoModule } from './database/workday-backup-mongo.module';
import { PurchaseOrderLogsScheduler } from './schedulers/workday-backup.scheduler';
import { PurchaseOrderLogsController } from './controllers/purchase-order-logs.controller';
import { SupplierInvoiceLogsController } from './controllers/supplier-invoice-logs.controller';
import { CustomerMasterLogsController } from './controllers/customer-master-logs.controller';
import { SupplierMasterLogsController } from './controllers/supplier-master-logs.controller';
import { SupplierPaymentDetailsLogsController } from './controllers/supplier-payment-details-logs.controller';
import { CustomerInvoiceLogsController } from './controllers/customer-invoice-logs.controller';
import { HrMasterLogsController } from './controllers/hr-master-logs.controller';
import { AssetMasterLogsController } from './controllers/asset-master-logs.controller';
import { ExpensesLogsController } from './controllers/expenses-logs.controller';
import { SpendAuthorizationsLogsController } from './controllers/spend-authorizations-logs.controller';
import { GlPostingsLogsController } from './controllers/gl-postings-logs.controller';
import { ProjectLogsController } from './controllers/project-logs.controller';
import { WorkdayBackupService } from './services/workday-backup.service';
import { PurchaseOrderService } from './services/purchase-order.service';
import { SupplierInvoiceService } from './services/supplier-invoice.service';
import { CustomerMasterService } from './services/customer-master.service';
import { SupplierMasterService } from './services/supplier-master.service';
import { SupplierPaymentDetailsService } from './services/supplier-payment-details.service';
import { CustomerInvoiceService } from './services/customer-invoice.service';
import { HrMasterService } from './services/hr-master.service';
import { AssetMasterService } from './services/asset-master.service';
import { ExpensesService } from './services/expenses.service';
import { SpendAuthorizationsService } from './services/spend-authorizations.service';
import { GlPostingsService } from './services/gl-postings.service';
import { ProjectService } from './services/project.service';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [PurchaseOrderLogsMongoModule, MailModule],
  controllers: [
    PurchaseOrderLogsController,
    SupplierInvoiceLogsController,
    CustomerMasterLogsController,
    SupplierMasterLogsController,
    SupplierPaymentDetailsLogsController,
    CustomerInvoiceLogsController,
    HrMasterLogsController,
    AssetMasterLogsController,
    ExpensesLogsController,
    SpendAuthorizationsLogsController,
    GlPostingsLogsController,
    ProjectLogsController,
  ],
  providers: [
    WorkdayBackupService,
    PurchaseOrderService,
    SupplierInvoiceService,
    CustomerMasterService,
    SupplierMasterService,
    SupplierPaymentDetailsService,
    CustomerInvoiceService,
    HrMasterService,
    AssetMasterService,
    ExpensesService,
    SpendAuthorizationsService,
    GlPostingsService,
    ProjectService,
    PurchaseOrderLogsScheduler,
  ],
})
export class WorkDayBackupLogsModule {}
