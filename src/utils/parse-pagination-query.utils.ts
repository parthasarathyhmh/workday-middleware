import { BadRequestException } from '@nestjs/common';
import { normalizeIsoDateQueryParam } from 'src/utils/parse-export-date-query.utils';

export function parsePaginationQuery(
  page?: string,
  limit?: string,
  startDate?: string,
  endDate?: string,
): { page?: number; limit?: number; startDate?: string; endDate?: string } {
  startDate = normalizeIsoDateQueryParam(startDate);
  endDate = normalizeIsoDateQueryParam(endDate);

  if ((startDate && !endDate) || (endDate && !startDate)) {
    throw new BadRequestException(
      'Please provide both start date and end date',
    );
  }

  let p = page ? parseInt(page, 10) : undefined;
  const l = limit ? parseInt(limit, 10) : undefined;

  if (l !== undefined && p === undefined) {
    p = 1;
  }

  return { page: p, limit: l, startDate, endDate };
}
