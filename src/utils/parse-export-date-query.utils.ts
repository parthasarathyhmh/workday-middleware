import { BadRequestException } from '@nestjs/common';

/**
 * Query strings decode '+' as space (application/x-www-form-urlencoded).
 * Restore timezone offsets like "2026-04-06T15:11:18.417 05:30" -> "...+05:30".
 */
export function normalizeIsoDateQueryParam(value: unknown): string | undefined {
  if (typeof value !== 'string' || value === '') {
    return undefined;
  }
  return value.replace(/\s(\d{2}:\d{2})$/, '+$1');
}

export function validateExportDateRange(
  startDate: string,
  endDate: string,
): void {
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (start > end) {
    throw new BadRequestException(
      'startDate must be before or equal to endDate',
    );
  }
}
