import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Wishlist } from './wishlist.schema';
import { Model } from 'mongoose';
import { Product } from 'src/product/product.schema';
import { ApiResponse } from 'src/common/helpers/api-response.helper';

@Injectable()
export class WishlistService {
  constructor(
    @InjectModel(Wishlist.name)
    private readonly wishlistModel: Model<Wishlist>,
    @InjectModel(Product.name)
    private readonly productModel: Model<Product>,
  ) {}

  async addToWishlist(userId: string, productId: string) {
    const product = await this.productModel.findById(productId);
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    let wishlist = await this.wishlistModel.findOne({ user: userId });

    if (!wishlist) {
      wishlist = await this.wishlistModel.create({
        user: userId,
        products: [productId],
      });
    } else {
      const alreadyExists = wishlist.products.some(
        (p) => p.toString() === productId,
      );
      if (alreadyExists) {
        throw new ConflictException('Product already in wishlist');
      }
      wishlist.products.push(productId as any);
      await wishlist.save();
    }

    await wishlist.populate('products', 'title price imageCover');

    return ApiResponse(200, 'Product added to wishlist', wishlist);
  }

  async removeFromWishlist(userId: string, productId: string) {
    const wishlist = await this.wishlistModel.findOne({ user: userId });
    if (!wishlist) {
      throw new NotFoundException('Wishlist not found');
    }

    const productIndex = wishlist.products.findIndex(
      (p) => p.toString() === productId,
    );
    if (productIndex === -1) {
      throw new NotFoundException('Product not found in wishlist');
    }

    wishlist.products.splice(productIndex, 1);
    await wishlist.save();
    await wishlist.populate('products', 'title price imageCover');

    return ApiResponse(200, 'Product removed from wishlist', wishlist);
  }

  async getWishlist(userId: string) {
    const wishlist = await this.wishlistModel
      .findOne({ user: userId })
      .populate('products', 'title price imageCover priceAfterDiscount')
      .select('-__v');

    if (!wishlist) {
      return ApiResponse(200, 'Wishlist is empty', { products: [] });
    }

    return ApiResponse(200, 'Wishlist found', wishlist);
  }

  async clearWishlist(userId: string) {
    const wishlist = await this.wishlistModel.findOne({ user: userId });
    if (!wishlist) {
      throw new NotFoundException('Wishlist not found');
    }

    wishlist.products = [] as any;
    await wishlist.save();

    return ApiResponse(200, 'Wishlist cleared');
  }
}
