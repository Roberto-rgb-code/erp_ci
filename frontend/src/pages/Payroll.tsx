import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Receipt, Users } from 'lucide-react';
import { payrollApi } from '../api';

type Employee = {
  id: string;
  name: string;
  email: string;
  position?: string;
  salary: number;
  hireDate?: string;
  active: boolean;
};

type Payroll = {
  id: string;
  employeeId: string;
  periodMonth: number;
  periodYear: number;
  baseSalary: number;
  bonuses: number;
  deductions: number;
  netPay: number;
  status: string;
  employee?: Employee;
};

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export default function Payroll() {
  const [tab, setTab] = useState<'employees' | 'payrolls'>('employees');
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [payrolls, setPayrolls] = useState<Payroll[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{
    type: 'employee' | 'payroll';
    open: boolean;
    employee?: Employee;
    payroll?: Payroll;
  }>({ type: 'employee', open: false });
  const [empForm, setEmpForm] = useState({
    name: '',
    email: '',
    position: '',
    salary: '0',
    hireDate: '',
    active: true,
  });
  const [payForm, setPayForm] = useState({
    employeeId: '',
    periodMonth: new Date().getMonth() + 1,
    periodYear: new Date().getFullYear(),
    baseSalary: '0',
    bonuses: '0',
    deductions: '0',
  });

  const load = () => {
    setLoading(true);
    Promise.all([
      payrollApi.employees.list(),
      payrollApi.payrolls.list(),
    ]).then(([emp, pay]) => {
      setEmployees(emp as Employee[]);
      setPayrolls(pay as Payroll[]);
      setLoading(false);
    });
  };

  useEffect(() => load(), []);

  const openEmpCreate = () => {
    setEmpForm({ name: '', email: '', position: '', salary: '0', hireDate: '', active: true });
    setModal({ type: 'employee', open: true });
  };

  const openEmpEdit = (e: Employee) => {
    setEmpForm({
      name: e.name,
      email: e.email,
      position: e.position || '',
      salary: String(e.salary),
      hireDate: e.hireDate?.slice(0, 10) || '',
      active: e.active !== false,
    });
    setModal({ type: 'employee', open: true, employee: e });
  };

  const openPayCreate = () => {
    const emp = employees[0];
    setPayForm({
      employeeId: emp?.id || '',
      periodMonth: new Date().getMonth() + 1,
      periodYear: new Date().getFullYear(),
      baseSalary: emp ? String(emp.salary) : '0',
      bonuses: '0',
      deductions: '0',
    });
    setModal({ type: 'payroll', open: true });
  };

  const saveEmp = async () => {
    const payload = {
      name: empForm.name,
      email: empForm.email,
      position: empForm.position || null,
      salary: parseFloat(empForm.salary) || 0,
      hireDate: empForm.hireDate || null,
      active: empForm.active,
    };
    if (modal.employee) {
      await payrollApi.employees.update(modal.employee.id, payload);
    } else {
      await payrollApi.employees.create(payload);
    }
    setModal({ ...modal, open: false });
    load();
  };

  const savePay = async () => {
    const base = parseFloat(payForm.baseSalary) || 0;
    const bonuses = parseFloat(payForm.bonuses) || 0;
    const deductions = parseFloat(payForm.deductions) || 0;
    await payrollApi.payrolls.create({
      employeeId: payForm.employeeId,
      periodMonth: payForm.periodMonth,
      periodYear: payForm.periodYear,
      baseSalary: base,
      bonuses,
      deductions,
      netPay: base + bonuses - deductions,
      status: 'pending',
    });
    setModal({ ...modal, open: false });
    load();
  };

  const removeEmp = async (id: string) => {
    if (!confirm('¿Eliminar empleado?')) return;
    await payrollApi.employees.delete(id);
    load();
  };

  const removePay = async (id: string) => {
    if (!confirm('¿Eliminar nómina?')) return;
    await payrollApi.payrolls.delete(id);
    load();
  };

  return (
    <div className="animate-fade-in p-8">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-surface-900">Nóminas</h1>
          <p className="text-surface-600">Empleados y nóminas</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTab('employees')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === 'employees'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
            }`}
          >
            Empleados
          </button>
          <button
            onClick={() => setTab('payrolls')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              tab === 'payrolls'
                ? 'bg-primary-100 text-primary-700'
                : 'bg-surface-100 text-surface-600 hover:bg-surface-200'
            }`}
          >
            Nóminas
          </button>
          {tab === 'employees' ? (
            <button
              onClick={openEmpCreate}
              className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white hover:bg-primary-700"
            >
              <Plus className="h-5 w-5" />
              Nuevo empleado
            </button>
          ) : (
            <button
              onClick={openPayCreate}
              disabled={employees.length === 0}
              className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 font-medium text-white hover:bg-primary-700 disabled:opacity-50"
            >
              <Plus className="h-5 w-5" />
              Nueva nómina
            </button>
          )}
        </div>
      </header>

      {tab === 'employees' && (
        <div className="rounded-xl border border-surface-200 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-surface-500">Cargando...</div>
          ) : employees.length === 0 ? (
            <div className="py-16 text-center">
              <Users className="mx-auto h-12 w-12 text-surface-300" />
              <p className="mt-2 text-surface-600">No hay empleados</p>
              <button onClick={openEmpCreate} className="mt-2 text-primary-600 hover:underline">
                Crear el primero
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 bg-surface-50">
                  <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Nombre</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Email</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Puesto</th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-surface-600">Salario</th>
                  <th className="px-6 py-4 w-24"></th>
                </tr>
              </thead>
              <tbody>
                {employees.map((e) => (
                  <tr key={e.id} className="border-b border-surface-100 hover:bg-surface-50/50">
                    <td className="px-6 py-4 font-medium text-surface-900">{e.name}</td>
                    <td className="px-6 py-4 text-surface-600">{e.email}</td>
                    <td className="px-6 py-4 text-surface-600">{e.position || '-'}</td>
                    <td className="px-6 py-4 text-right font-medium">${Number(e.salary).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => openEmpEdit(e)}
                          className="rounded p-2 text-surface-500 hover:bg-surface-100 hover:text-primary-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => removeEmp(e.id)}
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
      )}

      {tab === 'payrolls' && (
        <div className="rounded-xl border border-surface-200 bg-white shadow-sm overflow-hidden">
          {loading ? (
            <div className="py-16 text-center text-surface-500">Cargando...</div>
          ) : payrolls.length === 0 ? (
            <div className="py-16 text-center">
              <Receipt className="mx-auto h-12 w-12 text-surface-300" />
              <p className="mt-2 text-surface-600">No hay nóminas</p>
              <button
                onClick={openPayCreate}
                disabled={employees.length === 0}
                className="mt-2 text-primary-600 hover:underline disabled:opacity-50"
              >
                Crear la primera
              </button>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-surface-200 bg-surface-50">
                  <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Empleado</th>
                  <th className="px-6 py-4 text-left text-sm font-medium text-surface-600">Periodo</th>
                  <th className="px-6 py-4 text-right text-sm font-medium text-surface-600">Neto</th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-surface-600">Estado</th>
                  <th className="px-6 py-4 w-24"></th>
                </tr>
              </thead>
              <tbody>
                {payrolls.map((p) => (
                  <tr key={p.id} className="border-b border-surface-100 hover:bg-surface-50/50">
                    <td className="px-6 py-4 font-medium text-surface-900">{p.employee?.name}</td>
                    <td className="px-6 py-4 text-surface-600">
                      {MONTHS[p.periodMonth - 1]} {p.periodYear}
                    </td>
                    <td className="px-6 py-4 text-right font-medium">
                      ${Number(p.netPay).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          p.status === 'paid'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {p.status === 'paid' ? 'Pagado' : 'Pendiente'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => removePay(p.id)}
                        className="rounded p-2 text-surface-500 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {modal.open && modal.type === 'employee' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">
              {modal.employee ? 'Editar empleado' : 'Nuevo empleado'}
            </h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-surface-700">Nombre</label>
                <input
                  value={empForm.name}
                  onChange={(e) => setEmpForm({ ...empForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Email</label>
                <input
                  type="email"
                  value={empForm.email}
                  onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Puesto</label>
                <input
                  value={empForm.position}
                  onChange={(e) => setEmpForm({ ...empForm, position: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Salario</label>
                <input
                  type="number"
                  step="0.01"
                  value={empForm.salary}
                  onChange={(e) => setEmpForm({ ...empForm, salary: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Fecha alta</label>
                <input
                  type="date"
                  value={empForm.hireDate}
                  onChange={(e) => setEmpForm({ ...empForm, hireDate: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={empForm.active}
                  onChange={(e) => setEmpForm({ ...empForm, active: e.target.checked })}
                  className="rounded border-surface-300"
                />
                <label className="text-sm text-surface-700">Activo</label>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setModal({ ...modal, open: false })}
                className="rounded-lg border border-surface-200 px-4 py-2 text-sm font-medium hover:bg-surface-50"
              >
                Cancelar
              </button>
              <button
                onClick={saveEmp}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {modal.open && modal.type === 'payroll' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-lg font-semibold">Nueva nómina</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label className="block text-sm font-medium text-surface-700">Empleado</label>
                <select
                  value={payForm.employeeId}
                  onChange={(e) => {
                    const emp = employees.find((x) => x.id === e.target.value);
                    setPayForm({
                      ...payForm,
                      employeeId: e.target.value,
                      baseSalary: emp ? String(emp.salary) : payForm.baseSalary,
                    });
                  }}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                >
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>{e.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-surface-700">Mes</label>
                  <select
                    value={payForm.periodMonth}
                    onChange={(e) => setPayForm({ ...payForm, periodMonth: parseInt(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                  >
                    {MONTHS.map((m, i) => (
                      <option key={i} value={i + 1}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700">Año</label>
                  <input
                    type="number"
                    value={payForm.periodYear}
                    onChange={(e) => setPayForm({ ...payForm, periodYear: parseInt(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-surface-700">Salario base</label>
                <input
                  type="number"
                  step="0.01"
                  value={payForm.baseSalary}
                  onChange={(e) => setPayForm({ ...payForm, baseSalary: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-surface-700">Bonos</label>
                  <input
                    type="number"
                    step="0.01"
                    value={payForm.bonuses}
                    onChange={(e) => setPayForm({ ...payForm, bonuses: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-surface-700">Deducciones</label>
                  <input
                    type="number"
                    step="0.01"
                    value={payForm.deductions}
                    onChange={(e) => setPayForm({ ...payForm, deductions: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-surface-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button
                onClick={() => setModal({ ...modal, open: false })}
                className="rounded-lg border border-surface-200 px-4 py-2 text-sm font-medium hover:bg-surface-50"
              >
                Cancelar
              </button>
              <button
                onClick={savePay}
                className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
