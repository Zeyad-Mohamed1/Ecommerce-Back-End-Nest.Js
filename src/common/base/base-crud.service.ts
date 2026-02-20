import { ConflictException, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { ApiResponse } from '../helpers/api-response.helper';
import { parsePagination } from '../helpers/pagination.helper';
import { escapeRegex } from '../helpers/escape-regex.helper';

export interface BaseCrudOptions {
  /** Fields to populate in queries (e.g., 'category', 'category brand') */
  populateFields?: string;
  /** Fields to select/exclude when populating (e.g., '-_id -__v') */
  populateSelect?: string;
  /** When true, remove() marks as deleted instead of hard-deleting */
  softDelete?: boolean;
}

export abstract class BaseCrudService<T> {
  protected readonly options: BaseCrudOptions;

  constructor(
    protected readonly model: Model<T>,
    protected readonly entityName: string,
    options?: BaseCrudOptions,
  ) {
    this.options = options || {};
  }

  async create(createDto: any) {
    const existing = await this.model.findOne({
      name: (createDto as any).name,
    });
    if (existing) {
      throw new ConflictException(`${this.entityName} already exists`);
    }

    const created = await this.model.create(createDto);
    if (this.options.populateFields) {
      await (created as any).populate(
        this.options.populateFields,
        this.options.populateSelect,
      );
    }
    return ApiResponse(200, `${this.entityName} created successfully`, created);
  }

  async findAll(query: any) {
    const { limit, skip, sort, keyword } = parsePagination(query);
    const filter: any = {};
    if (this.options.softDelete) {
      filter.isDeleted = { $ne: true };
    }
    if (keyword) {
      filter.name = { $regex: escapeRegex(keyword), $options: 'i' };
    }
    let queryBuilder = this.model
      .find(filter)
      .select('-__v')
      .skip(skip)
      .limit(limit)
      .sort({ name: sort });

    if (this.options.populateFields) {
      queryBuilder = queryBuilder.populate(
        this.options.populateFields,
        this.options.populateSelect,
      );
    }

    const items = await queryBuilder;
    return ApiResponse(200, `${this.entityName}s found`, items);
  }

  async findOne(id: string) {
    let queryBuilder = this.model.findById(id).select('-__v');
    if (this.options.populateFields) {
      queryBuilder = queryBuilder.populate(
        this.options.populateFields,
        this.options.populateSelect,
      );
    }
    const item = await queryBuilder;
    if (!item || (this.options.softDelete && (item as any).isDeleted)) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    return ApiResponse(200, `${this.entityName} found`, item);
  }

  async update(id: string, updateDto: any) {
    const item = await this.model.findById(id).select('-__v');
    if (!item || (this.options.softDelete && (item as any).isDeleted)) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    let queryBuilder = this.model.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).select('-__v');
    if (this.options.populateFields) {
      queryBuilder = queryBuilder.populate(
        this.options.populateFields,
        this.options.populateSelect,
      );
    }
    const updated = await queryBuilder;
    return ApiResponse(200, `${this.entityName} updated successfully`, updated);
  }

  async remove(id: string) {
    const item = await this.model.findById(id).select('-__v');
    if (!item || (this.options.softDelete && (item as any).isDeleted)) {
      throw new NotFoundException(`${this.entityName} not found`);
    }

    if (this.options.softDelete) {
      await this.model.findByIdAndUpdate(id, {
        isDeleted: true,
        deletedAt: new Date(),
      });
    } else {
      await this.model.findByIdAndDelete(id);
    }

    return ApiResponse(200, `${this.entityName} deleted successfully`);
  }

  async restore(id: string) {
    if (!this.options.softDelete) {
      throw new NotFoundException(`${this.entityName} does not support restore`);
    }
    const item = await this.model.findById(id);
    if (!item) {
      throw new NotFoundException(`${this.entityName} not found`);
    }
    if (!(item as any).isDeleted) {
      throw new ConflictException(`${this.entityName} is not deleted`);
    }
    const restored = await this.model
      .findByIdAndUpdate(id, { isDeleted: false, deletedAt: null }, { new: true })
      .select('-__v');
    return ApiResponse(200, `${this.entityName} restored successfully`, restored);
  }

  async findAllDeleted(query: any) {
    if (!this.options.softDelete) {
      throw new NotFoundException(`${this.entityName} does not support this operation`);
    }
    const { limit, skip, sort, keyword } = parsePagination(query);
    const filter: any = { isDeleted: true };
    if (keyword) {
      filter.name = { $regex: escapeRegex(keyword), $options: 'i' };
    }
    let queryBuilder = this.model
      .find(filter)
      .select('-__v')
      .skip(skip)
      .limit(limit)
      .sort({ deletedAt: sort === 'asc' ? -1 : 1 });

    if (this.options.populateFields) {
      queryBuilder = queryBuilder.populate(
        this.options.populateFields,
        this.options.populateSelect,
      );
    }

    const items = await queryBuilder;
    return ApiResponse(200, `Deleted ${this.entityName}s found`, items);
  }
}
