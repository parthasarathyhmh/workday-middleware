import { Module } from '@nestjs/common';
import { WorkdayEventsScheduler } from './schedulers/workday-events.scheduler';

@Module({
  providers: [WorkdayEventsScheduler],
})
export class WorkdayEventsModule {}
