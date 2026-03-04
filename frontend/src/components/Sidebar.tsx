import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Package,
  Warehouse,
  ClipboardList,
  Receipt,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const items = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/pos', icon: ShoppingCart, label: 'Punto de Venta' },
  { to: '/customers', icon: Users, label: 'Clientes' },
  { to: '/products', icon: Package, label: 'Productos' },
  { to: '/warehouses', icon: Warehouse, label: 'Almacenes' },
  { to: '/inventory', icon: ClipboardList, label: 'Inventario' },
  { to: '/payroll', icon: Receipt, label: 'Nóminas' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();

  return (
    <aside
      className={`flex shrink-0 flex-col border-r border-surface-200 bg-white shadow-sm transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-surface-200 px-3">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white">
              <LayoutDashboard className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-semibold text-surface-900">ERP</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-surface-500 hover:bg-surface-100 hover:text-surface-700"
          aria-label={collapsed ? 'Expandir sidebar' : 'Colapsar sidebar'}
        >
          {collapsed ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
        </button>
      </div>
      <nav className="flex-1 overflow-auto p-4">
        {items.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `mb-1 flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                collapsed ? 'justify-center px-3' : ''
              } ${
                isActive
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
              }`
            }
          >
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto shrink-0 border-t border-surface-200 p-4">
        {!collapsed && (
          <div className="mb-3 rounded-lg bg-surface-100 px-4 py-3 text-xs text-surface-500">
            <p className="font-medium text-surface-700">Privacy by Design</p>
            <p>ERP Educativo</p>
          </div>
        )}
        <button
          onClick={logout}
          title="Cerrar sesión"
          className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-surface-600 transition-colors hover:bg-surface-100 hover:text-surface-900 ${collapsed ? 'justify-center px-3' : ''}`}
        >
          <LogOut className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Cerrar sesión</span>}
        </button>
      </div>
    </aside>
  );
}
