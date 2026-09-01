import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  PURCHASE_ORDER_LOGS_MODEL,
  PurchaseOrderLogsSchema,
} from './schemas/purchase-order-logs.schema';
import {
  SUPPLIER_INVOICE_LOGS_MODEL,
  SupplierInvoiceLogsSchema,
} from './schemas/supplier-invoice-logs.schema';
import {
  CUSTOMER_MASTER_LOGS_MODEL,
  CustomerMasterLogsSchema,
} from './schemas/customer-master-logs.schema';
import {
  SUPPLIER_MASTER_LOGS_MODEL,
  SupplierMasterLogsSchema,
} from './schemas/supplier-master-logs.schema';
import {
  SUPPLIER_PAYMENT_DETAILS_LOGS_MODEL,
  SupplierPaymentDetailsLogsSchema,
} from './schemas/supplier-payment-details-logs.schema';
import {
  CUSTOMER_INVOICE_LOGS_MODEL,
  CustomerInvoiceLogsSchema,
} from './schemas/customer-invoice-logs.schema';
import {
  HR_MASTER_LOGS_MODEL,
  HrMasterLogsSchema,
} from './schemas/hr-master-logs.schema';
import {
  ASSET_MASTER_LOGS_MODEL,
  AssetMasterLogsSchema,
} from './schemas/asset-master-logs.schema';
import {
  EXPENSES_LOGS_MODEL,
  ExpensesLogsSchema,
} from './schemas/expenses-logs.schema';
import {
  SPEND_AUTHORIZATIONS_LOGS_MODEL,
  SpendAuthorizationsLogsSchema,
} from './schemas/spend-authorizations-logs.schema';
import {
  GL_POSTINGS_LOGS_MODEL,
  GlPostingsLogsSchema,
} from './schemas/gl-postings-logs.schema';
import {
  PROJECT_LOGS_MODEL,
  ProjectLogsSchema,
} from './schemas/project-logs.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PURCHASE_ORDER_LOGS_MODEL, schema: PurchaseOrderLogsSchema },
      {
        name: SUPPLIER_INVOICE_LOGS_MODEL,
        schema: SupplierInvoiceLogsSchema,
      },
      { name: CUSTOMER_MASTER_LOGS_MODEL, schema: CustomerMasterLogsSchema },
      { name: SUPPLIER_MASTER_LOGS_MODEL, schema: SupplierMasterLogsSchema },
      {
        name: SUPPLIER_PAYMENT_DETAILS_LOGS_MODEL,
        schema: SupplierPaymentDetailsLogsSchema,
      },
      {
        name: CUSTOMER_INVOICE_LOGS_MODEL,
        schema: CustomerInvoiceLogsSchema,
      },
      { name: HR_MASTER_LOGS_MODEL, schema: HrMasterLogsSchema },
      { name: ASSET_MASTER_LOGS_MODEL, schema: AssetMasterLogsSchema },
      { name: EXPENSES_LOGS_MODEL, schema: ExpensesLogsSchema },
      {
        name: SPEND_AUTHORIZATIONS_LOGS_MODEL,
        schema: SpendAuthorizationsLogsSchema,
      },
      { name: GL_POSTINGS_LOGS_MODEL, schema: GlPostingsLogsSchema },
      { name: PROJECT_LOGS_MODEL, schema: ProjectLogsSchema },
    ]),
  ],
  exports: [MongooseModule],
})
export class PurchaseOrderLogsMongoModule {}
