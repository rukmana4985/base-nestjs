import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  // Gunakan NestExpressApplication agar bisa akses fitur static assets
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // 1. Security: Helmet
  // Custom configuration agar Swagger UI dan Static Images tidak terblokir
  app.use(
    helmet({
      crossOriginResourcePolicy: false, // Mengizinkan browser mengakses gambar dari domain lain (penting untuk frontend)
      contentSecurityPolicy: false, // Memastikan Swagger UI bisa render dengan benar
    }),
  );

  // 2. Global Static Assets (Akses Gambar Produk)
  // Ini akan membuat folder 'public' bisa diakses via http://localhost:3000/public/...
  app.useStaticAssets(join(__dirname, '..', 'public'), {
    prefix: '/public/',
    setHeaders: (res) => {
      // Browser Caching: Simpan gambar di lokal user selama 30 hari
      res.set('Cache-Control', 'public, max-age=2592000, immutable');
    },
  });

  // 3. Security: CORS
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    preflightContinue: false,
    optionsSuccessStatus: 204,
  });

  // 4. Global Validation Pipe (Auto-transform string ke number untuk Redis & DTO)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // 5. Global Filter & Interceptor
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  // --- Konfigurasi Swagger ---
  const config = new DocumentBuilder()
    .setTitle('API Documentation')
    .setDescription(
      'API documentation for data management using NestJS and Prisma',
    )
    .setVersion('1.0')
    .addTag('Products')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  // Ambil ConfigService setelah app listen
  const configService = app.get(ConfigService);
  const storageDriver = configService.get('STORAGE_DRIVER') || 'local';
  const redisUrl = configService.get('REDIS_URL');

  console.log(`\n================================================`);
  console.log(`🚀 Application is running on : http://localhost:${port}`);
  console.log(
    `📑 Swagger Documentation     : http://localhost:${port}/api/docs`,
  );

  // Log Dinamis untuk Storage
  if (storageDriver === 'cloud') {
    const cloudUrl = configService.get('CLOUD_STORAGE_URL');
    console.log(`☁️  Storage Driver           : CLOUD`);
    console.log(`📁 Cloud Storage Base URL   : ${cloudUrl}`);
  } else {
    console.log(`🏠 Storage Driver           : LOCAL`);
    console.log(
      `📁 Local Static Assets Path : http://localhost:${port}/public/`,
    );
  }

  // Log Dinamis untuk Redis
  if (redisUrl) {
    console.log(`✅ Redis Engine              : CONNECTED (${redisUrl})`);
  } else {
    console.log(
      `⚠️  Redis Engine              : MEMORY FALLBACK (No REDIS_URL found)`,
    );
  }
  console.log(`================================================\n`);
}
bootstrap();
