import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UpdateRequestProductDto } from './dto/update-request-product.dto';
import { InjectModel } from '@nestjs/mongoose';
import { RequestProduct } from './request-product.schema';
import { Model } from 'mongoose';
import { CreateRequestProductDto } from './dto/create-request-product.dto';
import { ApiResponse } from 'src/common/helpers/api-response.helper';
import { parsePagination } from 'src/common/helpers/pagination.helper';

interface NewUpdateRequestProductDto extends UpdateRequestProductDto {
  user: string;
}
interface NewCreateRequestProductDto extends CreateRequestProductDto {
  user: string;
}

@Injectable()
export class RequestProductService {
  constructor(
    @InjectModel(RequestProduct.name)
    private readonly requestProductModel: Model<RequestProduct>,
  ) {}
  async create(createRequestProductDto: NewCreateRequestProductDto) {
    const reqProduct = await this.requestProductModel.findOne({
      titleNeed: createRequestProductDto.titleNeed,
      user: createRequestProductDto.user,
    });
    if (reqProduct) {
      throw new ConflictException('Request product already exists');
    }

    const newRequestProduct = await (
      await this.requestProductModel.create(createRequestProductDto)
    ).populate('user', '-password -__v -role');

    return ApiResponse(200, 'Request Product created successfully', newRequestProduct);
  }

  async findAll(query: any) {
    const { limit, skip, sort, keyword } = parsePagination(query);
    const filter: any = {};
    if (keyword) {
      filter.titleNeed = { $regex: keyword, $options: 'i' };
    }
    const requestProduct = await this.requestProductModel
      .find(filter)
      .select('-__v')
      .populate('user', '-password -__v -role')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: sort });
    return ApiResponse(200, 'Request Product found', requestProduct);
  }

  async findOne(id: string, req: any) {
    const requestProduct = await this.requestProductModel
      .findById(id)
      .select('-__v')
      .populate('user', '-password -__v -role');
    if (!requestProduct) {
      throw new NotFoundException('Not Found Request Product');
    }
    if (
      req.user._id.toString() !== requestProduct.user._id.toString() &&
      req.user.role.toLowerCase() !== 'admin'
    ) {
      throw new UnauthorizedException();
    }

    return ApiResponse(200, 'Request Product found', requestProduct);
  }

  async update(
    id: string,
    updateRequestProductDto: NewUpdateRequestProductDto,
  ) {
    const requestProduct = await this.requestProductModel
      .findById(id)
      .select('-__v')
      .populate('user', '-password -__v -role');
    if (!requestProduct) {
      throw new NotFoundException('Not Found Request Product');
    }
    if (
      updateRequestProductDto.user.toString() !==
      requestProduct.user._id.toString()
    ) {
      throw new UnauthorizedException();
    }

    const updatedRequestProduct =
      await this.requestProductModel.findByIdAndUpdate(
        id,
        updateRequestProductDto,
        { new: true },
      );

    return ApiResponse(200, 'Request Product updated successfully', updatedRequestProduct);
  }

  async remove(requestProduct_id: string, user_id: string) {
    const requestProduct = await this.requestProductModel
      .findById(requestProduct_id)
      .select('-__v')
      .populate('user', '-password -__v -role');
    if (!requestProduct) {
      throw new NotFoundException('Request product not found');
    }
    if (user_id.toString() !== requestProduct.user._id.toString()) {
      throw new UnauthorizedException();
    }

    await this.requestProductModel.findByIdAndDelete(requestProduct_id);
    return ApiResponse(200, 'Request Product deleted successfully');
  }
}
