import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ValidationPipe,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Roles } from 'src/user/decorator/Roles.decorator';
import { AuthGuard } from 'src/user/guard/Auth.guard';

@Controller('v1/product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}
  //  @docs   Admin Can Create a Product
  //  @Route  POST /api/v1/product
  //  @access Private [Admin]
  @Post()
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  create(
    @Body(new ValidationPipe({ forbidNonWhitelisted: true, whitelist: true }))
    createProductDto: CreateProductDto,
  ) {
    return this.productService.create(createProductDto);
  }

  //  @docs   Any User Can Get Products
  //  @Route  GET /api/v1/product
  //  @access Public
  @Get()
  @Throttle({ loose: { ttl: 60000, limit: 30 } })
  findAll(@Query() query) {
    return this.productService.findAll(query);
  }
  //  @docs   Admin Can get all deleted Products
  //  @Route  GET /api/v1/product/deleted
  //  @access Private [Admin]
  @Get('deleted')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  findAllDeleted(@Query() query) {
    return this.productService.findAllDeleted(query);
  }

  //  @docs   Any User Can Get Product
  //  @Route  GET /api/v1/product/:id
  //  @access Public
  @Get(':id')
  @Throttle({ loose: { ttl: 60000, limit: 30 } })
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  //  @docs   Admin Can Update a Product
  //  @Route  PATCH /api/v1/product
  //  @access Private [Admin]
  @Patch(':id')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  update(
    @Param('id') id: string,
    @Body(new ValidationPipe({ forbidNonWhitelisted: true, whitelist: true }))
    updateProductDto: UpdateProductDto,
  ) {
    return this.productService.update(id, updateProductDto);
  }

  //  @docs   Admin Can Delete a Product (soft delete)
  //  @Route  DELETE /api/v1/product/:id
  //  @access Private [Admin]
  @Delete(':id')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }

  //  @docs   Admin Can restore a deleted Product
  //  @Route  PATCH /api/v1/product/:id/restore
  //  @access Private [Admin]
  @Patch(':id/restore')
  @Roles(['admin'])
  @UseGuards(AuthGuard)
  restore(@Param('id') id: string) {
    return this.productService.restore(id);
  }
}
