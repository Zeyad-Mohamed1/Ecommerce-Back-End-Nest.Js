import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Suppliers } from './suppliers.schema';
import { Model } from 'mongoose';
import { BaseCrudService } from 'src/common/base/base-crud.service';

@Injectable()
export class SuppliersService extends BaseCrudService<Suppliers> {
  constructor(@InjectModel(Suppliers.name) suppliersModel: Model<Suppliers>) {
    super(suppliersModel, 'Supplier');
  }
}
