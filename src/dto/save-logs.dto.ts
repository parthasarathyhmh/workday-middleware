import { IsISO8601, IsNotEmpty, IsString } from 'class-validator';

export class SaveLogsDto {
  @IsString()
  @IsNotEmpty()
  @IsISO8601()
  startDate: string;

  @IsString()
  @IsNotEmpty()
  @IsISO8601()
  endDate: string;
}
