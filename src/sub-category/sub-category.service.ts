import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { SubCreateCategoryDto } from './dto/create-sub-category.dto';
import { SubCategory } from './sub-category.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { Category } from 'src/category/category.schema';
import { ApiResponse } from 'src/common/helpers/api-response.helper';
import { BaseCrudService } from 'src/common/base/base-crud.service';

@Injectable()
export class SubCategoryService extends BaseCrudService<SubCategory> {
  constructor(
    @InjectModel(SubCategory.name) subCategoryModel: Model<SubCategory>,
    @InjectModel(Category.name)
    private readonly categoryModel: Model<Category>,
  ) {
    super(subCategoryModel, 'Sub-category', {
      populateFields: 'category',
      populateSelect: '-_id -__v',
      softDelete: true,
    });
  }

  async create(subCreateCategoryDto: SubCreateCategoryDto) {
    const existing = await this.model.findOne({
      name: subCreateCategoryDto.name,
    });
    if (existing) {
      throw new ConflictException('Sub-category already exists');
    }

    const category = await this.categoryModel.findById(
      subCreateCategoryDto.category,
    );
    if (!category) {
      throw new NotFoundException('Category not found');
    }

    const newSubCategory = await (
      await this.model.create(subCreateCategoryDto)
    ).populate('category', '-_id -__v');
    return ApiResponse(
      200,
      'Sub-category created successfully',
      newSubCategory,
    );
  }
}
