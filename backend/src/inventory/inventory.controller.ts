import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { InventoryService } from './inventory.service';

@Controller('inventory')
export class InventoryController {
  constructor(private readonly service: InventoryService) {}

  @Get()
  findAll(@Query('warehouseId') warehouseId?: string) {
    if (warehouseId) return this.service.findByWarehouse(warehouseId);
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  upsert(
    @Body()
    body: {
      productId: string;
      warehouseId: string;
      quantity?: number;
      minStock?: number;
    },
  ) {
    return this.service.upsert(
      body.productId,
      body.warehouseId,
      body.quantity ?? 0,
      body.minStock ?? 0,
    );
  }

  @Put(':id/adjust')
  adjust(@Param('id') id: string, @Body('delta') delta: number) {
    return this.service.adjust(id, delta);
  }

  @Put(':id')
  updateQuantity(@Param('id') id: string, @Body('quantity') quantity: number) {
    return this.service.updateQuantity(id, quantity);
  }
}
