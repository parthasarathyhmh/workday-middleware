import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Res,
  StreamableFile,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { randomUUID } from 'crypto';
import { CustomerMasterLogsDocument } from '../database/schemas/customer-master-logs.schema';
import { ExportLogsQueryDto } from 'src/dto/export-logs-query.dto';
import { SaveLogsDto } from 'src/dto/save-logs.dto';
import { LogApi } from 'src/enum/log.enum';
import { JwtAuthGuard } from 'src/guards/jwt.guard';
import { CustomerMasterService } from 'src/services/customer-master.service';
import { validateExportDateRange } from 'src/utils/parse-export-date-query.utils';
import { parsePaginationQuery } from 'src/utils/parse-pagination-query.utils';

@UseGuards(JwtAuthGuard)
@Controller('customer-master-logs')
export class CustomerMasterLogsController {
  constructor(private readonly customerMasterService: CustomerMasterService) {}

  @Get('export')
  async exportBackups(
    @Res({ passthrough: true }) res: Response,
    @Query() query: ExportLogsQueryDto,
  ): Promise<StreamableFile> {
    validateExportDateRange(query.startDate, query.endDate);
    const { buffer, filename } = await this.customerMasterService.exportToZip(
      query.startDate,
      query.endDate,
    );

    res.set({
      'Content-Type': 'application/zip',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });

    return new StreamableFile(buffer);
  }

  @Get()
  async getAllBackups(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ): Promise<{ data: CustomerMasterLogsDocument[]; total: number }> {
    const {
      page: p,
      limit: l,
      startDate: start,
      endDate: end,
    } = parsePaginationQuery(page, limit, startDate, endDate);
    return this.customerMasterService.findAll(p, l, start, end);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  async saveLogs(
    @Body() body: SaveLogsDto,
  ): Promise<{ insertedCount: number; ids: string[] }> {
    const traceId = randomUUID();
    return this.customerMasterService.saveReportPayload(traceId, {
      startDate: body.startDate,
      endDate: body.endDate,
      api: LogApi.SAVE_CUSTOMER_MASTER_LOGS,
    });
  }
}
