import { useEffect, useState } from 'react';
import {
  Package,
  Users,
  Warehouse,
  ShoppingCart,
  AlertCircle,
} from 'lucide-react';
import { productsApi, customersApi, warehousesApi, posApi } from '../api';

const StatCard = ({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: typeof Package;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) => (
  <div
    className={`rounded-xl border p-5 shadow-sm transition-shadow hover:shadow-md ${color}`}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium text-surface-600">{label}</p>
        <p className="mt-1 text-2xl font-semibold text-surface-900">{value}</p>
        {sub && <p className="mt-1 text-xs text-surface-500">{sub}</p>}
      </div>
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white/60">
        <Icon className="h-6 w-6 text-surface-700" />
      </div>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState({
    products: 0,
    customers: 0,
    warehouses: 0,
    sales: 0,
  });

  useEffect(() => {
    Promise.all([
      productsApi.list(),
      customersApi.list(),
      warehousesApi.list(),
      posApi.sales.list(),
    ]).then(([products, customers, warehouses, sales]) => {
      setStats({
        products: (products as unknown[]).length,
        customers: (customers as unknown[]).length,
        warehouses: (warehouses as unknown[]).length,
        sales: (sales as unknown[]).length,
      });
    });
  }, []);

  return (
    <div className="animate-fade-in p-8">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold text-surface-900">Dashboard</h1>
        <p className="mt-1 text-surface-600">
          Resumen general de tu ERP
        </p>
      </header>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Package}
          label="Productos"
          value={stats.products}
          color="border-primary-200 bg-primary-50/50"
        />
        <StatCard
          icon={Users}
          label="Clientes"
          value={stats.customers}
          color="border-emerald-200 bg-emerald-50/50"
        />
        <StatCard
          icon={Warehouse}
          label="Almacenes"
          value={stats.warehouses}
          color="border-amber-200 bg-amber-50/50"
        />
        <StatCard
          icon={ShoppingCart}
          label="Ventas"
          value={stats.sales}
          sub="Total de transacciones"
          color="border-violet-200 bg-violet-50/50"
        />
      </div>
      <div className="mt-8 flex items-start gap-4 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
        <AlertCircle className="h-6 w-6 shrink-0 text-amber-600" />
        <div>
          <h3 className="font-medium text-amber-900">Próximos pasos</h3>
          <p className="mt-1 text-sm text-amber-800">
            Configura almacenes y productos para comenzar a usar el inventario.
            Luego crea clientes y empleados para el punto de venta y las nóminas.
          </p>
        </div>
      </div>
    </div>
  );
}
