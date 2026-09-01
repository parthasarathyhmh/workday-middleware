import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import {
  EncryptionPlugin,
  EncryptionPluginOptions,
} from '../plugins/encryption.plugin';
import { BackupEncryptionSchema } from 'src/enum/backup-encryption-schema.enum';
import { getBackupEncryptionExcludeFields } from 'src/utils/getBackupEncryptionExcludeFields.utils';

export const HR_MASTER_LOGS_COLLECTION = 'hr-master-logs';

/* =========================
   Main Schema
========================= */

@Schema({
  collection: HR_MASTER_LOGS_COLLECTION,
  timestamps: true,
  strict: false,
})
export class HrMasterLogs {
  @Prop({ type: MongooseSchema.Types.Mixed, required: true, unique: true })
  Employee_ID: any;

  @Prop({ type: MongooseSchema.Types.Mixed }) Business_Process_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Effective_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Completed_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Supervisory_Organization?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Location?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Position?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) BusinessTitle?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Job_Profile?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Job_Family?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Employee_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Management_Level?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Time_Type?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) FTE?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Hire_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Original_Hire_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) continuous_service_date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Length_of_Service?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Time_In_Position?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Time_in_Job_Profile?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Email_Work?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) WorkAddress?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Skills?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Contract_Start_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Contract_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Contract_reason?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Notice_period?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Contingent_Worker_Supplier?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company_Change_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Manager_History?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Management_Chain?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Matrix_Organizations?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Matrix_Manager?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Organization_Assignments?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Job_History?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Worker_History?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Base_Pay?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_CTC?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Frequency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Compensation_Package?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Compensation_Grade?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Compensation_Grade_Profile?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Base_Pay_Range?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Compensation_Plan_Assignment_Details?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Base_Pay?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Books_Periodicals?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Fuel_Reimbursement?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) HRA?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) LTA?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Mobile_Allowance?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Provident_Fund?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Special_Allowance?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Gratuity?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Total_Rewards?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Pay_Change_History?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Time_Off_Requests?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Default_Country?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Default_Currency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Payment_Election?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Pay_Group?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Pay_Frequency?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Costing_Allocation?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) All_Home_Addresses?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Home_Phones?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Email_Home?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Work_Addresses?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Work_Phones?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Work_Email?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Emergency_Contacts?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Gender?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) DateOfBirth?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Age?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Country_of_Birth?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Region_of_Birth?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) City_of_Birth?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Marital_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Citizenship_Status?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Primary_Nationality?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Additional_Nationalities?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Pronoun?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Legal_Name?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Preferred_Name?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) National_ID?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Passports?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Visas?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Other_IDs?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Additional_Data?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Worker_Documents?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Goals?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Organization_Goals?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Certifications?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Education?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Internal_Projects?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Language?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Work_Experience?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Feedback_Received?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Feedback_Given?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Feedback?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Primary_Home_Address_Home_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Additional_Home_Addresses_Home_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Primary_Home_Phone_Home_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Additional_Home_Phones_Home_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Additional_Home_Email_Addresses_Home_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Primary_Home_Email_Address_Home_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Primary_Work_Address_Work_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Additional_Work_Addresses_Work_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Primary_Work_Phone_Work_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Additional_Work_Phones_Work_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Primary_Work_Email_Address_Work_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Additional_Work_Email_Addresses_Work_Contact_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) TimeOffEntry_Timeoff_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Time_Off_Types_for_Time_Off_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Time_Off_Start_Date?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Time_Off_End_Date_Timeoff_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Last_Day_of_Work_Timeoff_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  First_Day_of_Leave_Timeoff_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Last_Day_of_Leave_Estimated_Timeoff_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Last_Day_of_Leave_Actual_Timeoff_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Leave_Type_Excluding_Family_Timeoff_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Gender_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Date_of_Birth_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Country_of_Birth_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Region_of_Birth_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  City_of_Birth_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Marital_Status_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Marital_Status_Date_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Citizenship_Status_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Primary_Nationality_Worker_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Additional_Nationalities_Worker_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Pronoun_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Disability_Personal_Information_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Other_IDs_Other_IDs_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Custom_ID_Type_Other_IDs_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  National_ID_Type_Government_IDs_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  National_IDs_Government_IDs_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Passport_Identifiers_Passports_Visas_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Visa_Identifiers_Passports_Visas_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Base_Pay_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Reason_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Effective_Date_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Basic_Pay_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Books_and_Periodicals_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Fuel_Allowance_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Gratuity_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) HRA_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) LTA_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Mobile_Allowance_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Special_Allowance_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Calculated_Plan_Assignment_Details_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) CTC_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Compensation_Package_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Compensation_Grade_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Compensation_Grade_Profile_Compensation_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Effective_Date_OTP_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Business_Process_Reason_OTP_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'One-Time_Payment_Plans_OTP_Event'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'One-Time_Payments_OTP_Event'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  'One-Time_Payment_Plan_OTP_Event'?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Actual_Payment_Amount_OTP_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Scheduled_Payment_Date_OTP_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Effective_Date_Assign_Org_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Supervisory_Organization_Assign_Org_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company_Assign_Org_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Cost_Center_Assign_Org_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Custom_Organization_Assign_Org_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Proposed_Pay_Group_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Current_Pay_Group_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Effective_date_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Position_Current_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Position_Proposed_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Location_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Employee_Contingent_Worker_Type_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Employee_Contract_Type_Proposed_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  BP_Reason_Employee_Contract_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Employee_Contract_Start_Date_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Employee_Contract_Status_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Date_Employee_Signed_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Date_Employer_Signed_Employee_Contract_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Organizations_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Original_Hire_Date_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Continuous_Service_Date_Current_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Date_Entered_Workforce_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Company_Change_Date_Current_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Original_Hire_Date_Proposed_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Continuous_Service_Date_Proposed_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Date_Entered_Workforce_Proposed_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Company_Change_Date_Proposed_Service_Dates_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  First_Name_Name_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Middle_Name_Name_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Last_Name_Name_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Preferred_First_Name_Name_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Preferred_Last_Name_Name_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Title_Name_Change_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) BP_Reason_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Current_Manager_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Location_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Position_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Job_Profile_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) BusinessTitle_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Scheduled_Hours_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Job_Classifications_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Job_Classifications_Additional_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Employee_Contingent_Worker_Type_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Pay_Rate_Type_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Time_Type_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Management_Level_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  End_Employment_Date_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  First_Day_of_Work_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Supervisory_Organization_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Company_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Cost_Center_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Custom_Organization_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Supervisory_Organization_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Position_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Change_Job_Type_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Time_Type_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Effective_Date_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Effective_Date_End_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Position_End_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  supervisoryOrganization_End_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Time_Type_End_Additional_Job_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Original_Hire_Date_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Worker_ID_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) BP_Reason_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Supervisory_Organization_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Position_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Employee_Contingent_Worker_Type_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Location_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Job_Profile_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) BusinessTitle_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Pay_Rate_Type_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Management_Level_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed }) Time_Type_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Default_Weekly_Hours_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Continuous_Service_Date_Hire_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Worker_ID_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Supervisory_Organization_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Contract_End_Date_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Effective_Date_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Business_Process_Reason_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Position_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Contingent_Worker_Type_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Job_Profile_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Time_Type_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Location_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Create_Purchase_Order_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Company_for_Purchase_Order_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Supplier_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Spend_Category_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Contract_Pay_Rate_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Currency_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Contract_Pay_Rate_Frequency_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Contract_Amount_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Contract_Assignment_Details_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Worktags_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Default_Weekly_Hours_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Scheduled_Hours_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Work_Shift_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Job_Title_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  BusinessTitle_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Job_Classifications_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Management_Level_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  First_Day_of_Work_Contingent_Worker_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Primary_Termination_Reason_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Secondary_Termination_Reasons_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Local_Termination_Reason_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Notice_Period_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Notification_Date_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Notice_Period_Start_Date_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Recommended_Termination_Date_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Termination_Date_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Last_Day_of_Work_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Pay_Through_Date_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Resignation_Date_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Regrettable_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Eligible_for_Rehire_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Close_Position_Termination_Event?: any;
  @Prop({ type: MongooseSchema.Types.Mixed })
  Available_for_Overlap_Termination_Event?: any;
}

export const HrMasterLogsSchema = SchemaFactory.createForClass(HrMasterLogs);

const encryptionOptions: EncryptionPluginOptions = {
  encryptAll: true,
  excludeFields: getBackupEncryptionExcludeFields(
    BackupEncryptionSchema.HrMaster,
  ),
};
HrMasterLogsSchema.plugin(EncryptionPlugin, encryptionOptions);

export type HrMasterLogsDocument = HydratedDocument<HrMasterLogs>;
export const HR_MASTER_LOGS_MODEL = HrMasterLogs.name;
