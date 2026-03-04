import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ProductsModule } from './products/products.module';
import { WarehousesModule } from './warehouses/warehouses.module';
import { InventoryModule } from './inventory/inventory.module';
import { CustomersModule } from './customers/customers.module';
import { PayrollModule } from './payroll/payroll.module';
import { PosModule } from './pos/pos.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot(
      process.env.DATABASE_URL
        ? { type: 'postgres', url: process.env.DATABASE_URL, autoLoadEntities: true, synchronize: false }
        : {
            type: 'postgres',
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            username: process.env.DB_USER || 'erp_user',
            password: process.env.DB_PASSWORD || 'erp_secret',
            database: process.env.DB_NAME || 'erp_db',
            autoLoadEntities: true,
            synchronize: false,
          },
    ),
    ProductsModule,
    WarehousesModule,
    InventoryModule,
    CustomersModule,
    PayrollModule,
    PosModule,
  ],
})
export class AppModule {}
