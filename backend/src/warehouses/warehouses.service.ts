import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Warehouse } from './warehouse.entity';

@Injectable()
export class WarehousesService {
  constructor(
    @InjectRepository(Warehouse)
    private repo: Repository<Warehouse>,
  ) {}

  findAll() {
    return this.repo.find({ order: { name: 'ASC' } });
  }

  findOne(id: string) {
    return this.repo.findOne({ where: { id } });
  }

  create(data: Partial<Warehouse>) {
    const wh = this.repo.create(data);
    return this.repo.save(wh);
  }

  update(id: string, data: Partial<Warehouse>) {
    return this.repo.update(id, data as object).then(() => this.findOne(id));
  }

  remove(id: string) {
    return this.repo.delete(id);
  }
}
