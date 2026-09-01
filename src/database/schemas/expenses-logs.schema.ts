import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const EXPENSES_LOGS_COLLECTION = 'expenses-logs';

@Schema({
  collection: EXPENSES_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class ExpensesLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Expense_Report_Number: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Memo?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Expense_Report_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Created_On?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Approval_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Business_Purpose?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Reimbursement_Payment_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Expense_Item?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Amount?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Expense_Report_Line?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Expense_Report_Lines_and_Itemizations?: any;
}

export const ExpensesLogsSchema = SchemaFactory.createForClass(ExpensesLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.Expenses,
  ),
};
ExpensesLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type ExpensesLogsDocument = HydratedDocument<ExpensesLogs>;
export const EXPENSES_LOGS_MODEL = ExpensesLogs.name;
