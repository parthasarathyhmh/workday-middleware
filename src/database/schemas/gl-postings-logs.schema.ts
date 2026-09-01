import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const GL_POSTINGS_LOGS_COLLECTION = 'gl-postings-logs';

@Schema({
  collection: GL_POSTINGS_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class GlPostingsLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  workdayID: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Match_ID: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Journal?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Journal_Number?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Intercompany_Initiating_Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Journal_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Accounting_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Journal_Source?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Ledger?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Ledger_Account?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Alternate_Ledger_Account?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Ledger_Debit_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Ledger_Credit_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Line_Memo?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) External_Reference_ID?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Worktags?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Intercompany_Match_ID?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Operational_Transaction?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Period?: any;
}

export const GlPostingsLogsSchema =
  SchemaFactory.createForClass(GlPostingsLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.GlPostings,
  ),
};
GlPostingsLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type GlPostingsLogsDocument = HydratedDocument<GlPostingsLogs>;
export const GL_POSTINGS_LOGS_MODEL = GlPostingsLogs.name;
