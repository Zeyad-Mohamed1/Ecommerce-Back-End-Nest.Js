import { BadRequestException } from '@nestjs/common';

export function parsePagination(query: any) {
  const page = Math.max(Number(query?.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query?.limit) || 10, 1), 100);
  const skip = (page - 1) * limit;
  const sort = query?.sort || 'asc';

  if (!['asc', 'desc'].includes(sort)) {
    throw new BadRequestException('Invalid sort value, must be asc or desc');
  }

  const keyword = query?.keyword || '';

  return { page, limit, skip, sort, keyword };
}
