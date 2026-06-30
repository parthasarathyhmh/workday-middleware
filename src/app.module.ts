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

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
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
