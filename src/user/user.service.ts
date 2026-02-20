import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './user.schema';
import { Model } from 'mongoose';
// import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { I18nContext } from 'nestjs-i18n';
import { ApiResponse } from 'src/common/helpers/api-response.helper';
import { escapeRegex } from 'src/common/helpers/escape-regex.helper';
const saltOrRounds = 10;

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    // private jwtService: JwtService,
  ) {}
  async create(
    createUserDto: CreateUserDto,
    i18n: I18nContext,
  ) {
    // bussiness logic
    // name, email, password
    const ifUserExist = await this.userModel.findOne({
      email: createUserDto.email,
    });
    // If User Exist
    if (ifUserExist) {
      throw new ConflictException(
        await i18n.t('service.ALREADY_EXIST', {
          args: { module_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    // Create New User
    const password = await bcrypt.hash(createUserDto.password, saltOrRounds);
    const user = {
      password,
      role: createUserDto.role ?? 'user',
      active: true,
    };
    const newUser = await this.userModel.create({ ...createUserDto, ...user });
    return ApiResponse(200, await i18n.t('service.CREATED_SUCCESS', { args: { module_name: i18n.lang === 'en' ? 'User' : 'المستخدم' } }), newUser);
  }

  // Pagination
  async findAll(query, i18n: I18nContext) {
    const {
      _limit = 1000_000_000,
      skip = 0,
      sort = 'asc',
      name,
      email,
      role,
    } = query;

    if (Number.isNaN(Number(+_limit))) {
      throw new BadRequestException(
        await i18n.t('service.INVALID', { args: { invalid_name: 'limit' } }),
      );
    }

    if (Number.isNaN(Number(+skip))) {
      throw new BadRequestException(
        await i18n.t('service.INVALID', { args: { invalid_name: 'skip' } }),
      );
    }

    if (!['asc', 'desc'].includes(sort)) {
      throw new BadRequestException(
        await i18n.t('service.INVALID', { args: { invalid_name: 'sort' } }),
      );
    }

    // or=> whare by all keyword, RegExp=> whare by any keyword
    const users = await this.userModel
      .find()
      .skip(skip)
      .limit(_limit)
      .where('name', new RegExp(escapeRegex(name || ''), 'i'))
      .where('email', new RegExp(escapeRegex(email || ''), 'i'))
      .where('role', new RegExp(escapeRegex(role || ''), 'i'))
      .sort({ name: sort })
      .select('-password -__v')
      .exec();
    return ApiResponse(200, await i18n.t('service.FOUND_SUCCESS', { args: { found_name: i18n.lang === 'en' ? 'Users' : 'المستخدمين' } }), users);
  }

  async findOne(
    id: string,
    i18n: I18nContext,
  ) {
    const user = await this.userModel.findById(id).select('-password -__v');
    if (!user) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    return ApiResponse(200, await i18n.t('service.FOUND_SUCCESS', { args: { found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' } }), user);
  }

  async update(
    id: string,
    updateUserDto: UpdateUserDto,
    i18n: I18nContext,
  ) {
    const userExist = await this.userModel
      .findById(id)
      .select('-password -__v');
    if (!userExist) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    let user = {
      ...updateUserDto,
    };
    // update User
    if (updateUserDto.password) {
      const password = await bcrypt.hash(updateUserDto.password, saltOrRounds);
      user = {
        ...user,
        password,
      };
    }
    return ApiResponse(200, await i18n.t('service.UPDATED_SUCCESS', { args: { updated_name: i18n.lang === 'en' ? 'User' : 'المستخدم' } }), await this.userModel.findByIdAndUpdate(id, user, { new: true }));
  }

  async remove(
    id: string,
    i18n: I18nContext,
  ) {
    const user = await this.userModel.findById(id).select('-password -__v');
    if (!user) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    await this.userModel.findByIdAndDelete(id);
    return ApiResponse(200, await i18n.t('service.DELETED_SUCCESS', { args: { deleted_name: i18n.lang === 'en' ? 'User' : 'المستخدم' } }));
  }

  // ===================== For User =====================
  // User Can Get Data
  async getMe(payload, i18n: I18nContext) {
    if (!payload._id) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }

    const user = await this.userModel
      .findById(payload._id)
      .select('-password -__v');
    if (!user) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    return ApiResponse(200, await i18n.t('service.FOUND_SUCCESS', { args: { found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' } }), user);
  }
  // User Can Update Data
  async updateMe(payload, updateUserDto: UpdateUserDto, i18n: I18nContext) {
    if (!payload._id) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    const user = await this.userModel
      .findById(payload._id)
      .select('-password -__v');
    if (!user) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    return ApiResponse(200, await i18n.t('service.UPDATED_SUCCESS', { args: { updated_name: i18n.lang === 'en' ? 'User' : 'المستخدم' } }), await this.userModel.findByIdAndUpdate(payload._id, updateUserDto, { new: true }).select('-password -__v'));
  }
  // User Can unActive Account
  async deleteMe(payload, i18n: I18nContext) {
    if (!payload._id) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    const user = await this.userModel
      .findById(payload._id)
      .select('-password -__v');
    if (!user) {
      throw new NotFoundException(
        await i18n.t('service.NOT_FOUND', {
          args: { not_found_name: i18n.lang === 'en' ? 'User' : 'المستخدم' },
        }),
      );
    }
    await this.userModel.findByIdAndUpdate(payload._id, { active: false });
    return ApiResponse(200, await i18n.t('service.DELETED_SUCCESS', { args: { deleted_name: i18n.lang === 'en' ? 'User' : 'المستخدم' } }));
  }
}
