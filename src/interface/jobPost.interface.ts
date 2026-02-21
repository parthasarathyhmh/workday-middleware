export interface JobPost {
  jobpostingID: string;
  jobcode: string;
  designation: string;
  jobdescription: string;
  experience?: string;
  job_url: string;
  posted: string;
  timestamp: string;
  'competency hub': string;
  delivery_hub: string;
  location?: string;
}
