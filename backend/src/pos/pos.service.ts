import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sale } from './sale.entity';
import { SaleItem } from './sale-item.entity';
import { InventoryService } from '../inventory/inventory.service';

@Injectable()
export class PosService {
  constructor(
    @InjectRepository(Sale)
    private saleRepo: Repository<Sale>,
    @InjectRepository(SaleItem)
    private itemRepo: Repository<SaleItem>,
    private inventoryService: InventoryService,
  ) {}

  async createSale(data: {
    customerId?: string;
    warehouseId?: string;
    items: { productId: string; quantity: number; unitPrice: number }[];
  }) {
    const items = data.items.map((i) => ({
      productId: i.productId,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      total: i.quantity * i.unitPrice,
    }));
    const subtotal = items.reduce((s, i) => s + i.total, 0);
    const tax = subtotal * 0.16;
    const total = subtotal + tax;

    const sale = this.saleRepo.create({
      customerId: data.customerId,
      warehouseId: data.warehouseId,
      subtotal,
      tax,
      total,
    });
    const savedSale = await this.saleRepo.save(sale);

    const saleItems = items.map((i) =>
      this.itemRepo.create({
        saleId: savedSale.id,
        productId: i.productId,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
        total: i.total,
      }),
    );
    await this.itemRepo.save(saleItems);

    if (data.warehouseId) {
      for (const it of data.items) {
        const inv = await this.inventoryService.findAll();
        const match = inv.find(
          (i) =>
            i.productId === it.productId && i.warehouseId === data.warehouseId,
        );
        if (match) await this.inventoryService.adjust(match.id, -it.quantity);
      }
    }

    return this.saleRepo.findOne({
      where: { id: savedSale.id },
      relations: ['items', 'items.product'],
    });
  }

  findAll() {
    return this.saleRepo.find({
      relations: ['items', 'items.product'],
      order: { createdAt: 'DESC' },
    });
  }

  findOne(id: string) {
    return this.saleRepo.findOne({
      where: { id },
      relations: ['items', 'items.product'],
    });
  }
}
