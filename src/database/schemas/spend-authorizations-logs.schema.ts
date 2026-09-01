import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const SPEND_AUTHORIZATIONS_LOGS_COLLECTION =
  'spend-authorizations-logs';

@Schema({
  collection: SPEND_AUTHORIZATIONS_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class SpendAuthorizationsLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Spend_Authorization_Number: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Start_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) End_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Description?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Business_Purpose?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Spend_Authorization_Line?: any;
}

export const SpendAuthorizationsLogsSchema = SchemaFactory.createForClass(
  SpendAuthorizationsLogs,
);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.SpendAuthorizations,
  ),
};
SpendAuthorizationsLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type SpendAuthorizationsLogsDocument =
  HydratedDocument<SpendAuthorizationsLogs>;
export const SPEND_AUTHORIZATIONS_LOGS_MODEL = SpendAuthorizationsLogs.name;
