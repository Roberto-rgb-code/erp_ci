import { useEffect, useState } from 'react';
import { ShoppingCart, Plus, Minus, Trash2, Search, Package } from 'lucide-react';
import { productsApi, customersApi, warehousesApi, posApi } from '../api';

type Product = { id: string; name: string; sku: string; price: number };
type CartItem = { productId: string; name: string; quantity: number; unitPrice: number };

export default function Pos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Array<{ id: string; name: string }>>([]);
  const [warehouses, setWarehouses] = useState<Array<{ id: string; name: string }>>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastSale, setLastSale] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    productsApi.list().then((p) => setProducts((p as Product[]).filter((x) => x.active !== false)));
    customersApi.list().then((c) => setCustomers(c as Array<{ id: string; name: string }>));
    warehousesApi.list().then((w) => setWarehouses(w as Array<{ id: string; name: string }>));
  }, []);

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.sku || '').toLowerCase().includes(search.toLowerCase()),
  );

  const addToCart = (p: Product) => {
    const existing = cart.find((c) => c.productId === p.id);
    if (existing) {
      setCart(cart.map((c) => (c.productId === p.id ? { ...c, quantity: c.quantity + 1 } : c)));
    } else {
      setCart([...cart, { productId: p.id, name: p.name, quantity: 1, unitPrice: Number(p.price) }]);
    }
  };

  const updateQty = (productId: string, delta: number) => {
    setCart(
      cart
        .map((c) =>
          c.productId === productId ? { ...c, quantity: Math.max(0, c.quantity + delta) } : c,
        )
        .filter((c) => c.quantity > 0),
    );
  };

  const subtotal = cart.reduce((s, c) => s + c.quantity * c.unitPrice, 0);
  const tax = subtotal * 0.16;
  const total = subtotal + tax;

  const checkout = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    try {
      const sale = await posApi.sales.create({
        customerId: customerId || undefined,
        warehouseId: warehouseId || undefined,
        items: cart.map((c) => ({
          productId: c.productId,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
        })),
      });
      setLastSale(sale);
      setCart([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in flex h-[calc(100vh-0px)] flex-col p-6">
      <header className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-surface-900">Punto de Venta</h1>
          <p className="text-surface-600">Realiza ventas rápidas</p>
        </div>
      </header>
      <div className="flex flex-1 gap-6 overflow-hidden">
        <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-surface-200 bg-white shadow-sm">
          <div className="flex gap-2 border-b border-surface-200 p-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-surface-400" />
              <input
                type="text"
                placeholder="Buscar producto..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-surface-200 py-2 pl-9 pr-3 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
            <select
              value={warehouseId}
              onChange={(e) => setWarehouseId(e.target.value)}
              className="rounded-lg border border-surface-200 px-3 text-sm"
            >
              <option value="">Sin almacén</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 overflow-auto p-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="flex flex-col items-center rounded-lg border border-surface-200 bg-surface-50 p-3 text-center transition-colors hover:border-primary-300 hover:bg-primary-50/50"
                >
                  <Package className="mb-2 h-8 w-8 text-surface-400" />
                  <span className="text-sm font-medium text-surface-900 line-clamp-2">{p.name}</span>
                  <span className="mt-1 text-xs font-medium text-primary-600">
                    ${Number(p.price).toFixed(2)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="flex w-96 shrink-0 flex-col rounded-xl border border-surface-200 bg-white shadow-sm">
          <div className="border-b border-surface-200 p-4">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary-600" />
              <h2 className="font-semibold">Carrito</h2>
            </div>
            <select
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              className="mt-3 w-full rounded-lg border border-surface-200 py-2 text-sm"
            >
              <option value="">Cliente general</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1 overflow-auto p-4">
            {cart.length === 0 ? (
              <p className="py-8 text-center text-sm text-surface-500">Carrito vacío</p>
            ) : (
              <ul className="space-y-2">
                {cart.map((c) => (
                  <li
                    key={c.productId}
                    className="flex items-center justify-between rounded-lg bg-surface-50 px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{c.name}</p>
                      <p className="text-xs text-surface-500">
                        ${c.unitPrice.toFixed(2)} × {c.quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateQty(c.productId, -1)}
                        className="rounded p-1 hover:bg-surface-200"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-6 text-center text-sm">{c.quantity}</span>
                      <button
                        onClick={() => updateQty(c.productId, 1)}
                        className="rounded p-1 hover:bg-surface-200"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => updateQty(c.productId, -c.quantity)}
                        className="rounded p-1 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="border-t border-surface-200 p-4">
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-surface-600">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-surface-600">IVA (16%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span className="text-primary-600">${total.toFixed(2)}</span>
              </div>
            </div>
            <button
              onClick={checkout}
              disabled={cart.length === 0 || loading}
              className="mt-4 w-full rounded-lg bg-primary-600 py-3 font-medium text-white transition-colors hover:bg-primary-700 disabled:opacity-50"
            >
              {loading ? 'Procesando...' : 'Cobrar'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
