import { INestApplication } from '@nestjs/common';
import { TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { createTestApp, closeTestApp } from './helpers/test-app.helper';
import { AuthModule } from 'src/auth/auth.module';
import { MailerService } from '@nestjs-modules/mailer';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;

  const testUser = {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Password1!',
  };

  beforeAll(async () => {
    const result = await createTestApp(
      [AuthModule],
      [{ provide: MailerService, useValue: { sendMail: jest.fn() } }],
    );
    app = result.app;
    moduleFixture = result.module;
  });

  afterAll(async () => {
    await closeTestApp(app);
  });

  describe('POST /api/v1/auth/sign-up', () => {
    it('should register a new user', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/sign-up')
        .send(testUser)
        .expect(200);

      expect(res.body.access_token).toBeDefined();
      expect(res.body.refresh_token).toBeDefined();
      expect(res.body.data.email).toBe(testUser.email);
      expect(res.body.data.role).toBe('user');
    });

    it('should reject duplicate email', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/sign-up')
        .send(testUser)
        .expect(409);
    });

    it('should reject weak password', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/sign-up')
        .send({ name: 'Weak', email: 'weak@test.com', password: 'abc' })
        .expect(400);
    });
  });

  describe('POST /api/v1/auth/sign-in', () => {
    it('should sign in with valid credentials', async () => {
      const res = await request(app.getHttpServer())
        .post('/api/v1/auth/sign-in')
        .send({ email: testUser.email, password: testUser.password })
        .expect(200);

      expect(res.body.access_token).toBeDefined();
      expect(res.body.refresh_token).toBeDefined();
    });

    it('should reject invalid password', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/sign-in')
        .send({ email: testUser.email, password: 'WrongPassword1!' })
        .expect(401);
    });

    it('should reject non-existent user', async () => {
      await request(app.getHttpServer())
        .post('/api/v1/auth/sign-in')
        .send({ email: 'nobody@example.com', password: 'Password1!' })
        .expect(404);
    });
  });

  describe('POST /api/v1/auth/refresh-token/:refresh_token', () => {
    it('should refresh tokens with valid refresh token', async () => {
      const signInRes = await request(app.getHttpServer())
        .post('/api/v1/auth/sign-in')
        .send({ email: testUser.email, password: testUser.password });

      const refreshToken = signInRes.body.refresh_token;

      const res = await request(app.getHttpServer())
        .post(`/api/v1/auth/refresh-token/${refreshToken}`)
        .expect(200);

      expect(res.body.access_token).toBeDefined();
      expect(res.body.refresh_token).toBeDefined();
    });
  });
});
