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
  jobpostingID:true,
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

  async findByJobPostingID(jobpostingID:string){
    return this.jobPostRepo.findOne({
      where:{jobpostingID},
      select:JOB_POST_PUBLIC_SELECT,
    })
  }

  async saveJobPost(jobPost: JobPost) {
    return this.jobPostRepo.save(jobPost);
  }

  async findAll() {
    return this.jobPostRepo.find({
      select: JOB_POST_PUBLIC_SELECT,
    });
  }

  async getBuList() {
    return this.jobPostRepo.find({
      select: { bu: true, originalBu: true },
    });
  }
}
