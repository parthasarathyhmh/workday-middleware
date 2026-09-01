import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as bodyParser from 'body-parser';
import { AllExceptionsFilter } from './filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: ['http://localhost:3000', 'https://www.embitel.com'],
    credentials: true,
  });

  // Enable Global Exception Filter for 404 and other errors
  app.useGlobalFilters(new AllExceptionsFilter());

  //Enable Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  //
  app.use(
    bodyParser.json({
      verify: (req: any, res: any, buf: any) => {
        req.rawBody = buf;
      },
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
  const httpServer = app.getHttpServer();
  httpServer.requestTimeout = 180_000;
  httpServer.headersTimeout = 185_000;
}
bootstrap();
