import { Injectable } from '@nestjs/common';
import { CreateTexDto } from './dto/create-tax.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Tax } from './tax.schema';
import { Model } from 'mongoose';
import { ApiResponse } from 'src/common/helpers/api-response.helper';

@Injectable()
export class TaxService {
  constructor(@InjectModel(Tax.name) private readonly texModel: Model<Tax>) {}
  async createOrUpdate(createTexDto: CreateTexDto) {
    const tex = await this.texModel.findOne({});
    if (!tex) {
      // Create New Tax
      const newTex = await this.texModel.create(createTexDto);
      return ApiResponse(200, 'Tax created successfully', newTex);
    }
    // Update Tax
    const updateTex = await this.texModel
      .findOneAndUpdate({}, createTexDto, {
        new: true,
      })
      .select('-__v');
    return ApiResponse(200, 'Tax updated successfully', updateTex);
  }

  async find() {
    const tex = await this.texModel.findOne({}).select('-__v');

    return ApiResponse(200, 'Tax found successfully', tex);
  }

  async reSet() {
    await this.texModel.findOneAndUpdate({}, { taxPrice: 0, shippingPrice: 0 });
    return ApiResponse(200, 'Tax reset successfully');
  }
}
/*
tex table:
{ taxPrice: 3, shippingPrice: 2 }
*/
