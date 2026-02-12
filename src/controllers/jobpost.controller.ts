import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  BadRequestException,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/guards/jwt.guard';
import { JobPost } from 'src/interface/jobPost.interface';
import { jobPostFileLogger } from 'src/logger/jobpost.logger';
import { JobPostService } from 'src/services/jobPost.service';
import { normalizeBu } from 'src/utils/normalizeBu.utils';

type JobPostResult =
  | {
      success: false;
      message: string;
      jobPost?: JobPost;
      bu?: string;
      error?: string;
    }
  | { success: true; message: string; bu: string };

@Controller('jobpost')
export class JobPostController {
  constructor(private readonly jobPostService: JobPostService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async saveJobPost(@Body() body: JobPost[]) {
    if (!Array.isArray(body) || body.length === 0) {
      throw new BadRequestException('Request body must be a non-empty array');
    }

    const results: JobPostResult[] = [];

    jobPostFileLogger.log({
      level: 'info',
      message: `Processing ${body.length} job post(s)`,
    });

    for (const jobPost of body) {
      const jobId = jobPost.jobpostingID || 'N/A';
      const bu = jobPost.bu || 'N/A';

      jobPostFileLogger.log({
        level: 'debug',
        message: `Processing job: ID=${jobId}, BU=${bu}, Posted=${jobPost.posted}`,
      });

      if (!jobPost.bu) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Skipping job ${jobId}: bu (business unit) is required`,
        });
        results.push({
          success: false,
          message: 'bu (business unit) is required',
          jobPost,
        });
        continue;
      }

      // Check if posted is "Y" before saving to Redis
      if (jobPost.posted !== 'Y') {
        jobPostFileLogger.log({
          level: 'error',
          message: `Skipping mysql save for job ${jobId} (BU: ${jobPost.bu}): posted="${jobPost.posted}"`,
        });
        results.push({
          success: true,
          message: `Job post skipped (posted="${jobPost.posted}", only "Y" is saved to Redis)`,
          bu: jobPost.bu,
        });
        continue;
      }

      const existingJob = await this.jobPostService.findByJobPostingID(
        normalizeBu(jobPost.jobpostingID),
      );

      if (existingJob) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Job ${jobId} (BU: ${jobPost.bu}) already exists in mysql`,
        });
        results.push({
          success: false,
          message: 'Job post already exists',
          jobPost,
        });
        continue;
      }

      try {

        jobPostFileLogger.log({
          level: 'debug',
          message: `Saving job ${jobId} (BU: ${jobPost.bu}) to mysql`,
        });
        await this.jobPostService.saveJobPost({
          ...jobPost,
          bu: normalizeBu(jobPost.bu),
          originalBu: jobPost.bu,
        });
        jobPostFileLogger.log({
          level: 'debug',
          message: `Successfully saved job ${jobId} (BU: ${jobPost.bu})`,
        });

        results.push({
          success: true,
          message: 'Job post saved successfully',
          bu: jobPost.bu,
        });
      } catch (error) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Error saving job ${jobId} (BU: ${jobPost.bu}) to mysql: ${error instanceof Error ? error.message : 'Unknown error'}. Stack: ${error instanceof Error ? error.stack : 'N/A'}`,
        });
        results.push({
          success: false,
          message: 'Failed to save job post',
          bu: jobPost.bu,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    jobPostFileLogger.log({
      level: 'info',
      message: `Completed processing. Total jobs processed: ${results.length}`,
    });

    return {
      success: true,
      message: 'Job post(s) processed',
      results,
      timestamp: new Date().toISOString(),
    };
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getAllJobPosts() {
    try {
      const jobPost = await this.jobPostService.findAll();

      if (jobPost.length === 0) {
        return {
          success: true,
          data: [],
          count: 0,
          timestamp: new Date().toISOString(),
        };
      }
      return {
        success: true,
        data: jobPost,
        count: jobPost.length,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      jobPostFileLogger.log({
        level: 'error',
        message: `Error getting all job posts from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
      throw new BadRequestException('Failed to retrieve job posts');
    }
  }

  @Get(':bu')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getJobPost(@Param('bu') bu: string) {
    if (!bu) {
      throw new BadRequestException('bu (business unit) parameter is required');
    }

    try {
      const jobPost = await this.jobPostService.findByBu(normalizeBu(bu));

      if (!jobPost) {
        throw new NotFoundException(`Job post with bu "${bu}" not found`);
      }

      return {
        success: true,
        data: jobPost,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      jobPostFileLogger.log({
        level: 'error',
        message: `Error getting job post from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
      throw new BadRequestException('Failed to retrieve job post from cache');
    }
  }

  @Get('bu/list')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async getBuList() {
    try {
      const buList = await this.jobPostService.getBuList();
      return {
        success: true,
        message: 'Bu List.',
        data: buList,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      jobPostFileLogger.log({
        level: 'error',
        message: `Error getting list from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
      throw new BadRequestException('Failed to retrieve job post from cache');
    }
  }
}
