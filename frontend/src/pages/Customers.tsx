import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import { customersApi } from '../api';

type Customer = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  taxId?: string;
  active: boolean;
};

export default function Customers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ open: boolean; customer?: Customer }>({ open: false });
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    taxId: '',
    active: true,
  });

  const load = () => {
    setLoading(true);
    customersApi.list().then((c) => {
      setCustomers(c as Customer[]);
      setLoading(false);
    });
  };

  useEffect(() => load(), []);

  const openCreate = () => {
    setForm({ name: '', email: '', phone: '', address: '', taxId: '', active: true });
    setModal({ open: true });
  };

  const openEdit = (c: Customer) => {
    setForm({
      name: c.name,
      email: c.email,
      phone: c.phone || '',
      address: c.address || '',
      taxId: c.taxId || '',
      active: c.active !== false,
    });
    setModal({ open: true, customer: c });
  };

  const save = async () => {
    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone || null,
      address: form.address || null,
      taxId: form.taxId || null,
      active: form.active,
    };
    if (modal.customer) {
      await customersApi.update(modal.customer.id, payload);
    } else {
      await customersApi.create(payload);
    }
    setModal({ open: false });
    load();
  };

  const remove = async (id: string) => {
    if (!confirm('¿Eliminar cliente?')) return;
    await customersApi.delete(id);
    load();
  };

  return (
    <div className="animate-fade-in p-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-surface-900">Clientes</h1>
          <p className="text-surface-600">Gestión de clientes</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white transition-colors hover:bg-primary-700"
        >
          <Plus className="h-5 w-5" />
          Nuevo cliente
        </button>
      </header>
      <div className="rounded-xl border border-surface-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-surface-500">Cargando...</div>
        ) : customers.length === 0 ? (
          <div className="py-16 text-center">
            <Users className="mx-auto h-12 w-12 text-surface-300" />
            <p className="mt-2 text-surface-600">No hay clientes</p>
            <button onClick={openCreate} className="mt-2 text-primary-600 hover:underline">
              Crear el primero
            </button>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-surface-200 bg-surface-50">
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Nombre</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Email</th>
                <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Teléfono</th>
                <th className="px-6 py-4 text-center text-sm font-medium text-surface-600">Estado</th>
                <th className="px-6 py-4 w-24"></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id} className="border-b border-surface-100 hover:bg-surface-50/50">
                  <td className="px-6 py-4 font-medium text-surface-900">{c.name}</td>
                  <td className="px-6 py-4 text-surface-600">{c.email}</td>
                  <td className="px-6 py-4 text-surface-600">{c.phone || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                        c.active ? 'bg-emerald-100 text-emerald-700' : 'bg-surface-200 text-surface-600'
                      }`}
                    >
                      {c.active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => openEdit(c)}
                        className="rounded p-2 text-surface-500 hover:bg-surface-100 hover:text-primary-600"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => remove(c.id)}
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
              {modal.customer ? 'Editar cliente' : 'Nuevo cliente'}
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
                <label className="block text-sm font-medium text-surface-700">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Teléfono</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
              <div>
                <label className="block text-sm font-medium text-surface-700">RFC / NIF</label>
                <input
                  value={form.taxId}
                  onChange={(e) => setForm({ ...form, taxId: e.target.value })}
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
