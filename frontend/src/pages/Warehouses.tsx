import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Warehouse } from 'lucide-react';
import { warehousesApi } from '../api';

type Wh = { id: string; name: string; code?: string; address?: string; active: boolean };

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState<Wh[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; warehouse?: Wh }>({ open: false });
  const [form, setForm] = useState({ name: '', code: '', address: '', active: true });

  const load = () => {
    setLoading(true);
    warehousesApi.list().then((w) => {
      setWarehouses(w as Wh[]);
      setLoading(false);
    });
  };

  useEffect(() => load(), []);

  const openCreate = () => {
    setForm({ name: '', code: '', address: '', active: true });
    setModal({ open: true });
  };

  const openEdit = (w: Wh) => {
    setForm({
      name: w.name,
      code: w.code || '',
      address: w.address || '',
      active: w.active !== false,
    });
    setModal({ open: true, warehouse: w });
  };

  const save = async () => {
    const payload = { name: form.name, code: form.code || null, address: form.address || null, active: form.active };
    if (modal.warehouse) {
      await warehousesApi.update(modal.warehouse.id, payload);
    } else {
      await warehousesApi.create(payload);
    }
    setModal({ open: false });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('¿Eliminar almacén?')) return;
    await warehousesApi.delete(id);
    load();
  };

  return (
    <div className="animate-fade-in p-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-surface-900">Almacenes</h1>
          <p className="text-surface-600">Gestión de almacenes</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-primary-700"
        >
          <Plus className="h-5 w-5" />
          Nuevo almacén
        </button>
      </header>
      <div className="rounded-xl border border-surface-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-surface-500">Cargando...</div>
        ) : warehouses.length === 0 ? (
          <div className="py-16 text-center">
            <Warehouse className="mx-auto h-12 w-12 text-surface-300" />
            <p className="mt-2 text-surface-600">No hay almacenes</p>
            <button onClick={openCreate} className="mt-2 text-primary-600 hover:underline">
              Crear el primero
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200 bg-surface-50">
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Nombre</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Código</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Dirección</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-surface-600">Estado</th>
                <th className="px-6 py-4 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {warehouses.map((w) => (
                <tr key={w.id} className="border-b border-surface-100 hover:bg-surface-50/50">
                  <td className="px-6 py-4 font-medium text-surface-900">{w.name}</td>
                  <td className="px-6 py-4 text-surface-600">{w.code || '-'}</td>
                  <td className="px-6 py-4 text-surface-600">{w.address || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        w.active ? 'bg-emerald-100 text-emerald-700' : 'bg-surface-200 text-surface-600'
                      }`}
                    >
                      {w.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openEdit(w)}
                        className="rounded p-2 text-surface-500 hover:bg-surface-100 hover:text-primary-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => remove(w.id)}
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
              {modal.warehouse ? 'Editar almacén' : 'Nuevo almacén'}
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
                <label className="block text-sm font-medium text-surface-700">Código</label>
                <input
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Dirección</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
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
