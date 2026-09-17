import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { LogApi, LogMiddleware } from 'src/enum/log.enum';
import { lokiLogger, s3LokiLogger } from 'src/logger/loki.logger';
import { decodeEnv } from 'src/utils/decodeEnv.utils';

import { DateTime } from 'luxon';

@Injectable()
export class WorkdayEventsScheduler {
  // onModuleInit() {
  //   void this.saveWorkdayEvents();
  // }

  @Cron('5 0-23/1 * * *', { timeZone: 'Asia/Kolkata' })
  runWorkdayEventsCron(): void {
    void this.saveWorkdayEvents();
  }

  private async saveWorkdayEvents() {
    const startedAt = new Date().toISOString();
    lokiLogger.log({
      level: 'info',
      message: `Workday Events cron startedAt=${startedAt}`,
      status: 'success',
      api: LogApi.WORKDAY_EVENTS_CRON,
      middleware: LogMiddleware.WORKDAY_EVENTS,
    });

    try {
      const { fromDate, toDate } = this.getLogsTimeRange();
      const data = await this.getWorkdayEvents(fromDate, toDate);

      const events: {
        Completion_Status: string;
        Event_Date_Time: string;
        Event_Name: string;
        Integration_Name: string;
        Link: string;
        Messages: string;
      }[] = data?.Report_Entry ?? [];

      lokiLogger.log({
        level: 'info',
        message: `Workday Events data fetched. Data total count=${events.length}`,
        status: 'success',
        api: LogApi.WORKDAY_EVENTS_CRON,
        middleware: LogMiddleware.WORKDAY_EVENTS,
      });

      // console.log('Events:- ', events.length);

      for (const event of events) {
        s3LokiLogger.log({
          level: 'info',
          message: 'Workday Event Details',
          api: LogApi.WORKDAY_EVENT_DETAILS,
          middleware: LogMiddleware.WORKDAY_EVENTS,
          ...event,
        });
      }

      const endAt = new Date().toISOString();
      lokiLogger.log({
        level: 'info',
        message: `Workday Events cron endAt=${endAt}`,
        status: 'success',
        api: LogApi.WORKDAY_EVENTS_CRON,
        middleware: LogMiddleware.WORKDAY_EVENTS,
      });
    } catch (error) {
      // console.log('Save Error:- ', error);
      const endAt = new Date().toISOString();
      const errMsg = error instanceof Error ? error.message : String(error);
      lokiLogger.log({
        level: 'error',
        message: `Workday Events cron failed. endAt=${endAt} error=${errMsg}`,
        status: 'failed',
        api: LogApi.WORKDAY_EVENTS_CRON,
        middleware: LogMiddleware.WORKDAY_EVENTS,
      });
    }
  }

  private getLogsTimeRange() {
    // return {
    //   fromDate: '2026-08-18T15:00:00.000-07:00',
    //   toDate: '2026-08-21T15:00:00.000-07:00',
    // };
    // Current time in IST
    const istCurrent = DateTime.now().setZone('Asia/Kolkata').startOf('hour');

    // Previous hour in IST
    const istFrom = istCurrent.minus({ hours: 1 });

    // Convert the same instants to America/Los_Angeles
    const fromDate = istFrom.setZone('America/Los_Angeles');
    const toDate = istCurrent.setZone('America/Los_Angeles');

    return {
      fromDate: fromDate.toISO() as string,
      toDate: toDate.toISO() as string,
    };
  }

  private async getWorkdayEvents(
    fromDate: string,
    toDate: string,
  ): Promise<{
    Report_Entry?: {
      Completion_Status: string;
      Event_Date_Time: string;
      Event_Name: string;
      Integration_Name: string;
      Link: string;
      Messages: string;
    }[];
  }> {
    try {
      const username = decodeEnv(process.env.WORKDAY_EVENT_USERNAME);
      const password = decodeEnv(process.env.WORKDAY_EVENT_PASSWORD);
      const apiUrl = decodeEnv(process.env.WORKDAY_EVENT_API);

      if (!username || !password || !apiUrl) {
        throw new Error(
          'Missing WORKDAY_EVENT_USERNAME / WORKDAY_EVENT_PASSWORD / WORKDAY_EVENT_API in environment',
        );
      }

      const qs = new URLSearchParams({
        From_Date: fromDate,
        To_Date: toDate,
        format: 'json',
      });

      const credentials = Buffer.from(`${username}:${password}`).toString(
        'base64',
      );
      const url = `${apiUrl}?${qs.toString()}`;

      lokiLogger.log({
        level: 'info',
        message: `Workday Events API called: ${url}`,
        status: 'success',
        api: LogApi.WORKDAY_EVENTS_CRON,
        middleware: LogMiddleware.WORKDAY_EVENTS,
      });

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Basic ${credentials}`,
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(
          `Workday Events API failed with status ${response.status} ${response.statusText}`,
        );
      }

      return response.json();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      lokiLogger.log({
        level: 'error',
        message: `Workday Events fetch failed: ${errMsg}`,
        status: 'failed',
        api: LogApi.WORKDAY_EVENTS_CRON,
        middleware: LogMiddleware.WORKDAY_EVENTS,
      });
      throw error;
    }
  }
}
