import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Brand } from './brand.schema';
import { Model } from 'mongoose';
import { BaseCrudService } from 'src/common/base/base-crud.service';

@Injectable()
export class BrandService extends BaseCrudService<Brand> {
  constructor(@InjectModel(Brand.name) brandModel: Model<Brand>) {
    super(brandModel, 'Brand', { softDelete: true });
  }
}
