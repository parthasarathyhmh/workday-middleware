import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JobPostEntity } from 'src/entity/jobPost.entity';
import { JobPost } from 'src/interface/jobPost.interface';
import { FindOptionsSelect, Repository } from 'typeorm';

const JOB_POST_PUBLIC_SELECT: FindOptionsSelect<JobPostEntity> = {
  bu: true,
  designation: true,
  experience: true,
  job_url: true,
  jobcode: true,
  jobdescription: true,
  posted: true,
  timestamp: true,
  jobpostingID: true,
  'competency hub': true,
  delivery_hub: true,
  location: true,
};

@Injectable()
export class JobPostService {
  constructor(
    @InjectRepository(JobPostEntity)
    private readonly jobPostRepo: Repository<JobPostEntity>,
  ) {}

  async findByBu(bu: string) {
    return this.jobPostRepo.find({
      where: { bu },
      select: JOB_POST_PUBLIC_SELECT,
    });
  }

  async findByJobPostingID(jobpostingID: string) {
    return this.jobPostRepo.findOne({
      where: { jobpostingID },
      select: JOB_POST_PUBLIC_SELECT,
    });
  }

  async saveJobPost(
    jobPost: JobPost & {
      bu: string;
    },
  ) {
    return this.jobPostRepo.save(jobPost);
  }

  async findAll() {
    return this.jobPostRepo.find({
      select: JOB_POST_PUBLIC_SELECT,
    });
  }

  async getBuList() {
    return this.jobPostRepo.find({
      select: { bu: true },
    });
  }

  async deleteJobPost(jobpostingID: string) {
    return this.jobPostRepo.delete({ jobpostingID });
  }

  getBuForJobPost(input: Pick<JobPost, 'competency hub' | 'delivery_hub'>) {
    if (input['competency hub'] === 'CO-TYPE2') {
      return 'Cariad';
    }

    const digitalSolutionsHubs = ['DH-CO-BU-DS'];

    if (
      input['competency hub'] === 'CO-TYPE1' &&
      digitalSolutionsHubs.includes(input.delivery_hub)
    ) {
      return 'Digital Solutions';
    }

    const PES = [
      'DH-CO-BU-PESINC.INC',
      'DH-CO-BU-PESINC.PES',
      'DH-CO-BU-PESINC',
    ];

    if (
      input['competency hub'] === 'CO-TYPE1' &&
      PES.includes(input.delivery_hub)
    ) {
      return 'Product Engineering Services';
    }

    const DATA_AND_AI_HUBS = ['DH-CO-BU-ADAS'];
    if (
      input['competency hub'] === 'CO-TYPE1' &&
      DATA_AND_AI_HUBS.includes(input.delivery_hub)
    ) {
      return 'DATA & AI';
    }

    if (input['competency hub'] === 'CO-TYPE1') {
      return 'Corporate Functions';
    }
  }

  jobPostPayloadValidator(payload: object) {
    const requiredFields: (keyof JobPost)[] = [
      'competency hub',
      'delivery_hub',
      'designation',
      'job_url',
      'jobcode',
      'jobdescription',
      'jobpostingID',
      'posted',
      'timestamp',
    ];

    const remainingField: string[] = [];

    for (const field of requiredFields) {
      if (!payload[field]) {
        remainingField.push(field);
      }
    }

    return {
      isValid: remainingField.length === 0,
      missingFields: remainingField,
    };
  }
}
