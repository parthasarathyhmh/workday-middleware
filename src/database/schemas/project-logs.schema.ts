import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const PROJECT_LOGS_COLLECTION = 'project-logs';

@Schema({
  collection: PROJECT_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class ProjectLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Project_ID: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Project_Name?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Project_Description?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Project_Owner?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Project_Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Project_Groups?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Primary_Project_Hierarchy?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Include_Project_ID_in_Name?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Customer?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Objective?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Billable?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Complete?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Overall___Complete?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Inactive?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Start_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) End_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Worktags_group?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  roles_group?: any[];
}

export const ProjectLogsSchema = SchemaFactory.createForClass(ProjectLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.Project,
  ),
};
ProjectLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type ProjectLogsDocument = HydratedDocument<ProjectLogs>;
export const PROJECT_LOGS_MODEL = ProjectLogs.name;
