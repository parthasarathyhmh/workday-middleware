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
import { lokiLogger } from 'src/logger/loki.logger';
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
      lokiLogger.log({
        level: 'error',
        message:
          'Invalid request body. Expected a non-empty array of job posts.',
        api: 'SaveJobPost',
      });
      throw new BadRequestException('Request body must be a non-empty array');
    }

    const results: JobPostResult[] = [];

    lokiLogger.log({
      level: 'info',
      message: `Processing ${body.length} job post(s)`,
      api: 'SaveJobPost',
    });

    for (const jobPost of body) {
      const jobId = jobPost?.jobpostingID;

      if (!jobId) {
        lokiLogger.log({
          level: 'error',
          message: `Skipping job: jobpostingID is required. Payload=${JSON.stringify(jobPost)}`,
          api: 'SaveJobPost',
        });
        results.push({
          success: false,
          message: `Job post skipped: jobpostingID is required`,
          jobPost,
        });
        continue;
      }

      lokiLogger.log({
        level: 'debug',
        message: `Processing job: ID=${jobId}, payload=${JSON.stringify(jobPost)}`,
        api: 'SaveJobPost',
      });

      // Check if posted is "Y" (Save) or "N" (Delete) before processing
      if (jobPost.posted !== 'Y' && jobPost.posted !== 'N') {
        lokiLogger.log({
          level: 'error',
          message: `Skipping job ${jobId}: invalid posted value "${jobPost.posted}". Use "Y" for save and "N" for delete.`,
          api: 'SaveJobPost',
        });
        results.push({
          success: false,
          message: `Job post skipped: invalid posted value "${jobPost.posted}". Use "Y" for save and "N" for delete. jobpostingID=${jobId}`,
        });
        continue;
      }

      // Code delete job post start
      if (jobPost.posted === 'N') {
        lokiLogger.log({
          level: 'debug',
          message: `Deleting job ${jobId}`,
          api: 'SaveJobPost',
        });
        try {
          const isExists = await this.jobPostService.findByJobPostingID(jobId);

          if (!isExists?.jobpostingID) {
            lokiLogger.log({
              level: 'error',
              message: `Job ${jobId} does not exist in mysql`,
              api: 'SaveJobPost',
            });
            results.push({
              success: false,
              message: `Job post skipped: jobpostingID does not exist in mysql. jobpostingID=${jobId}`,
            });
            continue;
          }

          await this.jobPostService.deleteJobPost(jobId);
          lokiLogger.log({
            level: 'debug',
            message: `Job ${jobId} deleted successfully`,
            api: 'SaveJobPost',
          });
          results.push({
            success: true,
            message: `Job post deleted successfully: jobpostingID=${jobId}`,
            bu: isExists?.bu || '',
          });
          continue;
        } catch (error) {
          lokiLogger.log({
            level: 'error',
            message: `Failed to delete job ${jobId}: ${error.message}`,
            api: 'SaveJobPost',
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
        lokiLogger.log({
          level: 'error',
          message: `Missing Field job ${jobId}: ${validatedPayload.missingFields.join(', ')} is required`,
          api: 'SaveJobPost',
        });
        results.push({
          success: false,
          message: `Missing Field job ${jobId}: ${validatedPayload.missingFields.join(', ')} is required`,
          jobPost,
        });
        continue;
      }

      if (!jobPost?.['competency hub']) {
        lokiLogger.log({
          level: 'error',
          message: `Skipping job ${jobId}: competency hub is required`,
          api: 'SaveJobPost',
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
        lokiLogger.log({
          level: 'error',
          message: `Skipping job ${jobId}: competency hub value is invalid. Received "${jobPost['competency hub']}", expected "CO-TYPE1" or "CO-TYPE2"`,
          api: 'SaveJobPost',
        });
        results.push({
          success: false,
          message: `competency hub value is invalid. Received "${jobPost['competency hub']}", expected "CO-TYPE1" or "CO-TYPE2"`,
          jobPost,
        });
        continue;
      }

      if (!jobPost?.delivery_hub) {
        lokiLogger.log({
          level: 'error',
          message: `Skipping job ${jobId}: delivery hub is required`,
          api: 'SaveJobPost',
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
        lokiLogger.log({
          level: 'error',
          message: `Skipping job ${jobId}: bu (business unit) could not be determined`,
          api: 'SaveJobPost',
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
        lokiLogger.log({
          level: 'error',
          message: `Job ${jobId}  already exists in mysql. Bu="${bu}"`,
          api: 'SaveJobPost',
        });
        results.push({
          success: false,
          message: `Job ${jobId} post already exists in mysql, skipping save`,
          jobPost,
        });
        continue;
      }

      try {
        lokiLogger.log({
          level: 'debug',
          message: `Saving job ${jobId} bu ${bu} to mysql`,
          api: 'SaveJobPost',
        });
        await this.jobPostService.saveJobPost({
          ...jobPost,
          bu: bu,
        });
        lokiLogger.log({
          level: 'debug',
          message: `Successfully saved job ${jobId} bu ${bu}`,
          api: 'SaveJobPost',
        });

        results.push({
          success: true,
          message: 'Job post saved successfully',
          bu: bu,
        });
      } catch (error) {
        lokiLogger.log({
          level: 'error',
          message: `Error saving job ${jobId}  to mysql: ${error instanceof Error ? error.message : 'Unknown error'}. Stack: ${error instanceof Error ? error.stack : 'N/A'}`,
          api: 'SaveJobPost',
        });
        results.push({
          success: false,
          message: `Failed to save job ${jobId} post to mysql`,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    lokiLogger.log({
      level: 'info',
      message: `Completed processing. Total jobs processed: ${results.length}`,
      api: 'SaveJobPost',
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
      lokiLogger.log({
        level: 'debug',
        message: 'Retrieving all job posts from mysql',
        api: 'GetAllJobPosts',
      });
      const jobPost = await this.jobPostService.findAll();

      if (jobPost.length === 0) {
        lokiLogger.log({
          level: 'info',
          message: 'No job posts found in mysql',
          api: 'GetAllJobPosts',
        });
        return {
          success: true,
          data: [],
          count: 0,
          timestamp: new Date().toISOString(),
        };
      }

      lokiLogger.log({
        level: 'info',
        message: `Found ${jobPost.length} job posts in mysql, returning results - ${JSON.stringify(jobPost)}`,
        api: 'GetAllJobPosts',
      });

      return {
        success: true,
        data: jobPost,
        count: jobPost.length,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      lokiLogger.log({
        level: 'error',
        message: `Error getting all job posts from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
        api: 'GetAllJobPosts',
      });
      throw new BadRequestException('Failed to retrieve job posts');
    }
  }

  @Get(':bu')
  @HttpCode(HttpStatus.OK)
  async getJobPost(@Param('bu') bu: string) {
    lokiLogger.log({
      level: 'debug',
      message: `Retrieving job post for bu "${bu ?? 'N/A'}" from mysql`,
      api: 'GetJobPostByBu',
    });
    if (!bu) {
      lokiLogger.log({
        level: 'error',
        message: 'bu parameter is required.',
        api: 'GetJobPostByBu',
      });
      throw new BadRequestException('bu (business unit) parameter is required');
    }

    try {
      const jobPost = await this.jobPostService.findByBu(bu);

      if (jobPost.length === 0) {
        lokiLogger.log({
          level: 'info',
          message: `No job post found for bu "${bu}" in mysql`,
          api: 'GetJobPostByBu',
        });
        throw new NotFoundException(`Job post with bu "${bu}" not found`);
      }

      lokiLogger.log({
        level: 'info',
        message: `Found job post ${jobPost.length} for bu "${bu}" in mysql, returning result - ${JSON.stringify(jobPost)}`,
        api: 'GetJobPostByBu',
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
      lokiLogger.log({
        level: 'error',
        message: `Error getting job post from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
        api: 'GetJobPostByBu',
      });
      throw new BadRequestException('Failed to retrieve job post from cache');
    }
  }

  @Get('bu/list')
  @HttpCode(HttpStatus.OK)
  async getBuList() {
    try {
      lokiLogger.log({
        level: 'debug',
        message: 'Retrieving bu list from mysql',
        api: 'GetBuList',
      });
      const buList = await this.jobPostService.getBuList();

      if (buList.length === 0) {
        lokiLogger.log({
          level: 'info',
          message: 'No bu found in mysql',
          api: 'GetBuList',
        });
        return {
          success: true,
          message: 'No bu found',
          data: [],
          timestamp: new Date().toISOString(),
        };
      }

      lokiLogger.log({
        level: 'info',
        message: `Found ${buList.length} bu(s) in mysql, returning results - ${JSON.stringify(buList)}`,
        api: 'GetBuList',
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
      lokiLogger.log({
        level: 'error',
        message: `Error getting list from mysql: ${error instanceof Error ? error.message : 'Unknown error'}`,
        api: 'GetBuList',
      });
      throw new BadRequestException('Failed to retrieve job post from cache');
    }
  }

  @Get('log/test')
  @HttpCode(HttpStatus.OK)
  test() {
    lokiLogger.info('Test API called 2');

    return 'OK';
  }
}
