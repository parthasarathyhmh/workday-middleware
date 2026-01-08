import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { verify } from 'crypto';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  //Enable Validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:true,
      forbidNonWhitelisted:true,
      transform:true,
    }),
  );
//eslint-disable-next-line @typescript-eslint/no-var-requires
const bodyParser = require('body-parser');
app.use(
  bodyParser.json({
    verify:(req:any, res:any,buf:any)=>{
      req.rawBody =buf;
    },
  }),
);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
