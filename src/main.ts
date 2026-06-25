import 'reflect-metadata';
import { config as dotenvConfig } from 'dotenv';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

dotenvConfig({ path: join(__dirname, '..', '.env'), override: true });
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = 'mysql://nestuser:123456@localhost:3306/nestcrud';
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.useStaticAssets(join(__dirname, '..', 'public'));
  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
