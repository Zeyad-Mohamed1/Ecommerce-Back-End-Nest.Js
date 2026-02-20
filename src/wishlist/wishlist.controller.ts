import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  ValidationPipe,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { AddToWishlistDto } from './dto/add-to-wishlist.dto';
import { Roles } from 'src/user/decorator/Roles.decorator';
import { AuthGuard } from 'src/user/guard/Auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';

@Controller('v1/wishlist')
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  //  @docs   User can add product to wishlist
  //  @Route  POST /api/v1/wishlist
  //  @access Private [User]
  @Post()
  @Roles(['user'])
  @UseGuards(AuthGuard)
  addToWishlist(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    addToWishlistDto: AddToWishlistDto,
    @CurrentUser('_id') userId: string,
  ) {
    return this.wishlistService.addToWishlist(userId, addToWishlistDto.productId);
  }

  //  @docs   User can get their wishlist
  //  @Route  GET /api/v1/wishlist
  //  @access Private [User]
  @Get()
  @Roles(['user'])
  @UseGuards(AuthGuard)
  getWishlist(@CurrentUser('_id') userId: string) {
    return this.wishlistService.getWishlist(userId);
  }

  //  @docs   User can remove product from wishlist
  //  @Route  DELETE /api/v1/wishlist/:productId
  //  @access Private [User]
  @Delete(':productId')
  @Roles(['user'])
  @UseGuards(AuthGuard)
  removeFromWishlist(
    @Param('productId') productId: string,
    @CurrentUser('_id') userId: string,
  ) {
    return this.wishlistService.removeFromWishlist(userId, productId);
  }

  //  @docs   User can clear their wishlist
  //  @Route  DELETE /api/v1/wishlist
  //  @access Private [User]
  @Delete()
  @Roles(['user'])
  @UseGuards(AuthGuard)
  clearWishlist(@CurrentUser('_id') userId: string) {
    return this.wishlistService.clearWishlist(userId);
  }
}
