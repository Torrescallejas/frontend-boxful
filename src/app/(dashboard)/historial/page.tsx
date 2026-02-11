'use client';

import { useEffect, useState, useCallback } from 'react';
import { Table, Button, DatePicker, Space, Select, message } from 'antd';
import { DownloadOutlined, SearchOutlined } from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { apiOrders, type OrdersFilters } from '@/lib/api';

type Order = {
  id: string;
  createdAt: string;
  status: string;
  isCod: boolean;
  codAmountExpected?: number | null;
  codAmountCollected?: number | null;
  customer: { name: string; email: string; address?: string; city?: string };
  packages: Array<{ weight: number; width: number; height: number; length: number }>;
};

const STATUS_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: 'PENDING', label: 'Pendiente' },
  { value: 'DELIVERED', label: 'Entregada' },
  { value: 'PAID', label: 'Pagada' },
];

function downloadCSV(orders: Order[]) {
  const headers = ['No. orden', 'Nombre', 'Apellidos', 'Departamento', 'Municipio', 'Estado', 'PCE', 'Monto PCE esperado', 'Monto PCE recolectado', 'Paquetes', 'Fecha'];
  const rows = orders.map((o) => {
    const [nombre, ...apellidos] = (o.customer?.name ?? '').split(' ');
    return [
      o.id.slice(-8),
      nombre,
      apellidos.join(' '),
      o.customer?.city ?? '',
      o.customer?.city ?? '',
      o.status ?? '',
      o.isCod ? 'Sí' : 'No',
      o.isCod && o.codAmountExpected != null ? o.codAmountExpected : '',
      o.codAmountCollected != null ? o.codAmountCollected : '',
      o.packages?.length ?? 0,
      new Date(o.createdAt).toLocaleDateString(),
    ];
  });
  const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `ordenes-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function statusLabel(s: string) {
  const m: Record<string, string> = { PENDING: 'Pendiente', DELIVERED: 'Entregada', PAID: 'Pagada' };
  return m[s] ?? s;
}

export default function HistorialPage() {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [status, setStatus] = useState<string>('');
  const [isCodFilter, setIsCodFilter] = useState<boolean | undefined>(undefined);

  const loadOrders = useCallback(() => {
    if (!token) return;
    setLoading(true);
    const filters: OrdersFilters = {};
    if (dateRange?.[0]) filters.dateFrom = dateRange[0];
    if (dateRange?.[1]) filters.dateTo = dateRange[1];
    if (status) filters.status = status;
    if (isCodFilter !== undefined) filters.isCod = isCodFilter;
    apiOrders(token, Object.keys(filters).length ? filters : undefined)
      .then((data) => setOrders(data))
      .catch(() => message.error('Error al cargar órdenes'))
      .finally(() => setLoading(false));
  }, [token, dateRange, status, isCodFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const columns = [
    { title: 'No. de orden', dataIndex: 'id', key: 'id', render: (id: string) => id.slice(-8) },
    {
      title: 'Nombre',
      key: 'nombre',
      render: (_: unknown, r: Order) => (r.customer?.name ?? '').split(' ')[0] ?? '-',
    },
    {
      title: 'Apellidos',
      key: 'apellidos',
      render: (_: unknown, r: Order) => (r.customer?.name ?? '').split(' ').slice(1).join(' ') || '-',
    },
    { title: 'Departamento', key: 'depto', render: (_: unknown, r: Order) => r.customer?.city ?? '-' },
    { title: 'Municipio', key: 'municipio', render: (_: unknown, r: Order) => r.customer?.city ?? '-' },
    {
      title: 'Estado',
      dataIndex: 'status',
      key: 'status',
      render: (s: string) => statusLabel(s ?? ''),
    },
    {
      title: 'PCE',
      key: 'isCod',
      render: (_: unknown, r: Order) => (r.isCod ? 'Sí' : 'No'),
    },
    {
      title: 'Monto PCE',
      key: 'cod',
      render: (_: unknown, r: Order) =>
        r.isCod
          ? [r.codAmountExpected != null ? `Esperado: $${Number(r.codAmountExpected).toFixed(2)}` : null, r.codAmountCollected != null ? `Recolectado: $${Number(r.codAmountCollected).toFixed(2)}` : null].filter(Boolean).join(' · ') || '-'
          : '-',
    },
    {
      title: 'Paquetes',
      dataIndex: 'packages',
      key: 'packages',
      render: (p: Order['packages']) => p?.length ?? 0,
    },
    {
      title: 'Fecha',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d: string) => new Date(d).toLocaleDateString(),
    },
  ];

  return (
    <div>
      <Space className="mb-4 flex flex-wrap gap-2">
        <DatePicker.RangePicker
          onChange={(_dates, dateStrings) => setDateRange(dateStrings[0] && dateStrings[1] ? [dateStrings[0], dateStrings[1]] : null)}
          placeholder={['Inicio', 'Fin']}
        />
        <Select
          placeholder="Estado"
          style={{ width: 120 }}
          value={status || undefined}
          onChange={(v) => setStatus(v ?? '')}
          options={STATUS_OPTIONS}
        />
        <Select
          placeholder="PCE"
          style={{ width: 100 }}
          value={isCodFilter === undefined ? 'all' : isCodFilter ? 'true' : 'false'}
          onChange={(v) => setIsCodFilter(v === 'all' ? undefined : v === 'true')}
          options={[
            { value: 'all', label: 'Todos' },
            { value: 'true', label: 'Sí' },
            { value: 'false', label: 'No' },
          ]}
        />
        <Button type="primary" icon={<SearchOutlined />} onClick={loadOrders}>
          Buscar
        </Button>
        <Button icon={<DownloadOutlined />} onClick={() => downloadCSV(orders)}>
          Descargar órdenes
        </Button>
      </Space>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={orders}
        loading={loading}
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}
