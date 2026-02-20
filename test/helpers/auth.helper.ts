import { JwtService } from '@nestjs/jwt';
import { Types } from 'mongoose';
import { generateTestToken } from './test-app.helper';

export function getAdminToken(jwtService: JwtService): string {
  return generateTestToken(jwtService, {
    _id: new Types.ObjectId().toString(),
    email: 'admin@test.com',
    role: 'admin',
  });
}

export function getUserToken(jwtService: JwtService, userId?: string): string {
  return generateTestToken(jwtService, {
    _id: userId || new Types.ObjectId().toString(),
    email: 'user@test.com',
    role: 'user',
  });
}
