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
import { BrandService } from './brand.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { Throttle } from '@nestjs/throttler';
import { Roles } from 'src/user/decorator/Roles.decorator';
import { AuthGuard } from 'src/user/guard/Auth.guard';

@Controller('v1/brand')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  //  @docs   Admin Can create a new Brand
  //  @Route  POST /api/v1/brand
  //  @access Private [Amdin]
  @Post()
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  create(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    createBrandDto: CreateBrandDto,
  ) {
    return this.brandService.create(createBrandDto);
  }

  //  @docs   Any User Can get all Brands
  //  @Route  GET /api/v1/brand
  //  @access Public
  @Get()
  @Throttle({ loose: { ttl: 60000, limit: 30 } })
  findAll(@Query() query) {
    return this.brandService.findAll(query);
  }

  //  @docs   Admin Can get all deleted Brands
  //  @Route  GET /api/v1/brand/deleted
  //  @access Private [Admin]
  @Get('deleted')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  findAllDeleted(@Query() query) {
    return this.brandService.findAllDeleted(query);
  }

  //  @docs   Any User Can get single Brand
  //  @Route  GET /api/v1/brand/:id
  //  @access Public
  @Get(':id')
  @Throttle({ loose: { ttl: 60000, limit: 30 } })
  findOne(@Param('id') id: string) {
    return this.brandService.findOne(id);
  }

  //  @docs   Admin can update a Brand
  //  @Route  PATCH /api/v1/brand
  //  @access Private [admin]
  @Patch(':id')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  update(
    @Param('id') id: string,
    @Body(new ValidationPipe({ forbidNonWhitelisted: true }))
    updateBrandDto: UpdateBrandDto,
  ) {
    return this.brandService.update(id, updateBrandDto);
  }

  //  @docs   Admin can delete a Brand (soft delete)
  //  @Route  DELETE /api/v1/brand/:id
  //  @access Private [Admin]
  @Delete(':id')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  remove(@Param('id') id: string) {
    return this.brandService.remove(id);
  }

  //  @docs   Admin Can restore a deleted Brand
  //  @Route  PATCH /api/v1/brand/:id/restore
  //  @access Private [Admin]
  @Patch(':id/restore')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  restore(@Param('id') id: string) {
    return this.brandService.restore(id);
  }
}
