import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const CUSTOMER_MASTER_LOGS_COLLECTION = 'customer-master-logs';

/* =========================
   Main Schema
========================= */

@Schema({
  collection: CUSTOMER_MASTER_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class CustomerMasterLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Customer_ID: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Approval_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Address?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Updated_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Primary_Email?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Customer_Category?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Customer_Name?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Reason?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Reason_Description?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Restricted_to_Companies?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Customer_Group?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Parent?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Children?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Customer_Security_Segment?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Related_Worktags?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) DUNS_Number?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Credit_Limit_Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Credit_Limit?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Credit_Verification_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Hierarchy_Credit_Limit?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  D_B__Commercial_Credit_Score?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  D_B__Commercial_Credit_Score_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  D_B__Commercial_Credit_Score_Note?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) D_B__Composite_Risk_Score?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  D_B__Composite_Risk_Score_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  D_B__Composite_Risk_Score_Note?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Customer_Satisfaction_Score?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Customer_Satisfaction_Score_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Customer_Satisfaction_Score_Note?: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Exempt_From_Dunning?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Terms?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Default_Payment_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Default_Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) 'Remit-From_Customer'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Accepted_Currencies?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Always_Separate_Payments?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Always_Separate_Refund_Payments?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Settlement_Bank_Account?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Customer_Credit_Card_Profile?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) Default_Tax_Code?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Tax_IDs?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Tax_Statuses?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Entity_Activity_Code?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Notes?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) Attachments?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  isVerificationCompletedForIndia?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) verifiedBy?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Addresses?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed })
  Customer_Contacts?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) 'Bill-To_Contacts'?: any[];
  @Prop({ type: MongooseSchema.Types.Mixed })
  'Ship-To_Business_Connections'?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) Preferred_Locale?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Preferred_Language?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Invoice_Delivery_Method?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Invoice_Delivery_Method_Types?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Dunning_Letter_Delivery_Types?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Dunning_Letter_Notification_Email_Recipients?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Customer_Statement_Delivery_Types?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Electronic_Invoicing_Start_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Electronic_Invoicing_Government_Issued_Customer_ID?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Electronic_Invoicing_Intermediary_Vendor_ID?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Electronic_Invoicing_Vendor_Issued_Customer_ID?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Alternate_Name_Usages_Used?: any;

  @Prop({ type: MongooseSchema.Types.Mixed })
  Contract_List?: any[];

  @Prop({ type: MongooseSchema.Types.Mixed }) Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Assignable_Role?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Organization_Roles_with_Role_Assignee?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Customer_Summary_Change?: any;
}

export const CustomerMasterLogsSchema =
  SchemaFactory.createForClass(CustomerMasterLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.CustomerMaster,
  ),
};
CustomerMasterLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type CustomerMasterLogsDocument = HydratedDocument<CustomerMasterLogs>;
export const CUSTOMER_MASTER_LOGS_MODEL = CustomerMasterLogs.name;
