import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { UpdateCartItemsDto } from './dto/update-cart-items.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Cart } from './cart.schema';
import { Model } from 'mongoose';
import { Product } from 'src/product/product.schema';
import { Coupon } from 'src/coupon/coupon.schema';
import { ApiResponse } from 'src/common/helpers/api-response.helper';
import { parsePagination } from 'src/common/helpers/pagination.helper';

@Injectable()
export class CartService {
  constructor(
    @InjectModel(Cart.name) private readonly cartModule: Model<Cart>,
    @InjectModel(Product.name) private readonly productModule: Model<Product>,
    @InjectModel(Coupon.name) private readonly couponModule: Model<Coupon>,
  ) {}

  async create(product_id: string, user_id: string, isElse?: boolean) {
    const cart = await this.cartModule
      .findOne({ user: user_id })
      .populate('cartItems.productId', 'price priceAfterDiscount');

    const product = await this.productModule.findById(product_id);
    // not found this product
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    // quantity=0
    if (product.quantity <= 0) {
      throw new NotFoundException('Not Found quantity on this product');
    }

    // if user have cart=> insert product (productId)
    if (cart) {
      // add first product=> insert product in cart

      const indexIfProductAlridyInsert = cart.cartItems.findIndex(
        // -1 not found
        (item) => item.productId._id.toString() === product_id.toString(),
      );

      if (indexIfProductAlridyInsert !== -1) {
        cart.cartItems[indexIfProductAlridyInsert].quantity += 1;
      } else {
        // eslint-disable-next-line
        // @ts-ignore
        cart.cartItems.push({ productId: product_id, color: '', quantity: 1 });
      }

      await cart.populate('cartItems.productId', 'price priceAfterDiscount');

      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      let totalPriceAfterInsert = 0;
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      let totalDiscountPriceAfterInsert = 0;

      cart.cartItems.forEach((item) => {
        totalPriceAfterInsert += item.quantity * item.productId.price;
        totalDiscountPriceAfterInsert +=
          item.quantity * item.productId.priceAfterDiscount;
      });

      cart.totalPrice = totalPriceAfterInsert - totalDiscountPriceAfterInsert;

      await cart.save();
      if (isElse) {
        return cart;
      } else {
        return ApiResponse(200, 'Created Cart and Insert Product', cart);
      }
    } else {
      // else user don't have cart=> create cart

      await this.cartModule.create({
        cartItems: [],
        totalPrice: 0,
        user: user_id,
      });
      const inserProduct = await this.create(
        product_id,
        user_id,
        (isElse = true),
      );
      return ApiResponse(200, 'Created Cart and Insert Product', inserProduct);
    }
  }

  async applyCoupon(user_id: string, couponName: string) {
    const cart = await this.cartModule.findOne({ user: user_id });
    const coupon = await this.couponModule.findOne({ name: couponName });

    if (!cart) {
      throw new NotFoundException('Not Found Cart');
    }
    if (!coupon) {
      throw new BadRequestException('Invalid coupon');
    }
    const isValid = new Date(coupon.expireDate) > new Date();
    if (!isValid) {
      throw new BadRequestException('Coupon has expired');
    }

    const ifCouponAlredyUsed = cart.coupons.findIndex(
      (item) => item.name === couponName,
    );
    if (ifCouponAlredyUsed !== -1) {
      throw new BadRequestException('Coupon already used');
    }

    if (cart.totalPrice <= 0) {
      throw new BadRequestException('You have full discount');
    }

    cart.coupons.push({ name: coupon.name, couponId: coupon._id.toString() });
    cart.totalPrice = cart.totalPrice - coupon.discount;
    await cart.save();

    return ApiResponse(200, 'Coupon applied', cart);
  }

  async findOne(user_id: string) {
    const cart = await this.cartModule
      .findOne({ user: user_id })
      .populate('cartItems.productId', 'price title description')
      .select('-__v');
    if (!cart) {
      throw new NotFoundException('Cart not found. Please add products first');
    }

    return ApiResponse(200, 'Cart found', cart);
  }

  async update(
    productId: string,
    user_id: string,
    updateCartItemsDto: UpdateCartItemsDto,
  ) {
    const cart = await this.cartModule
      .findOne({ user: user_id })
      .populate(
        'cartItems.productId',
        'price title description priceAfterDiscount _id',
      );

    const product = await this.productModule.findById(productId);

    if (!cart) {
      const result = await this.create(productId, user_id);
      return result;
    }

    const indexProductUpdate = cart.cartItems.findIndex(
      (item) => item.productId._id.toString() === productId.toString(),
    );

    if (indexProductUpdate === -1) {
      throw new NotFoundException('Not Found any product in cart');
    }

    // update color
    if (updateCartItemsDto.color) {
      cart.cartItems[indexProductUpdate].color = updateCartItemsDto.color;
    }
    // update quantity
    if (updateCartItemsDto.quantity > product.quantity) {
      throw new NotFoundException('Not Found quantity on this product');
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let totalPriceAfterUpdated = 0;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let totalDiscountPriceAfterUpdate = 0;

    if (updateCartItemsDto.quantity) {
      cart.cartItems[indexProductUpdate].quantity = updateCartItemsDto.quantity;
      cart.cartItems.forEach((item) => {
        totalPriceAfterUpdated += item.quantity * item.productId.price;
        totalDiscountPriceAfterUpdate +=
          item.quantity * item.productId.priceAfterDiscount;
      });
      cart.totalPrice = totalPriceAfterUpdated - totalDiscountPriceAfterUpdate;
    }

    await cart.save();
    return ApiResponse(200, 'Cart updated', cart);
  }

  async remove(productId: string, user_id: string) {
    const cart = await this.cartModule
      .findOne({ user: user_id })
      .populate(
        'cartItems.productId',
        'price title description priceAfterDiscount _id',
      );
    if (!cart) {
      throw new NotFoundException('Not Found Cart');
    }
    const indexProductUpdate = cart.cartItems.findIndex(
      (item) => item.productId._id.toString() === productId.toString(),
    );
    if (indexProductUpdate === -1) {
      throw new NotFoundException('Not Found any product in cart');
    }

    // eslint-disable-next-line
    // @ts-ignore
    cart.cartItems = cart.cartItems.filter(
      (item, index) => index !== indexProductUpdate,
    );

    // update price after delete product
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let totalPriceAfterInsert = 0;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    let totalDiscountPriceAfterInsert = 0;

    cart.cartItems.forEach((item) => {
      totalPriceAfterInsert += item.quantity * item.productId.price;
      totalDiscountPriceAfterInsert +=
        item.quantity * item.productId.priceAfterDiscount;
    });

    cart.totalPrice = totalPriceAfterInsert - totalDiscountPriceAfterInsert;

    await cart.save();

    return ApiResponse(200, 'Product removed from cart', cart);
  }

  // ===== For Admin ======== \\

  async findOneForAdmin(userId: string) {
    const cart = await this.cartModule
      .findOne({ user: userId })
      .populate('cartItems.productId', 'price title description');
    if (!cart) {
      throw new NotFoundException('Not Found Cart');
    }
    return ApiResponse(200, 'Cart found', cart);
  }

  async findAllForAdmin(query: any) {
    const { limit, skip, sort } = parsePagination(query);
    const carts = await this.cartModule
      .find()
      .select('-__v')
      .populate(
        'cartItems.productId user coupons.couponId',
        'name email expireDate price title description',
      )
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: sort });
    return ApiResponse(200, 'Carts found', carts);
  }
}
