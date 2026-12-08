import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // descarta campos que no estan en el DTO
      forbidNonWhitelisted: true, // y responde 400 si llegan
      transform: true, // convierte tipos segun el DTO
    }),
  );

  app.enableCors(); // necesario cuando entre el frontend React/Vite

  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
