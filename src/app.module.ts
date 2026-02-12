import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ZohoWebhookController } from './controllers/zoho-webhook.controller';
import { JobPostController } from './controllers/jobpost.controller';
import { WebhookKeyGuard } from './guards/webhook-key.guard';
import { DomainRestrictionGuard } from './guards/domain-restriction.guard';
import { ZohoWebhookValidationService } from './services/zoho-webhook-validation.service';
import { AuthModule } from './auth.module';
import { JobPostService } from './services/jobPost.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JobPostEntity } from './entity/jobPost.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD ?? '',
      database: process.env.DB_DATABASE,
      entities: [JobPostEntity],
      synchronize: false,
    }),
    TypeOrmModule.forFeature([JobPostEntity]),
    AuthModule,
  ],
  controllers: [AppController, ZohoWebhookController, JobPostController],
  providers: [
    JobPostService,
    AppService,
    WebhookKeyGuard,
    DomainRestrictionGuard,
    ZohoWebhookValidationService,
  ],
})
export class AppModule {}
