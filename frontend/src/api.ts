const API = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  if (!res.ok) throw new Error(await res.text().catch(() => res.statusText));
  return res.json();
}

export const productsApi = {
  list: () => fetchApi<Array<Record<string, unknown>>>('/products'),
  get: (id: string) => fetchApi<Record<string, unknown>>(`/products/${id}`),
  create: (body: Record<string, unknown>) =>
    fetchApi<Record<string, unknown>>('/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Record<string, unknown>) =>
    fetchApi<Record<string, unknown>>(`/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: string) => fetchApi<unknown>(`/products/${id}`, { method: 'DELETE' }),
};

export const warehousesApi = {
  list: () => fetchApi<Array<Record<string, unknown>>>('/warehouses'),
  get: (id: string) => fetchApi<Record<string, unknown>>(`/warehouses/${id}`),
  create: (body: Record<string, unknown>) =>
    fetchApi<Record<string, unknown>>('/warehouses', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Record<string, unknown>) =>
    fetchApi<Record<string, unknown>>(`/warehouses/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: string) => fetchApi<unknown>(`/warehouses/${id}`, { method: 'DELETE' }),
};

export const inventoryApi = {
  list: (warehouseId?: string) =>
    fetchApi<Array<Record<string, unknown>>>(warehouseId ? `/inventory?warehouseId=${warehouseId}` : '/inventory'),
  get: (id: string) => fetchApi<Record<string, unknown>>(`/inventory/${id}`),
  upsert: (body: { productId: string; warehouseId: string; quantity?: number; minStock?: number }) =>
    fetchApi<Record<string, unknown>>('/inventory', { method: 'POST', body: JSON.stringify(body) }),
  adjust: (id: string, delta: number) =>
    fetchApi<Record<string, unknown>>(`/inventory/${id}/adjust`, {
      method: 'PUT',
      body: JSON.stringify({ delta }),
    }),
};

export const customersApi = {
  list: () => fetchApi<Array<Record<string, unknown>>>('/customers'),
  get: (id: string) => fetchApi<Record<string, unknown>>(`/customers/${id}`),
  create: (body: Record<string, unknown>) =>
    fetchApi<Record<string, unknown>>('/customers', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Record<string, unknown>) =>
    fetchApi<Record<string, unknown>>(`/customers/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id: string) => fetchApi<unknown>(`/customers/${id}`, { method: 'DELETE' }),
};

export const payrollApi = {
  employees: {
    list: () => fetchApi<Array<Record<string, unknown>>>('/payroll/employees'),
    create: (body: Record<string, unknown>) =>
      fetchApi<Record<string, unknown>>('/payroll/employees', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Record<string, unknown>) =>
      fetchApi<Record<string, unknown>>(`/payroll/employees/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: string) => fetchApi<unknown>(`/payroll/employees/${id}`, { method: 'DELETE' }),
  },
  payrolls: {
    list: () => fetchApi<Array<Record<string, unknown>>>('/payroll'),
    create: (body: Record<string, unknown>) =>
      fetchApi<Record<string, unknown>>('/payroll', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: Record<string, unknown>) =>
      fetchApi<Record<string, unknown>>(`/payroll/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id: string) => fetchApi<unknown>(`/payroll/${id}`, { method: 'DELETE' }),
  },
};

export const posApi = {
  sales: {
    list: () => fetchApi<Array<Record<string, unknown>>>('/pos/sales'),
    get: (id: string) => fetchApi<Record<string, unknown>>(`/pos/sales/${id}`),
    create: (body: {
      customerId?: string;
      warehouseId?: string;
      items: { productId: string; quantity: number; unitPrice: number }[];
    }) =>
      fetchApi<Record<string, unknown>>('/pos/sales', { method: 'POST', body: JSON.stringify(body) }),
  },
};
