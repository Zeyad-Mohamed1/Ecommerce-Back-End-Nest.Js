import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ValidationPipe,
  UseGuards,
  Query,
} from '@nestjs/common';
import { SubCategoryService } from './sub-category.service';
import { SubCreateCategoryDto } from './dto/create-sub-category.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-category.dto';
import { AuthGuard } from 'src/user/guard/Auth.guard';
import { Roles } from 'src/user/decorator/Roles.decorator';

@Controller('v1/sub-category')
export class SubCategoryController {
  constructor(private readonly subCategoryService: SubCategoryService) {}

  //  @docs   Admin Can create a new sub category
  //  @Route  POST /api/v1/sub-category
  //  @access Private [Amdin]
  @Post()
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  create(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    subCreateCategoryDto: SubCreateCategoryDto,
  ) {
    return this.subCategoryService.create(subCreateCategoryDto);
  }

  //  @docs   Any User Can get sub categorys
  //  @Route  GET /api/v1/sub-category
  //  @access Public
  @Get()
  findAll(@Query() query) {
    return this.subCategoryService.findAll(query);
  }

  //  @docs   Admin Can get all deleted sub categories
  //  @Route  GET /api/v1/sub-category/deleted
  //  @access Private [Admin]
  @Get('deleted')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  findAllDeleted(@Query() query) {
    return this.subCategoryService.findAllDeleted(query);
  }

  //  @docs   Any User Can get any sub category
  //  @Route  GET /api/v1/sub-category/:id
  //  @access Public
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.subCategoryService.findOne(id);
  }

  //  @docs   Admin Can update any sub category
  //  @Route  UPDATE /api/v1/sub-category/:id
  //  @access Private [Amdin]
  @Patch(':id')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  update(
    @Param('id') id: string,
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    UpdateSubCategoryDto: UpdateSubCategoryDto,
  ) {
    return this.subCategoryService.update(id, UpdateSubCategoryDto);
  }

  //  @docs   Admin Can delete any sub category (soft delete)
  //  @Route  DELETE /api/v1/sub-category/:id
  //  @access Private [Admin]
  @Delete(':id')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  remove(@Param('id') id: string) {
    return this.subCategoryService.remove(id);
  }

  //  @docs   Admin Can restore a deleted sub category
  //  @Route  PATCH /api/v1/sub-category/:id/restore
  //  @access Private [Admin]
  @Patch(':id/restore')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  restore(@Param('id') id: string) {
    return this.subCategoryService.restore(id);
  }
}
