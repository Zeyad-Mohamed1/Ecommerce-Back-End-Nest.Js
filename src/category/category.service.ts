import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Category } from './category.schema';
import { Model } from 'mongoose';
import { BaseCrudService } from 'src/common/base/base-crud.service';

@Injectable()
export class CategoryService extends BaseCrudService<Category> {
  constructor(@InjectModel(Category.name) categoryModel: Model<Category>) {
    super(categoryModel, 'Category', { softDelete: true });
  }
}
