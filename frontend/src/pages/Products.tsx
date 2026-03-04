import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Package } from 'lucide-react';
import { productsApi } from '../api';

type Product = {
  id: string;
  name: string;
  sku: string;
  description?: string;
  price: number;
  cost: number;
  unit: string;
  active: boolean;
};

export default function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; product?: Product }>({ open: false });
  const [form, setForm] = useState({
    name: '',
    sku: '',
    description: '',
    price: '0',
    cost: '0',
    unit: 'unit',
    active: true,
  });

  const load = () => {
    setLoading(true);
    productsApi.list().then((p) => {
      setProducts(p as Product[]);
      setLoading(false);
    });
  };

  useEffect(() => load(), []);

  const openCreate = () => {
    setForm({
      name: '',
      sku: '',
      description: '',
      price: '0',
      cost: '0',
      unit: 'unit',
      active: true,
    });
    setModal({ open: true });
  };

  const openEdit = (p: Product) => {
    setForm({
      name: p.name,
      sku: p.sku,
      description: p.description || '',
      price: String(p.price),
      cost: String(p.cost),
      unit: p.unit || 'unit',
      active: p.active !== false,
    });
    setModal({ open: true, product: p });
  };

  const save = async () => {
    const payload = {
      name: form.name,
      sku: form.sku,
      description: form.description || null,
      price: parseFloat(form.price) || 0,
      cost: parseFloat(form.cost) || 0,
      unit: form.unit,
      active: form.active,
    };
    if (modal.product) {
      await productsApi.update(modal.product.id, payload);
    } else {
      await productsApi.create(payload);
    }
    setModal({ open: false });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('¿Eliminar producto?')) return;
    await productsApi.delete(id);
    load();
  };

  return (
    <div className="animate-fade-in p-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-surface-900">Productos</h1>
          <p className="text-surface-600">Catálogo de productos</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-primary-700"
        >
          <Plus className="h-5 w-5" />
          Nuevo producto
        </button>
      </header>
      <div className="rounded-xl border border-surface-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-surface-500">Cargando...</div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center">
            <Package className="mx-auto h-12 w-12 text-surface-300" />
            <p className="mt-2 text-surface-600">No hay productos</p>
            <button
              onClick={openCreate}
              className="mt-2 text-primary-600 hover:underline"
            >
              Crear el primero
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200 bg-surface-50">
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Producto</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">SKU</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-surface-600">Precio</th>
                <th className="px-6 py-4 text-right text-sm font-medium text-surface-600">Costo</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-surface-600">Estado</th>
                <th className="px-6 py-4 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-surface-100 hover:bg-surface-50/50">
                  <td className="px-6 py-4">
                    <p className="font-medium text-surface-900">{p.name}</p>
                    {p.description && (
                      <p className="text-xs text-surface-500 line-clamp-1">{p.description}</p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-surface-600">{p.sku}</td>
                  <td className="px-6 py-4 text-right font-medium">${Number(p.price).toFixed(2)}</td>
                  <td className="px-6 py-4 text-right text-surface-600">${Number(p.cost).toFixed(2)}</td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        p.active ? 'bg-emerald-100 text-emerald-700' : 'bg-surface-200 text-surface-600'
                      }`}
                    >
                      {p.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        className="rounded p-2 text-surface-500 hover:bg-surface-100 hover:text-primary-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => remove(p.id)}
                        className="rounded p-2 text-surface-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">
              {modal.product ? 'Editar producto' : 'Nuevo producto'}
            </h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-surface-700">Nombre</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">SKU</label>
                <input
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Descripción</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-surface-700">Precio</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700">Costo</label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.cost}
                    onChange={(e) => setForm({ ...form, cost: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  className="rounded border-surface-300"
                />
                <label className="text-sm text-surface-700">Activo</label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setModal({ open: false })}
                className="rounded-lg border border-surface-200 px-4 py-2 text-sm font-medium hover:bg-surface-50"
              >
                Cancelar
              </button>
              <button
                onClick={save}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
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
