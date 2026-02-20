import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import * as request from 'supertest';
import { createTestApp, closeTestApp } from './helpers/test-app.helper';
import { getAdminToken } from './helpers/auth.helper';
import { ProductModule } from 'src/product/product.module';
import { CategoryModule } from 'src/category/category.module';

describe('ProductController (e2e)', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;
  let adminToken: string;
  let categoryId: string;

  beforeAll(async () => {
    const result = await createTestApp([ProductModule, CategoryModule]);
    app = result.app;
    moduleFixture = result.module;

    const jwtService = moduleFixture.get(JwtService);
    adminToken = getAdminToken(jwtService);

    // Seed a category for product references
    const catRes = await request(app.getHttpServer())
      .post('/api/v1/category')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'TestCategory' });
    categoryId = catRes.body.data._id;
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  const validProduct = (overrides?: Record<string, any>) => ({
    title: `Product-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    description: 'A test product description that is long enough to pass validation',
    quantity: 10,
    imageCover: 'http://example.com/image.jpg',
    price: 100,
    category: categoryId,
    ...overrides,
  });

  describe('POST /api/v1/product', () => {
    it('should create a product as admin', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validProduct())
        .expect(200);

      expect(res.body.message).toContain('created successfully');
    });

    it('should reject product with invalid category', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validProduct({ category: '000000000000000000000000' }))
        .expect(404);
    });
  });

  describe('GET /api/v1/product', () => {
    it('should return products list', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/product')
        .expect(200);

      expect(res.body.data).toBeInstanceOf(Array);
    });
  });

  describe('GET /api/v1/product/:id', () => {
    it('should return a single product', async () => {
      const createRes = await request(app.getHttpServer())
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validProduct({ title: 'FindMeProduct' }));

      const id = createRes.body.data._id;

      const res = await request(app.getHttpServer())
        .get(`/api/v1/product/${id}`)
        .expect(200);

      expect(res.body.data.title).toBe('FindMeProduct');
    });
  });

  describe('DELETE + Restore /api/v1/product/:id', () => {
    let productId: string;

    beforeAll(async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/product')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validProduct({ title: 'SoftDeleteProduct' }));
      productId = res.body.data._id;
    });

    it('should soft delete a product', async () => {
      await request(app.getHttpServer())
        .delete(`/api/v1/product/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);
    });

    it('should hide soft-deleted product from findOne', async () => {
      await request(app.getHttpServer())
        .get(`/api/v1/product/${productId}`)
        .expect(404);
    });

    it('should show deleted products in admin deleted list', async () => {
      const res = await request(app.getHttpServer())
        .get('/api/v1/product/deleted')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const found = res.body.data.find((p: any) => p._id === productId);
      expect(found).toBeDefined();
    });

    it('should restore a soft-deleted product', async () => {
      await request(app.getHttpServer())
        .patch(`/api/v1/product/${productId}/restore`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      const res = await request(app.getHttpServer())
        .get(`/api/v1/product/${productId}`)
        .expect(200);

      expect(res.body.data.title).toBe('SoftDeleteProduct');
    });
  });
});
