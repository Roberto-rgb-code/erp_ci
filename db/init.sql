-- ERP Database: schema + seed data
-- Runs on first PostgreSQL startup

-- Asegurar contraseña del usuario (para pgAdmin Docker y local)
ALTER USER erp_user WITH PASSWORD 'erp_secret';

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(12,2) NOT NULL,
  cost DECIMAL(12,2) DEFAULT 0,
  unit VARCHAR(255) DEFAULT 'unit',
  active BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- Warehouses
CREATE TABLE IF NOT EXISTS warehouses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  code VARCHAR(255),
  address VARCHAR(255),
  active BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- Customers
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(255),
  address VARCHAR(255),
  "taxId" VARCHAR(255),
  active BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- Employees
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  position VARCHAR(255),
  salary DECIMAL(12,2) NOT NULL,
  "hireDate" DATE,
  active BOOLEAN DEFAULT true,
  "createdAt" TIMESTAMP DEFAULT NOW(),
  "updatedAt" TIMESTAMP DEFAULT NOW()
);

-- Inventory
CREATE TABLE IF NOT EXISTS inventory (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "productId" UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  "warehouseId" UUID NOT NULL REFERENCES warehouses(id) ON DELETE CASCADE,
  quantity INT DEFAULT 0,
  "minStock" INT DEFAULT 0,
  "updatedAt" TIMESTAMP DEFAULT NOW(),
  UNIQUE("productId", "warehouseId")
);

-- Payrolls
CREATE TABLE IF NOT EXISTS payrolls (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "employeeId" UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  "periodMonth" INT NOT NULL,
  "periodYear" INT NOT NULL,
  "baseSalary" DECIMAL(12,2) NOT NULL,
  bonuses DECIMAL(12,2) DEFAULT 0,
  deductions DECIMAL(12,2) DEFAULT 0,
  "netPay" DECIMAL(12,2) NOT NULL,
  status VARCHAR(255) DEFAULT 'pending',
  "createdAt" TIMESTAMP DEFAULT NOW()
);

-- Sales
CREATE TABLE IF NOT EXISTS sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "customerId" UUID REFERENCES customers(id),
  "warehouseId" UUID REFERENCES warehouses(id),
  subtotal DECIMAL(12,2) NOT NULL,
  tax DECIMAL(12,2) DEFAULT 0,
  total DECIMAL(12,2) NOT NULL,
  status VARCHAR(255) DEFAULT 'completed',
  "createdAt" TIMESTAMP DEFAULT NOW()
);

-- Sale items
CREATE TABLE IF NOT EXISTS sale_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  "saleId" UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
  "productId" UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity INT NOT NULL,
  "unitPrice" DECIMAL(12,2) NOT NULL,
  total DECIMAL(12,2) NOT NULL
);

-- ============ SEED DATA ============

-- Products
INSERT INTO products (id, name, sku, description, price, cost, unit) VALUES
  ('a1b2c3d4-0001-4000-8000-000000000001', 'Laptop HP 15', 'LAP-HP15', 'Laptop 15" 8GB RAM', 8999.00, 6500.00, 'unit'),
  ('a1b2c3d4-0001-4000-8000-000000000002', 'Mouse inalámbrico', 'MOU-LOGI-01', 'Mouse ergonómico', 299.00, 120.00, 'unit'),
  ('a1b2c3d4-0001-4000-8000-000000000003', 'Teclado mecánico', 'TEC-MECH-01', 'Teclado RGB switches azules', 1299.00, 650.00, 'unit'),
  ('a1b2c3d4-0001-4000-8000-000000000004', 'Monitor 24"', 'MON-24-FHD', 'Monitor Full HD LED', 2499.00, 1800.00, 'unit'),
  ('a1b2c3d4-0001-4000-8000-000000000005', 'Webcam HD', 'WEB-HD-01', 'Webcam 1080p', 599.00, 280.00, 'unit')
ON CONFLICT DO NOTHING;

-- Warehouses
INSERT INTO warehouses (id, name, code, address) VALUES
  ('b2c3d4e5-0001-4000-8000-000000000001', 'Almacén Central', 'ALM-CEN', 'Av. Principal 123'),
  ('b2c3d4e5-0001-4000-8000-000000000002', 'Almacén Sucursal Norte', 'ALM-NOR', 'Calle Norte 456')
ON CONFLICT DO NOTHING;

-- Customers
INSERT INTO customers (id, name, email, phone, address, "taxId") VALUES
  ('c3d4e5f6-0001-4000-8000-000000000001', 'María García', 'maria@email.com', '555-0101', 'Calle Juárez 10', 'GAMM800101XXX'),
  ('c3d4e5f6-0001-4000-8000-000000000002', 'Carlos López', 'carlos@empresa.com', '555-0202', 'Av. Reforma 200', 'LOCC850315YYY'),
  ('c3d4e5f6-0001-4000-8000-000000000003', 'Ana Martínez', 'ana.m@email.com', '555-0303', NULL, NULL)
ON CONFLICT DO NOTHING;

-- Employees
INSERT INTO employees (id, name, email, position, salary, "hireDate") VALUES
  ('d4e5f6a7-0001-4000-8000-000000000001', 'Roberto Sánchez', 'roberto@empresa.com', 'Gerente', 25000.00, '2022-01-15'),
  ('d4e5f6a7-0001-4000-8000-000000000002', 'Laura Pérez', 'laura@empresa.com', 'Vendedora', 12000.00, '2023-06-01')
ON CONFLICT DO NOTHING;

-- Inventory (productId, warehouseId, quantity, minStock)
INSERT INTO inventory ("productId", "warehouseId", quantity, "minStock") VALUES
  ('a1b2c3d4-0001-4000-8000-000000000001', 'b2c3d4e5-0001-4000-8000-000000000001', 15, 5),
  ('a1b2c3d4-0001-4000-8000-000000000002', 'b2c3d4e5-0001-4000-8000-000000000001', 50, 20),
  ('a1b2c3d4-0001-4000-8000-000000000003', 'b2c3d4e5-0001-4000-8000-000000000001', 25, 10),
  ('a1b2c3d4-0001-4000-8000-000000000004', 'b2c3d4e5-0001-4000-8000-000000000001', 10, 3),
  ('a1b2c3d4-0001-4000-8000-000000000005', 'b2c3d4e5-0001-4000-8000-000000000001', 30, 10),
  ('a1b2c3d4-0001-4000-8000-000000000001', 'b2c3d4e5-0001-4000-8000-000000000002', 8, 3),
  ('a1b2c3d4-0001-4000-8000-000000000002', 'b2c3d4e5-0001-4000-8000-000000000002', 20, 8)
ON CONFLICT DO NOTHING;

-- Payrolls
INSERT INTO payrolls ("employeeId", "periodMonth", "periodYear", "baseSalary", bonuses, deductions, "netPay", status) VALUES
  ('d4e5f6a7-0001-4000-8000-000000000001', 2, 2025, 25000.00, 2000.00, 3500.00, 23500.00, 'paid'),
  ('d4e5f6a7-0001-4000-8000-000000000002', 2, 2025, 12000.00, 500.00, 1200.00, 11300.00, 'paid')
ON CONFLICT DO NOTHING;

-- Sales + Sale items
INSERT INTO sales (id, "customerId", "warehouseId", subtotal, tax, total, status) VALUES
  ('e5f6a7b8-0001-4000-8000-000000000001', 'c3d4e5f6-0001-4000-8000-000000000001', 'b2c3d4e5-0001-4000-8000-000000000001', 10896.00, 1743.36, 12639.36, 'completed');
INSERT INTO sale_items ("saleId", "productId", quantity, "unitPrice", total) VALUES
  ('e5f6a7b8-0001-4000-8000-000000000001', 'a1b2c3d4-0001-4000-8000-000000000001', 1, 8999.00, 8999.00),
  ('e5f6a7b8-0001-4000-8000-000000000001', 'a1b2c3d4-0001-4000-8000-000000000002', 2, 299.00, 598.00),
  ('e5f6a7b8-0001-4000-8000-000000000001', 'a1b2c3d4-0001-4000-8000-000000000003', 1, 1299.00, 1299.00);
