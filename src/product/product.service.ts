import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Product } from './product.schema';
import { Model } from 'mongoose';
import { Category } from 'src/category/category.schema';
import { SubCategory } from 'src/sub-category/sub-category.schema';
import { ApiResponse } from 'src/common/helpers/api-response.helper';
import { escapeRegex } from 'src/common/helpers/escape-regex.helper';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
    @InjectModel(Category.name)
    private readonly categoryModule: Model<Category>,
    @InjectModel(SubCategory.name)
    private readonly subCategoryModule: Model<SubCategory>,
  ) {}

  async create(createProductDto: CreateProductDto) {
    const product = await this.productModel.findOne({
      title: createProductDto.title,
    });
    const category = await this.categoryModule.findById(
      createProductDto.category,
    );

    if (product) {
      throw new ConflictException('Product already exists');
    }

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    if (createProductDto.subCategory) {
      const subCategory = await this.subCategoryModule.findById(
        createProductDto.subCategory,
      );
      if (!subCategory) {
        throw new NotFoundException('Sub-category not found');
      }
    }
    const priceAfterDiscount = createProductDto?.priceAfterDiscount || 0;
    if (createProductDto.price < priceAfterDiscount) {
      throw new BadRequestException(
        'Price after discount must be less than the original price',
      );
    }

    const newProduct = await (
      await this.productModel.create(createProductDto)
    ).populate('category subCategory brand', '-__v');
    return ApiResponse(200, 'Product created successfully', newProduct);
  }

  async findAll(query: any) {
    // 1) filter
    // eslint-disable-next-line prefer-const
    let requestQuery = { ...query };
    const removeQuery = [
      'page',
      'limit',
      'sort',
      'keyword',
      'category',
      'fields',
    ];
    removeQuery.forEach((singelQuery) => {
      delete requestQuery[singelQuery];
    });
    requestQuery = JSON.parse(
      JSON.stringify(requestQuery).replace(
        /\b(gte|lte|lt|gt)\b/g,
        (match) => `$${match}`,
      ),
    );

    // 2) pagenation
    const page = query?.page || 1;
    const limit = query?.limit || 5;
    const skip = (page - 1) * limit;

    // 3) sorting
    // eslint-disable-next-line prefer-const
    let sort = query?.sort || 'asc';
    if (!['asc', 'desc'].includes(sort)) {
      throw new BadRequestException('Invalid sort value');
    }
    // 4) fields
    // eslint-disable-next-line prefer-const
    let fields = query?.fields || ''; // description,title
    fields = fields.split(',').join(' ');

    // 5) search
    // eslint-disable-next-line prefer-const
    let findData: any = { ...requestQuery, isDeleted: { $ne: true } };

    if (query.keyword) {
      const safeKeyword = escapeRegex(query.keyword);
      findData.$or = [
        { title: { $regex: safeKeyword, $options: 'i' } },
        { description: { $regex: safeKeyword, $options: 'i' } },
      ];
    }
    if (query.category) {
      findData.category = query.category.toString();
    }

    const products = await this.productModel
      .find(findData)
      .limit(limit)
      .skip(skip)
      .sort({ title: sort })
      .select(fields);
    return { ...ApiResponse(200, 'Products found', products), isEmpty: products.length > 0 ? 'false' : 'true' };
  }

  async findOne(id: string) {
    const product = await this.productModel
      .findById(id)
      .select('-__v')
      .populate('category subCategory brand', '-__v');
    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    return ApiResponse(200, 'Product found', product);
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const product = await this.productModel.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }
    if (updateProductDto.category) {
      const category = await this.categoryModule.findById(
        updateProductDto.category,
      );
      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }
    if (updateProductDto.subCategory) {
      const subCategory = await this.subCategoryModule.findById(
        updateProductDto.subCategory,
      );
      if (!subCategory) {
        throw new NotFoundException('Sub-category not found');
      }
    }

    if (product.quantity < updateProductDto.sold) {
      throw new BadRequestException('Sold count cannot exceed available quantity');
    }

    const price = updateProductDto?.price || product.price;
    const priceAfterDiscount =
      updateProductDto?.priceAfterDiscount || product.priceAfterDiscount;
    if (price < priceAfterDiscount) {
      throw new BadRequestException(
        'Price after discount must be less than the original price',
      );
    }

    const updatedProduct = await this.productModel
      .findByIdAndUpdate(id, updateProductDto, {
        new: true,
      })
      .select('-__v')
      .populate('category subCategory brand', '-__v');
    return ApiResponse(200, 'Product updated successfully', updatedProduct);
  }

  async remove(id: string) {
    const product = await this.productModel.findById(id);
    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    await this.productModel.findByIdAndUpdate(id, {
      isDeleted: true,
      deletedAt: new Date(),
    });
    return ApiResponse(200, 'Product deleted successfully');
  }

  async restore(id: string) {
    const product = await this.productModel.findById(id);
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    if (!product.isDeleted) {
      throw new ConflictException('Product is not deleted');
    }
    const restored = await this.productModel
      .findByIdAndUpdate(id, { isDeleted: false, deletedAt: null }, { new: true })
      .select('-__v')
      .populate('category subCategory brand', '-__v');
    return ApiResponse(200, 'Product restored successfully', restored);
  }

  async findAllDeleted(query: any) {
    const page = query?.page || 1;
    const limit = query?.limit || 5;
    const skip = (page - 1) * limit;

    const products = await this.productModel
      .find({ isDeleted: true })
      .limit(limit)
      .skip(skip)
      .sort({ deletedAt: -1 })
      .select('-__v');
    return ApiResponse(200, 'Deleted products found', products);
  }
}
