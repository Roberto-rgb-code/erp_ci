import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory } from './inventory.entity';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private repo: Repository<Inventory>,
  ) {}

  findAll() {
    return this.repo.find({
      relations: ['product', 'warehouse'],
      order: { updatedAt: 'DESC' },
    });
  }

  findByWarehouse(warehouseId: string) {
    return this.repo.find({
      where: { warehouseId },
      relations: ['product', 'warehouse'],
    });
  }

  findOne(id: string) {
    return this.repo.findOne({
      where: { id },
      relations: ['product', 'warehouse'],
    });
  }

  upsert(productId: string, warehouseId: string, quantity: number, minStock = 0) {
    return this.repo.upsert(
      { productId, warehouseId, quantity, minStock },
      { conflictPaths: ['productId', 'warehouseId'] },
    );
  }

  updateQuantity(id: string, quantity: number) {
    return this.repo.update(id, { quantity }).then(() => this.findOne(id));
  }

  adjust(id: string, delta: number) {
    return this.repo
      .findOne({ where: { id } })
      .then((inv) => {
        if (!inv) throw new Error('Inventory not found');
        const newQty = Math.max(0, inv.quantity + delta);
        return this.repo.update(id, { quantity: newQty });
      })
      .then(() => this.findOne(id));
  }
}
