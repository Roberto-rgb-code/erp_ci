import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { PosService } from './pos.service';

@Controller('pos')
export class PosController {
  constructor(private readonly service: PosService) {}

  @Post('sales')
  createSale(
    @Body()
    body: {
      customerId?: string;
      warehouseId?: string;
      items: { productId: string; quantity: number; unitPrice: number }[];
    },
  ) {
    return this.service.createSale(body);
  }

  @Get('sales')
  findAll() {
    return this.service.findAll();
  }

  @Get('sales/:id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
