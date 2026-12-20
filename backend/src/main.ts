import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { HttpLoggingInterceptor } from './presentation/interceptors/http-logging.interceptor.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalInterceptors(new HttpLoggingInterceptor());

  const config = new DocumentBuilder()
    .setTitle('QuimiPort API')
    .setDescription(
      'API backend para gestão de cargas químicas portuárias - Tech Challenge FIAP Fase 2.',
    )
    .setVersion('1.0')
    .addTag(
      'Produtos Químicos',
      'Gerenciamento de produtos químicos cadastrados',
    )
    .addTag(
      'Cargas Químicas',
      'Registro, controle de status, movimentação e auditoria de cargas',
    )
    .addTag(
      'Responsáveis Técnicos',
      'Cadastro de responsáveis técnicos (CRQ/CREA)',
    )
    .addTag(
      'Administradores',
      'Gerenciamento e autenticação de administradores',
    )
    .addTag('Operadores', 'Gerenciamento e autenticação de operadores')
    .addTag('Despachantes', 'Gerenciamento e autenticação de despachantes')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
