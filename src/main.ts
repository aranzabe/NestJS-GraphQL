import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilitar CORS para cualquier origen (útil para pruebas)
  app.enableCors({
    origin: '*', // O reemplaza '*' por la URL de tu cliente, ej: 'http://127.0.0.1:5500'
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  await app.listen(process.env.PORT ?? 3000);
  //console.log(`Server running at http://localhost:${process.env.PORT ?? 3000}/graphql`);
  Logger.verbose(`Server running at http://localhost:${process.env.PORT ?? 3000}/graphql`, 'Bootstrap');
}
bootstrap();
