import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const SUPPLIER_PAYMENT_DETAILS_LOGS_COLLECTION =
  'supplier-payment-details-logs';

/* =========================
   Main Schema
========================= */

@Schema({
  collection: SUPPLIER_PAYMENT_DETAILS_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class SupplierPaymentDetailsLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Supplier_Payment: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Reconciliation_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payee?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Memo?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Transaction_Reference?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Bank_Account?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Part_of_Settlement_Run?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Part_of_Group?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Remittance_Run?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Invoices_Paid?: any[];
}

export const SupplierPaymentDetailsLogsSchema = SchemaFactory.createForClass(
  SupplierPaymentDetailsLogs,
);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.SupplierPaymentDetails,
  ),
};
SupplierPaymentDetailsLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type SupplierPaymentDetailsLogsDocument =
  HydratedDocument<SupplierPaymentDetailsLogs>;
export const SUPPLIER_PAYMENT_DETAILS_LOGS_MODEL =
  SupplierPaymentDetailsLogs.name;
