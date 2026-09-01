import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const SUPPLIER_INVOICE_LOGS_COLLECTION = 'supplier-invoice-logs';

/* =========================
   Main Schema
========================= */

@Schema({
  collection: SUPPLIER_INVOICE_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class SupplierInvoiceLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Invoice_Number: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Budget_Check_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Supplier?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Currency?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Invoice_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Invoice_Received_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Accounting_Date_Override?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Control_Total_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Invoice_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Amount_Due?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Terms?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Discount_Amount_Override?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Discount_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Discount_Date_Override?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Due_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Default_Payment_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Reference_Type?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Ship_To_Address?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Settlement_Run?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) On_Hold?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Hold_Reason?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Supplier_Document_Received?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Supplier_Invoice_Number?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) External_PO_Number?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Referenced_Invoices?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Statutory_Invoice_Type?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Supplier_Contract?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Contract_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Document_Link?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Prepaid?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Prepaid_Amortization_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Expected_Prepaid_Amortization_Date?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Memo?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Approver?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Down_Payment_Invoices_Applied?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Attachments?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Supplier_Invoice_Lines?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Assets?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) Processed_by_OCR?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) External_Source?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Assignee?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Work_Queue_Tags?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Work_Queue_Notes?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Errors_and_Warnings?: any;
}

export const SupplierInvoiceLogsSchema =
  SchemaFactory.createForClass(SupplierInvoiceLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.SupplierInvoice,
  ),
};
SupplierInvoiceLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type SupplierInvoiceLogsDocument = HydratedDocument<SupplierInvoiceLogs>;
export const SUPPLIER_INVOICE_LOGS_MODEL = SupplierInvoiceLogs.name;
