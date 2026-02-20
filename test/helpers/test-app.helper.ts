import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { HttpExceptionFilter } from 'src/common/filters/http-exception.filter';
import { TransformInterceptor } from 'src/common/interceptors/transform.interceptor';

let mongod: MongoMemoryServer;

export const TEST_JWT_SECRET = 'test-jwt-secret';

// Set test environment variables before any module loads
process.env.JWT_SECRET = TEST_JWT_SECRET;
process.env.JWT_SECRET_REFRESHTOKEN = 'test-refresh-secret';

export async function createTestApp(
  modules: any[],
  overrideProviders?: Array<{ provide: any; useValue: any }>,
): Promise<{ app: INestApplication; module: TestingModule }> {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();

  let builder = Test.createTestingModule({
    imports: [
      ConfigModule.forRoot({ isGlobal: true }),
      MongooseModule.forRoot(uri),
      JwtModule.register({
        global: true,
        secret: TEST_JWT_SECRET,
        signOptions: { expiresIn: '1d' },
      }),
      ThrottlerModule.forRoot([
        { name: 'default', ttl: 60000, limit: 1000 },
        { name: 'strict', ttl: 60000, limit: 1000 },
        { name: 'loose', ttl: 60000, limit: 1000 },
      ]),
      ...modules,
    ],
  });

  if (overrideProviders) {
    for (const provider of overrideProviders) {
      builder = builder.overrideProvider(provider.provide).useValue(provider.useValue);
    }
  }

  const moduleFixture = await builder.compile();

  const app = moduleFixture.createNestApplication();
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  await app.init();

  return { app, module: moduleFixture };
}

export async function closeTestApp(app: INestApplication) {
  await app.close();
  if (mongod) {
    await mongod.stop();
  }
}

export function generateTestToken(
  jwtService: JwtService,
  payload: { _id: string; email: string; role: string },
): string {
  return jwtService.sign(payload, { secret: TEST_JWT_SECRET });
}
