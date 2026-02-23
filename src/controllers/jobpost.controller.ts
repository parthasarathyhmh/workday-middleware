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

type JobPostResult =
  | {
      success: false;
      message: string;
      jobPost?: JobPost;
      bu?: string;
      error?: string;
    }
  | { success: true; message: string; bu: string };

@UseGuards(JwtAuthGuard)
@Controller('jobpost')
export class JobPostController {
  constructor(private readonly jobPostService: JobPostService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async saveJobPost(@Body() body: JobPost[]) {
    if (!Array.isArray(body) || body.length === 0) {
      jobPostFileLogger.log({
        level: 'error',
        message: `Api SaveJobPost: Invalid request body. Expected a non-empty array of job posts.`,
      });
      throw new BadRequestException('Request body must be a non-empty array');
    }

    const results: JobPostResult[] = [];

    jobPostFileLogger.log({
      level: 'info',
      message: `Api SaveJobPost: Processing ${body.length} job post(s)`,
    });

    for (const jobPost of body) {
      const jobId = jobPost?.jobpostingID;

      if (!jobId) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Skipping job: jobpostingID is required. Payload=${JSON.stringify(jobPost)}`,
        });
        results.push({
          success: false,
          message: `Job post skipped: jobpostingID is required`,
          jobPost,
        });
        continue;
      }

      jobPostFileLogger.log({
        level: 'debug',
        message: `Api SaveJobPost: Processing job: ID=${jobId}, payload=${JSON.stringify(jobPost)}`,
      });

      // Check if posted is "Y" (Save) or "N" (Delete) before processing
      if (jobPost.posted !== 'Y' && jobPost.posted !== 'N') {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Skipping job ${jobId}: invalid posted value "${jobPost.posted}". Use "Y" for save and "N" for delete.`,
        });
        results.push({
          success: false,
          message: `Job post skipped: invalid posted value "${jobPost.posted}". Use "Y" for save and "N" for delete. jobpostingID=${jobId}`,
        });
        continue;
      }

      // Code delete job post start
      if (jobPost.posted === 'N') {
        jobPostFileLogger.log({
          level: 'debug',
          message: `Api SaveJobPost: Deleting job ${jobId}`,
        });
        try {
          const isExists = await this.jobPostService.findByJobPostingID(jobId);

          if (!isExists?.jobpostingID) {
            jobPostFileLogger.log({
              level: 'error',
              message: `Api SaveJobPost: Job ${jobId} does not exist in mysql`,
            });
            results.push({
              success: false,
              message: `Job post skipped: jobpostingID does not exist in mysql. jobpostingID=${jobId}`,
            });
            continue;
          }

          await this.jobPostService.deleteJobPost(jobId);
          jobPostFileLogger.log({
            level: 'debug',
            message: `Api SaveJobPost: Job ${jobId} deleted successfully`,
          });
          results.push({
            success: true,
            message: `Job post deleted successfully: jobpostingID=${jobId}`,
            bu: isExists?.bu || '',
          });
          continue;
        } catch (error) {
          jobPostFileLogger.log({
            level: 'error',
            message: `Api SaveJobPost: Failed to delete job ${jobId}: ${error.message}`,
          });
          results.push({
            success: false,
            message: `Job post skipped: failed to delete jobpostingID=${jobId}`,
          });
          continue;
        }
      }
      // Code delete job post end

      // Code save job post start
      const validatedPayload =
        this.jobPostService.jobPostPayloadValidator(jobPost);

      if (!validatedPayload.isValid) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Missing Field job ${jobId}: ${validatedPayload.missingFields.join(', ')} is required`,
        });
        results.push({
          success: false,
          message: `Missing Field job ${jobId}: ${validatedPayload.missingFields.join(', ')} is required`,
          jobPost,
        });
        continue;
      }

      if (!jobPost?.['competency hub']) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Skipping job ${jobId}: competency hub is required`,
        });
        results.push({
          success: false,
          message: 'competency hub is required',
          jobPost,
        });
        continue;
      }

      if (
        jobPost['competency hub'] !== 'CO-TYPE1' &&
        jobPost['competency hub'] !== 'CO-TYPE2'
      ) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Skipping job ${jobId}: competency hub value is invalid. Received "${jobPost['competency hub']}", expected "CO-TYPE1" or "CO-TYPE2"`,
        });
        results.push({
          success: false,
          message: `competency hub value is invalid. Received "${jobPost['competency hub']}", expected "CO-TYPE1" or "CO-TYPE2"`,
          jobPost,
        });
        continue;
      }

      if (!jobPost?.delivery_hub) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Skipping job ${jobId}: delivery hub is required`,
        });
        results.push({
          success: false,
          message: 'delivery hub is required',
          jobPost,
        });
        continue;
      }

      const bu = this.jobPostService.getBuForJobPost({
        'competency hub': jobPost['competency hub'],
        delivery_hub: jobPost.delivery_hub,
      });

      if (!bu) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Skipping job ${jobId}: bu (business unit) could not be determined`,
        });
        results.push({
          success: false,
          message: 'bu (business unit) could not be determined',
          jobPost,
        });
        continue;
      }

      const existingJob = await this.jobPostService.findByJobPostingID(
        jobPost.jobpostingID,
      );

      if (existingJob) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Job ${jobId}  already exists in mysql. Bu="${bu}"`,
        });
        results.push({
          success: false,
          message: `Job ${jobId} post already exists in mysql, skipping save`,
          jobPost,
        });
        continue;
      }

      try {
        jobPostFileLogger.log({
          level: 'debug',
          message: `Api SaveJobPost: Saving job ${jobId} bu ${bu} to mysql`,
        });
        await this.jobPostService.saveJobPost({
          ...jobPost,
          bu: bu,
        });
        jobPostFileLogger.log({
          level: 'debug',
          message: `Api SaveJobPost: Successfully saved job ${jobId} bu ${bu}`,
        });

        results.push({
          success: true,
          message: 'Job post saved successfully',
          bu: bu,
        });
      } catch (error) {
        jobPostFileLogger.log({
          level: 'error',
          message: `Api SaveJobPost: Error saving job ${jobId}  to mysql: ${error instanceof Error ? error.message : 'Unknown error'}. Stack: ${error instanceof Error ? error.stack : 'N/A'}`,
        });
        results.push({
          success: false,
          message: `Failed to save job ${jobId} post to mysql`,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    jobPostFileLogger.log({
      level: 'info',
      message: `Api SaveJobPost: Completed processing. Total jobs processed: ${results.length}`,
    });

    return {
      success: true,
      message: 'Job post(s) processed',
      results,
      timestamp: new Date().toISOString(),
    };
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllJobPosts() {
    try {
      jobPostFileLogger.log({
        level: 'debug',
        message: `Api GetAllJonPosts: Retrieving all job posts from mysql`,
      });
      const jobPost = await this.jobPostService.findAll();

      if (jobPost.length === 0) {
        jobPostFileLogger.log({
          level: 'info',
          message: `Api GetAllJonPosts: No job posts found in mysql`,
        });
        return {
          success: true,
          data: [],
          count: 0,
          timestamp: new Date().toISOString(),
        };
      }

      jobPostFileLogger.log({
        level: 'info',
        message: `Api GetAllJonPosts: Found ${jobPost.length} job posts in mysql, returning results - ${JSON.stringify(jobPost)}`,
      });

      return {
        success: true,
        data: jobPost,
        count: jobPost.length,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      jobPostFileLogger.log({
        level: 'error',
        message: `Api GetAllJonPosts: Error getting all job posts from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
      throw new BadRequestException('Failed to retrieve job posts');
    }
  }

  @Get(':bu')
  @HttpCode(HttpStatus.OK)
  async getJobPost(@Param('bu') bu: string) {
    jobPostFileLogger.log({
      level: 'debug',
      message: `Api GetJobPostByBu: Retrieving job post for bu "${bu ?? 'N/A'}" from mysql`,
    });
    if (!bu) {
      jobPostFileLogger.log({
        level: 'error',
        message: `Api GetJobPostByBu: bu parameter is required.`,
      });
      throw new BadRequestException('bu (business unit) parameter is required');
    }

    try {
      const jobPost = await this.jobPostService.findByBu(bu);

      if (jobPost.length === 0) {
        jobPostFileLogger.log({
          level: 'info',
          message: `Api GetJobPostByBu: No job post found for bu "${bu}" in mysql`,
        });
        throw new NotFoundException(`Job post with bu "${bu}" not found`);
      }

      jobPostFileLogger.log({
        level: 'info',
        message: `Api GetJobPostByBu: Found job post ${jobPost.length} for bu "${bu}" in mysql, returning result - ${JSON.stringify(jobPost)}`,
      });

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
        message: `Api GetJobPostByBu: Error getting job post from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
      throw new BadRequestException('Failed to retrieve job post from cache');
    }
  }

  @Get('bu/list')
  @HttpCode(HttpStatus.OK)
  async getBuList() {
    try {
      jobPostFileLogger.log({
        level: 'debug',
        message: `Api GetBuList: Retrieving bu list from mysql`,
      });
      const buList = await this.jobPostService.getBuList();

      if (buList.length === 0) {
        jobPostFileLogger.log({
          level: 'info',
          message: `Api GetBuList: No bu found in mysql`,
        });
        return {
          success: true,
          message: 'No bu found',
          data: [],
          timestamp: new Date().toISOString(),
        };
      }

      jobPostFileLogger.log({
        level: 'info',
        message: `Api GetBuList: Found ${buList.length} bu(s) in mysql, returning results - ${JSON.stringify(buList)}`,
      });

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
        message: `Api GetBuList: Error getting list from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
      });
      throw new BadRequestException('Failed to retrieve job post from cache');
    }
  }
}
