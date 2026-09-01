import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const CUSTOMER_INVOICE_LOGS_COLLECTION = 'customer-invoice-logs';

/* =========================
   Main Schema
========================= */

@Schema({
  collection: CUSTOMER_INVOICE_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class CustomerInvoiceLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Invoice_Number: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Invoice_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Customer?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Invoice_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Consolidated_Invoice?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Invoice_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Is_On_Hold?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Terms?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Reference_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Due_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Discount_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Customer_PO_Number?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Memo?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Control_Total_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Invoice_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Withhold_Tax_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Amount_Due?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Bill_To_Customer?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Sold_To_Customer?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Bill_To_Address?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Bill_To_Contacts?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Ship_To_Customer?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Ship_To_Address?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Printed_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Dispute_Reason?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) In_Dispute?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Dispute_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Followup_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Dispute_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) In_Collection?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Collection_Code?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Customer_Invoice_Line?: any[];
}

export const CustomerInvoiceLogsSchema =
  SchemaFactory.createForClass(CustomerInvoiceLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.CustomerInvoice,
  ),
};
CustomerInvoiceLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type CustomerInvoiceLogsDocument = HydratedDocument<CustomerInvoiceLogs>;
export const CUSTOMER_INVOICE_LOGS_MODEL = CustomerInvoiceLogs.name;
