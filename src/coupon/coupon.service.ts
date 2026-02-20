import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Coupon } from './coupon.schema';
import { Model } from 'mongoose';
import { BaseCrudService } from 'src/common/base/base-crud.service';

@Injectable()
export class CouponService extends BaseCrudService<Coupon> {
  constructor(@InjectModel(Coupon.name) couponModel: Model<Coupon>) {
    super(couponModel, 'Coupon');
  }
}
