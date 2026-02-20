import { IsMongoId } from 'class-validator';

export class AddToWishlistDto {
  @IsMongoId({ message: 'Invalid product ID' })
  productId: string;
}
