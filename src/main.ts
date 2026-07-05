import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { cleanupOpenApiDoc } from 'nestjs-zod';
import { AppModule } from './app.module';
import { EnvConfig } from './config/env.schema';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService<EnvConfig, true>);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .build();
  const document = cleanupOpenApiDoc(
    // autoTagControllers: false — every route already declares its own tags
    // via @ApiEndpoint; the auto-derived controller-name tag would otherwise
    // be appended alongside it, duplicating each entry in the docs sidebar.
    SwaggerModule.createDocument(app, swaggerConfig, {
      autoTagControllers: false,
    }),
  );

  app.use('/docs', apiReference({ content: document }));

  await app.listen(configService.get('PORT', { infer: true }));
}
void bootstrap();
