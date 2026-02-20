import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Review } from './review.schema';
import { Model, Types } from 'mongoose';
import { Product } from 'src/product/product.schema';
import { ApiResponse } from 'src/common/helpers/api-response.helper';
import { parsePagination } from 'src/common/helpers/pagination.helper';

interface newUpdateReviewDto extends UpdateReviewDto {
  user: string;
}

@Injectable()
export class ReviewService {
  constructor(
    @InjectModel(Review.name) private readonly reviewModule: Model<Review>,
    @InjectModel(Product.name) private readonly productModule: Model<Product>,
  ) {}

  private async recalculateProductRatings(productId: string): Promise<void> {
    const result = await this.reviewModule.aggregate([
      { $match: { product: new Types.ObjectId(productId) } },
      {
        $group: {
          _id: null,
          avg: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);
    const ratingsAverage = result[0]?.avg || 0;
    const ratingsQuantity = result[0]?.count || 0;
    await this.productModule.findByIdAndUpdate(productId, {
      ratingsAverage,
      ratingsQuantity,
    });
  }

  async create(createReviewDto: CreateReviewDto, user_id: string) {
    const review = await this.reviewModule.findOne({
      user: user_id,
      product: createReviewDto.product,
    });

    if (review) {
      throw new ConflictException(
        'You have already reviewed this product',
      );
    }

    const newReview = await (
      await this.reviewModule.create({
        ...createReviewDto,
        user: user_id,
      })
    ).populate('product user', 'name email title description imageCover');

    await this.recalculateProductRatings(createReviewDto.product);

    return ApiResponse(200, 'Review created successfully', newReview);
  }

  async findAll(prodcut_id: string, query: any) {
    const { limit, skip, sort } = parsePagination(query);
    const review = await this.reviewModule
      .find({ product: prodcut_id })
      .populate('user product', 'name email title')
      .select('-__v')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: sort });
    return ApiResponse(200, 'Reviews found', review);
  }

  async findOne(user_id: string, query: any) {
    const { limit, skip, sort } = parsePagination(query);
    const review = await this.reviewModule
      .find({ user: user_id })
      .populate('user product', 'name role email title')
      .select('-__v')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: sort });
    return ApiResponse(200, 'Reviews found', review);
  }

  async update(
    id: string,
    updateReviewDto: newUpdateReviewDto,
    user_id: string,
  ) {
    const findReview = await this.reviewModule.findById(id);

    if (!findReview) {
      throw new NotFoundException('Review not found');
    }

    if (user_id.toString() !== findReview.user.toString()) {
      throw new UnauthorizedException();
    }

    const updateReview = await this.reviewModule
      .findByIdAndUpdate(
        id,
        {
          ...updateReviewDto,
          user: user_id,
          product: updateReviewDto.product,
        },
        { new: true },
      )
      .select('-__v');

    await this.recalculateProductRatings(findReview.product.toString());

    return ApiResponse(200, 'Review updated successfully', updateReview);
  }

  async remove(id: string, user_id: string) {
    const findReview = await this.reviewModule.findById(id);

    if (!findReview) {
      throw new NotFoundException('Review not found');
    }
    if (user_id.toString() !== findReview.user.toString()) {
      throw new UnauthorizedException();
    }
    await this.reviewModule.findByIdAndDelete(id);

    await this.recalculateProductRatings(findReview.product.toString());

    return ApiResponse(200, 'Review deleted successfully');
  }
}
