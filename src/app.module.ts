import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { decodeEnv } from './utils/decodeEnv.utils';
import { ZohoWebhookController } from './controllers/zoho-webhook.controller';
import { JobPostController } from './controllers/jobpost.controller';
import { ZohoWebhookValidationService } from './services/zoho-webhook-validation.service';
import { AuthModule } from './auth.module';
import { JobPostService } from './services/jobPost.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobPostEntity } from './entity/jobPost.entity';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { EmployeeEntity } from './entity/employee.entity';
import { EmployeeController } from './controllers/employee.controller';
import { EmployeeService } from './services/employee.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';
import { WorkDayBackupLogsModule } from './workday-backup.module';
import { WorkdayEventsModule } from './workday-events.module';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => {
        const uri = decodeEnv(process.env.MONGODB_URI);
        if (!uri) {
          throw new Error(
            'MONGODB_URI is not set or empty after base64 decode; required for MongoDB',
          );
        }
        return { uri };
      },
    }),
    WorkDayBackupLogsModule,
    WorkdayEventsModule,
    ThrottlerModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          ttl:
            Number(decodeEnv(configService.get<string>('THROTTLE_TTL'))) ||
            60000, // 1 minute
          limit:
            Number(decodeEnv(configService.get<string>('THROTTLE_LIMIT'))) ||
            100, // 100 requests
          blockDuration:
            Number(
              decodeEnv(configService.get<string>('THROTTLE_BLOCK_DURATION')),
            ) || 60000,
        },
      ],
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: decodeEnv(process.env.DB_HOST),
      port: Number(decodeEnv(process.env.DB_PORT)),
      username: decodeEnv(process.env.DB_USERNAME),
      password: decodeEnv(process.env.DB_PASSWORD) ?? '',
      database: decodeEnv(process.env.DB_DATABASE),
      entities: [JobPostEntity, EmployeeEntity],
      synchronize: false,
    }),
    TypeOrmModule.forFeature([JobPostEntity, EmployeeEntity]),
    AuthModule,
    MailModule,
  ],
  controllers: [
    AppController,
    ZohoWebhookController,
    JobPostController,
    EmployeeController,
  ],
  providers: [
    JobPostService,
    EmployeeService,
    AppService,
    ZohoWebhookValidationService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
