const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000';

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}

export async function apiRegister(email: string, password: string, name?: string) {
  const res = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? 'Error al registrarse');
  }
  return res.json();
}

export async function apiLogin(email: string, password: string) {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? 'Credenciales inválidas');
  }
  return res.json();
}

export type OrdersFilters = {
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  isCod?: boolean;
};

export async function apiOrders(token: string, filters?: OrdersFilters) {
  const params = new URLSearchParams();
  if (filters?.dateFrom) params.set('dateFrom', filters.dateFrom);
  if (filters?.dateTo) params.set('dateTo', filters.dateTo);
  if (filters?.status) params.set('status', filters.status);
  if (filters?.isCod !== undefined) params.set('isCod', String(filters.isCod));
  const qs = params.toString();
  const url = qs ? `${API_URL}/orders?${qs}` : `${API_URL}/orders`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Error al cargar órdenes');
  return res.json();
}

export async function apiSettlement(
  token: string,
  dateFrom?: string,
  dateTo?: string
): Promise<{ amountToSettle: number }> {
  const params = new URLSearchParams();
  if (dateFrom) params.set('dateFrom', dateFrom);
  if (dateTo) params.set('dateTo', dateTo);
  const qs = params.toString();
  const url = qs ? `${API_URL}/orders/settlement?${qs}` : `${API_URL}/orders/settlement`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Error al cargar liquidación');
  return res.json();
}

export async function apiCreateOrder(
  token: string,
  order: {
    customer: { name: string; email: string; phone?: string; address: string; city?: string; country?: string; zipCode?: string };
    packages: Array<{ weight: number; width: number; height: number; length: number; description?: string }>;
    isCod?: boolean;
    codAmountExpected?: number;
  }
) {
  const res = await fetch(`${API_URL}/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(order),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message ?? 'Error al crear la orden');
  }
  return res.json();
}
