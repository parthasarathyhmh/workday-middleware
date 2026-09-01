import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const ASSET_MASTER_LOGS_COLLECTION = 'asset-master-logs';

@Schema({
  collection: ASSET_MASTER_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class AssetMasterLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Asset_ID: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Books?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Depreciation_Schedule?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Current_Cost?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Accounting_Treatment_For_Primary_Book?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Spend_Category?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Contract_Number?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Lease_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Item?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Name?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Description?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Identifier?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Serial_Number?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Supplier_invoice_Number?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Date_Acquired?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Date_Placed_in_Service?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Last_issued_or_Transferred_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Date_Disposed?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Acquisition_Method?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Acquisition_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Disposal_Method?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Accounting_Information_not_Assigned?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Net_Book_Value__Posted_Accounted_?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Primary_Book_Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Requesting_Worker?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Issued_To?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Location?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Class?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Coordinating_Cost_Center?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Coordinator?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Worktags?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Asset_Shares?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Quantity?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Quantity_Available?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Accumulated_Depreciation?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Depreciation_Start_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Useful_Life__Periods_?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Depreciation_Profile?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Depreciation_Method?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Depreciation_Convention?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Depreciation_Percent?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Depreciation_Threshold?: any;
}

export const AssetMasterLogsSchema =
  SchemaFactory.createForClass(AssetMasterLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.AssetMaster,
  ),
};
AssetMasterLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type AssetMasterLogsDocument = HydratedDocument<AssetMasterLogs>;
export const ASSET_MASTER_LOGS_MODEL = AssetMasterLogs.name;
