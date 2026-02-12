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

    console.log(`[JobPost] Processing ${body.length} job post(s)`);

    for (const jobPost of body) {
      const jobId = jobPost.jobpostingID || 'N/A';
      const bu = jobPost.bu || 'N/A';

      console.log(
        `[JobPost] Processing job: ID=${jobId}, BU=${bu}, Posted=${jobPost.posted}`,
      );

      if (!jobPost.bu) {
        console.log(
          `[JobPost] Skipping job ${jobId}: bu (business unit) is required`,
        );
        results.push({
          success: false,
          message: 'bu (business unit) is required',
          jobPost,
        });
        continue;
      }

      // Check if posted is "Y" before saving to Redis
      if (jobPost.posted !== 'Y') {
        console.log(
          `[JobPost] Skipping Redis save for job ${jobId} (BU: ${jobPost.bu}): posted="${jobPost.posted}" (only "Y" is saved to Redis)`,
        );
        results.push({
          success: true,
          message: `Job post skipped (posted="${jobPost.posted}", only "Y" is saved to Redis)`,
          bu: jobPost.bu,
        });
        continue;
      }

      try {
        // Use bu as the unique key
        console.log(`[JobPost] Saving job ${jobId} (BU: ${jobPost.bu})`);
        await this.jobPostService.saveJobPost({
          ...jobPost,
          bu: normalizeBu(jobPost.bu),
          originalBu: jobPost.bu,
        });
        console.log(
          `[JobPost] Successfully saved job ${jobId} (BU: ${jobPost.bu}) to Redis`,
        );

        results.push({
          success: true,
          message: 'Job post saved successfully',
          bu: jobPost.bu,
        });
      } catch (error) {
        console.error(
          `[JobPost] Error saving job ${jobId} (BU: ${jobPost.bu}) to Redis:`,
          error,
        );
        results.push({
          success: false,
          message: 'Failed to save job post',
          bu: jobPost.bu,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    console.log(
      `[JobPost] Completed processing. Results: ${results.length} processed`,
    );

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
      console.error('Error getting all job posts from Redis:', error);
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
      console.error('Error getting job post from Redis:', error);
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
      console.error('Error getting job post from Redis:', error);
      throw new BadRequestException('Failed to retrieve job post from cache');
    }
  }
}
