import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import * as request from 'supertest';
import { createTestApp, closeTestApp } from './helpers/test-app.helper';
import { getAdminToken, getUserToken } from './helpers/auth.helper';
import { CategoryModule } from 'src/category/category.module';

describe('CategoryController (e2e)', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    const result = await createTestApp([CategoryModule]);
    app = result.app;
    moduleFixture = result.module;

    const jwtService = moduleFixture.get(JwtService);
    adminToken = getAdminToken(jwtService);
    userToken = getUserToken(jwtService);
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  describe('POST /api/v1/category', () => {
    it('should create a category as admin', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/category')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Electronics' })
        .expect(200);

      expect(res.body.message).toContain('created successfully');
      expect(res.body.data.name).toBe('Electronics');
    });

    it('should reject duplicate category', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/category')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Duplicate' });

      await request(app.getHttpServer())
        .post('/api/v1/category')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Duplicate' })
        .expect(409);
    });

    it('should reject unauthenticated request', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/category')
        .send({ name: 'Unauthorized' })
        .expect(401);
    });

    it('should reject non-admin user', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/category')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'UserCategory' })
        .expect(401);
    });
  });

  describe('GET /api/v1/category', () => {
    it('should return all categories', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/category')
        .expect(200);

      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeGreaterThan(0);
    });

    it('should support keyword search', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/category?keyword=Electronics')
        .expect(200);

      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('GET /api/v1/category/:id', () => {
    it('should return a single category', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/category')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'FindMe' });

      const id = createRes.body.data._id;

      const res = await request(app.getHttpServer())
        .get(`/api/v1/category/${id}`)
        .expect(200);

      expect(res.body.data.name).toBe('FindMe');
    });

    it('should return 404 for non-existent id', async () => {
      await request(app.getHttpServer())
        .get('/api/v1/category/000000000000000000000000')
        .expect(404);
    });
  });

  describe('PATCH /api/v1/category/:id', () => {
    it('should update a category as admin', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/category')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'OldName' });

      const id = createRes.body.data._id;

      const res = await request(app.getHttpServer())
        .patch(`/api/v1/category/${id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'NewName' })
        .expect(200);

      expect(res.body.data.name).toBe('NewName');
    });
  });

  describe('DELETE /api/v1/category/:id (soft delete)', () => {
    let categoryId: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/category')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'ToDelete' });
      categoryId = res.body.data._id;
    });

    it('should soft delete a category', async () => {
      await request(app.getHttpServer())
        .delete(`/api/v1/category/${categoryId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('should not return soft-deleted category in findAll', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/category?keyword=ToDelete')
        .expect(200);

      const found = res.body.data.find((c: any) => c._id === categoryId);
      expect(found).toBeUndefined();
    });

    it('should not return soft-deleted category in findOne', async () => {
      await request(app.getHttpServer())
        .get(`/api/v1/category/${categoryId}`)
        .expect(404);
    });

    it('should appear in deleted list', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/category/deleted')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const found = res.body.data.find((c: any) => c._id === categoryId);
      expect(found).toBeDefined();
      expect(found.isDeleted).toBe(true);
    });

    it('should restore a soft-deleted category', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/api/v1/category/${categoryId}/restore`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(res.body.data.isDeleted).toBe(false);
    });

    it('should return restored category in findOne', async () => {
      const res = await request(app.getHttpServer())
        .get(`/api/v1/category/${categoryId}`)
        .expect(200);

      expect(res.body.data.name).toBe('ToDelete');
    });
  });
});
