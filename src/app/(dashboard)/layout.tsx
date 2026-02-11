'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { Layout as AntLayout, Menu, Button } from 'antd';
import { PlusOutlined, UnorderedListOutlined, LogoutOutlined } from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { useOrderStore } from '@/store/orderStore';
import { apiSettlement } from '@/lib/api';

const { Sider, Header, Content } = AntLayout;

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, token, logout, loading } = useAuth();
  const montoLiquidarFromStore = useOrderStore((s) => s.montoLiquidar);
  const [settlementAmount, setSettlementAmount] = useState<number | null>(null);

  useEffect(() => {
    if (!token) return;
    apiSettlement(token)
      .then((data) => setSettlementAmount(data.amountToSettle))
      .catch(() => setSettlementAmount(null));
  }, [token]);

  const montoLiquidar = settlementAmount !== null ? settlementAmount : montoLiquidarFromStore;

  const headerTitle = pathname.startsWith('/historial') ? 'Mis envíos' : 'Crear un envío';

  useEffect(() => {
    if (!loading && !token) router.replace('/login');
  }, [token, loading, router]);

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Redirigiendo...</p>
      </div>
    );
  }

  const menuItems = [
    { key: '/crear-envio', icon: <PlusOutlined />, label: 'Crear orden' },
    { key: '/historial', icon: <UnorderedListOutlined />, label: 'Historial' },
  ];
  const selectedKey = pathname.startsWith('/crear-envio') ? '/crear-envio' : pathname;

  return (
    <AntLayout className="min-h-screen">
      <Sider width={280} className="!bg-gray-100 border-r border-gray-200">
        <div className="h-16 flex items-center px-4 border-b border-gray-200">
          <Image src="/assets/logo_boxful.png" alt="Boxfull" width={140} height={42} priority />
        </div>
        <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">MENÚ</div>
        <Menu
          selectedKeys={[selectedKey]}
          mode="inline"
          items={menuItems.map((item) => ({
            ...item,
            label: <Link href={item.key}>{item.label}</Link>,
          }))}
          className="border-none bg-transparent"
        />
      </Sider>
      <AntLayout>
        <Header className="bg-white border-b border-gray-200 flex items-center justify-between gap-4 px-6">
          <h1 className="text-xl font-bold text-gray-900 m-0">{headerTitle}</h1>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 border border-green-500 text-green-700 rounded text-sm">
              Monto a liquidar $ {montoLiquidar.toFixed(2)}
            </span>
            <span className="text-gray-600">{user?.name ?? user?.email ?? 'Usuario'}</span>
            <Button type="text" icon={<LogoutOutlined />} onClick={() => { logout(); router.replace('/login'); }}>
              Salir
            </Button>
          </div>
        </Header>
        <Content className="bg-gray-50 p-6 min-h-[calc(100vh-64px)]">{children}</Content>
      </AntLayout>
    </AntLayout>
  );
}
