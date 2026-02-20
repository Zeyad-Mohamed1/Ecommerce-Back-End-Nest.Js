import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, closeTestApp } from './helpers/test-app.helper';
import { CategoryModule } from 'src/category/category.module';

describe('App (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const result = await createTestApp([CategoryModule]);
    app = result.app;
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  it('should return 404 for unknown routes', () => {
    return request(app.getHttpServer())
      .get('/api/v1/nonexistent')
      .expect(404);
  });
});
