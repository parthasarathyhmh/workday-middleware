import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const SUPPLIER_MASTER_LOGS_COLLECTION = 'supplier-master-logs';

/* =========================
   Main Schema
========================= */

@Schema({
  collection: SUPPLIER_MASTER_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class SupplierMasterLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Supplier_ID: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Supplier?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Approval Status'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Phone Number'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Restricted to Companies'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Supplier Category'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Supplier Group'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Reason?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Reason Description'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Insurance Date'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Customer Account Number'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'DUNS Number'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Unique Entity Identifier'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Supplier Children'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Parent Supplier'?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  'Address for Supplier'?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) 'Default Payment Terms'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Exclude from Supplier Invoice Discount'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Accepted Payment Type'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Default Reference Type'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Credit Card'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Always Separate Payment'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Do Not Pay During Bank Account Updates'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Default Currency'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Remittance Integration System'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Default Originating Country Payment Purpose'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Default Receiving Country Payment Purpose'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Default Procurement Item'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Default Spend Category'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Restricted Companies for Supplier Contacts'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Invoice Any Supplier'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Purchase Order'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'All Order From Supplier Connections'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Purchase Order Issue Option'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Default PO Issue Email'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Multi Supplier Link for PO Issue'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Disable Change Order'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Change Order Issue Option'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Shipping Terms'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Shipping Method'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Enable POA Item Substitution for Supplier'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Supplier Minimum Order Amount'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Minimum Order Lead Category'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Lead Time'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Enable ASN'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'ASN Due In Days'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Do Not Reimburse Contingent Worker Expense Reports'?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  'Settlement Bank Account'?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  'Supplier Contract'?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  'Tax IDs'?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  'Supplier Tax Statuses'?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  'Order From Supplier Connection'?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  'Remit To Supplier'?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
}

export const SupplierMasterLogsSchema =
  SchemaFactory.createForClass(SupplierMasterLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.SupplierMaster,
  ),
};
SupplierMasterLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type SupplierMasterLogsDocument = HydratedDocument<SupplierMasterLogs>;
export const SUPPLIER_MASTER_LOGS_MODEL = SupplierMasterLogs.name;
