import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const PURCHASE_ORDER_LOGS_COLLECTION = 'purchase-order-logs';

/* =========================
   Main Schema
========================= */

@Schema({
  collection: PURCHASE_ORDER_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class PurchaseOrderLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Purchase_Order: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Version?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Purchase_Order_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Supplier?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Currency?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Document_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Line_Total_Amount?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Terms?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Due_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Override_Payment_Type?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Credit_Card?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Supplier_Contract?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Issue_Option?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Buyer?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Bill_To_Contact?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Bill_To_Contact_Detail?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Bill_To_Address?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Ship_To_Contact?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Ship_To_Contact_Detail?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Ship_To_Address?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Memo?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Internal_Memo?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Goods_Lines?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Versions_History?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Printing_Runs?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Balances?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Contingent_Worker_Lines?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Receipts?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Receipt_Lines?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
}

export const PurchaseOrderLogsSchema =
  SchemaFactory.createForClass(PurchaseOrderLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.PurchaseOrder,
  ),
};
PurchaseOrderLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type PurchaseOrderLogsDocument = HydratedDocument<PurchaseOrderLogs>;
export const PURCHASE_ORDER_LOGS_MODEL = PurchaseOrderLogs.name;
