import { Transform } from 'class-transformer';
import { IsISO8601, IsNotEmpty, IsString } from 'class-validator';
import { normalizeIsoDateQueryParam } from 'src/utils/parse-export-date-query.utils';

export class ExportLogsQueryDto {
  @Transform(({ value }) => normalizeIsoDateQueryParam(value))
  @IsString()
  @IsNotEmpty()
  @IsISO8601()
  startDate: string;

  @Transform(({ value }) => normalizeIsoDateQueryParam(value))
  @IsString()
  @IsNotEmpty()
  @IsISO8601()
  endDate: string;
}
