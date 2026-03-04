import { useEffect, useState } from 'react';
import { ClipboardList, AlertTriangle, Plus } from 'lucide-react';
import { inventoryApi, warehousesApi, productsApi } from '../api';

type Inv = {
  id: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  minStock: number;
  product?: { name: string; sku: string };
  warehouse?: { name: string };
};

export default function Inventory() {
  const [items, setItems] = useState<Inv[]>([]);
  const [warehouses, setWarehouses] = useState<Array<{ id: string; name: string }>>([]);
  const [warehouseId, setWarehouseId] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [products, setProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [form, setForm] = useState({ productId: '', warehouseId: '', quantity: '0', minStock: '0' });

  const load = () => {
    setLoading(true);
    Promise.all([
      inventoryApi.list(warehouseId || undefined),
      warehousesApi.list(),
      productsApi.list(),
    ]).then(([inv, whs, prods]) => {
      setItems(inv as Inv[]);
      setWarehouses(whs as Array<{ id: string; name: string }>);
      setProducts(prods as Array<{ id: string; name: string }>);
      setLoading(false);
    });
  };

  useEffect(() => load(), [warehouseId]);

  const lowStock = items.filter((i) => i.minStock > 0 && i.quantity <= i.minStock);

  return (
    <div className="animate-fade-in p-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-surface-900">Inventario</h1>
          <p className="text-surface-600">Control de stock por almacén</p>
        </div>
        <div className="flex gap-2">
        <select
          value={warehouseId}
          onChange={(e) => setWarehouseId(e.target.value)}
          className="rounded-lg border border-surface-200 px-4 py-2 text-sm"
        >
          <option value="">Todos los almacenes</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>{w.name}</option>
          ))}
        </select>
        <button
          onClick={() => {
            setForm({
              productId: products[0]?.id || '',
              warehouseId: warehouses[0]?.id || '',
              quantity: '0',
              minStock: '0',
            });
            setModal(true);
          }}
          disabled={products.length === 0 || warehouses.length === 0}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white hover:bg-primary-700 disabled:opacity-50"
        >
          <Plus className="h-5 w-5" />
          Registrar stock
        </button>
      </div>
      </header>
      {lowStock.length > 0 && (
        <div className="mb-6 flex items-center gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle className="h-6 w-6 shrink-0 text-amber-600" />
          <div>
            <h3 className="font-medium text-amber-900">Stock bajo</h3>
            <p className="text-sm text-amber-800">
              {lowStock.length} producto(s) con stock por debajo del mínimo
            </p>
          </div>
        </div>
      )}
      <div className="rounded-xl border border-surface-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-surface-500">Cargando...</div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <ClipboardList className="mx-auto h-12 w-12 text-surface-300" />
            <p className="mt-2 text-surface-600">No hay inventario</p>
            <p className="text-sm text-surface-500">
              Crea productos y almacenes, luego asigna stock desde el inventario.
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200 bg-surface-50">
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Producto</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Almacén</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-surface-600">Cantidad</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-surface-600">Mínimo</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-surface-600">Estado</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => {
                const isLow = i.minStock > 0 && i.quantity <= i.minStock;
                return (
                  <tr key={i.id} className="border-b border-surface-100 hover:bg-surface-50/50">
                    <td className="px-6 py-4">
                      <p className="font-medium text-surface-900">{i.product?.name}</p>
                      <p className="text-xs text-surface-500">{i.product?.sku}</p>
                    </td>
                    <td className="px-6 py-4 text-surface-600">{i.warehouse?.name}</td>
                    <td className="px-6 py-4 text-right font-medium">{i.quantity}</td>
                    <td className="px-6 py-4 text-right text-surface-600">{i.minStock}</td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          isLow ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {isLow ? 'Bajo' : 'OK'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Registrar stock</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-surface-700">Producto</label>
                <select
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Almacén</label>
                <select
                  value={form.warehouseId}
                  onChange={(e) => setForm({ ...form, warehouseId: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Cantidad</label>
                <input
                  type="number"
                  min="0"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Stock mínimo</label>
                <input
                  type="number"
                  min="0"
                  value={form.minStock}
                  onChange={(e) => setForm({ ...form, minStock: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setModal(false)}
                className="rounded-lg border border-surface-200 px-4 py-2 text-sm font-medium hover:bg-surface-50"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  await inventoryApi.upsert({
                    productId: form.productId,
                    warehouseId: form.warehouseId,
                    quantity: parseInt(form.quantity) || 0,
                    minStock: parseInt(form.minStock) || 0,
                  });
                  setModal(false);
                  load();
                }}
                disabled={!form.productId || !form.warehouseId}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700 disabled:opacity-50"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
