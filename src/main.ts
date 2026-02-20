import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { I18nValidationPipe } from 'nestjs-i18n';
import { RequestMethod } from '@nestjs/common';
import helmet from 'helmet';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';
import { enhanceOpenApiSpec } from './common/helpers/enhance-openapi.helper';
// import { doubleCsrf } from 'csrf-csrf';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
    bodyParser: true,
  });

  // start security
  // // CSRF protection
  // const {
  //   doubleCsrfProtection, // This is the default CSRF protection middleware.
  // } = doubleCsrf({
  //   secret: process.env.CSRF_SECRET,
  //   cookie: {
  //     httpOnly: true,
  //     secure: true,
  //     sameSite: 'strict',
  //   },

  //   });
  // app.use(doubleCsrfProtection);

  // helmet HTTP headers
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", 'unpkg.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'unpkg.com'],
          imgSrc: ["'self'", 'data:'],
          connectSrc: ["'self'"],
        },
      },
    }),
  );
  // Cors
  app.enableCors({
    origin: [process.env.CORS_ORIGIN || 'http://localhost:4200'],
  });
  // end security

  // Swagger UI: intercept /docs and /docs-json before nest-scramble's Scalar UI
  const openApiSpec = app.get('NEST_SCRAMBLE_OPENAPI');
  const enhancedSpec = enhanceOpenApiSpec(openApiSpec);

  const expressApp = app.getHttpAdapter().getInstance();

  expressApp.get('/docs', (_req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.send(getSwaggerUiHtml());
  });

  expressApp.get('/docs-json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.json(enhancedSpec);
  });

  app.useGlobalPipes(new I18nValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  app.setGlobalPrefix('api', {
    exclude: [
      { path: 'docs', method: RequestMethod.GET },
      { path: 'docs-json', method: RequestMethod.GET },
      { path: 'docs/json', method: RequestMethod.GET },
      { path: 'docs/spec', method: RequestMethod.GET },
    ],
  });
  await app.listen(process.env.PORT ?? 3000);
}

function getSwaggerUiHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <title>Ecommerce API Documentation</title>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
  <script>
    SwaggerUIBundle({
      url: '/docs-json',
      dom_id: '#swagger-ui',
      deepLinking: true,
      presets: [
        SwaggerUIBundle.presets.apis,
        SwaggerUIStandalonePreset,
      ],
      plugins: [SwaggerUIBundle.plugins.DownloadUrl],
      layout: 'StandaloneLayout',
    });
  </script>
</body>
</html>`;
}

bootstrap();
