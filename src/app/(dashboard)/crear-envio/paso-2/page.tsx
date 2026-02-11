'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Form, Input, InputNumber, Button, Card, List, message, Modal } from 'antd';
import { PlusOutlined, DeleteOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { useOrderStore } from '@/store/orderStore';
import { apiCreateOrder } from '@/lib/api';

export default function CrearEnvioPaso2Page() {
  const router = useRouter();
  const { user, token } = useAuth();
  const { step1, packages, addPackage, removePackage, clearOrder } = useOrderStore();
  const [loading, setLoading] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [form] = Form.useForm();

  useEffect(() => {
    if (!step1) router.replace('/crear-envio');
  }, [step1, router]);

  if (!step1) return null;

  const onAddProduct = (values: { largo: number; alto: number; ancho: number; peso: number; contenido?: string }) => {
    addPackage({
      length: values.largo,
      height: values.alto,
      width: values.ancho,
      weight: values.peso,
      description: values.contenido,
    });
    form.resetFields();
  };

  const onSubmit = async () => {
    if (packages.length === 0) {
      message.warning('Agrega al menos un paquete');
      return;
    }
    if (!token) return;
    setLoading(true);
    try {
      await apiCreateOrder(
        token,
        {
          customer: {
            name: `${step1.nombres} ${step1.apellidos}`.trim(),
            email: step1.correo,
            phone: step1.telefono,
            address: step1.direccionDestino,
            city: step1.municipio,
            country: step1.departamento,
          },
          packages: packages.map((p) => ({
            length: p.length,
            width: p.width,
            height: p.height,
            weight: p.weight,
            description: p.description,
          })),
          isCod: !!step1?.pce,
          codAmountExpected: step1?.pce && step1.montoPce != null ? Number(step1.montoPce) : undefined,
        }
      );
      clearOrder();
      setSuccessModalOpen(true);
    } catch (e) {
      message.error(e instanceof Error ? e.message : 'Error al enviar la orden');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Crear un envío</h1>
      <div className="flex justify-end gap-4 mb-6">
        <span className="inline-flex items-center gap-1 px-3 py-1 border border-green-500 text-green-700 rounded">
          Monto a liquidar $ {(step1.montoPce ?? 0).toFixed(2)}
        </span>
        <span className="text-gray-600">{user?.name ?? user?.email}</span>
      </div>

      <Card className="mb-6">
        <h2 className="text-lg font-semibold mb-1">Crea una orden</h2>
        <p className="text-gray-600 mb-6">
          Dale una ventaja competitiva a tu negocio con entregas <strong>el mismo día</strong> (Área Metropolitana) y <strong>el día siguiente</strong> a nivel nacional.
        </p>

        <p className="font-medium text-gray-700 mb-4">Agrega tus productos</p>
        <Form form={form} layout="vertical" onFinish={onAddProduct}>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
            <Form.Item name="largo" label="Largo (cm)" rules={[{ required: true }]}>
              <InputNumber min={0} className="w-full" placeholder="15" />
            </Form.Item>
            <Form.Item name="alto" label="Alto (cm)" rules={[{ required: true }]}>
              <InputNumber min={0} className="w-full" placeholder="15" />
            </Form.Item>
            <Form.Item name="ancho" label="Ancho (cm)" rules={[{ required: true }]}>
              <InputNumber min={0} className="w-full" placeholder="15" />
            </Form.Item>
            <Form.Item name="peso" label="Peso (kg)" rules={[{ required: true }]}>
              <InputNumber min={0} className="w-full" placeholder="3" />
            </Form.Item>
            <Form.Item name="contenido" label="Contenido">
              <Input placeholder="iPhone 14 pro Max" />
            </Form.Item>
          </div>
          <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>
            Agregar
          </Button>
        </Form>

        {packages.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <List
              dataSource={packages}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Button key="del" type="text" danger icon={<DeleteOutlined />} onClick={() => removePackage(item.id)} />,
                  ]}
                >
                  <div className="flex flex-wrap gap-4">
                    <span>Largo: {item.length} cm</span>
                    <span>Alto: {item.height} cm</span>
                    <span>Ancho: {item.width} cm</span>
                    <span>Peso: {item.weight} kg</span>
                    {item.description && <span>Contenido: {item.description}</span>}
                  </div>
                </List.Item>
              )}
            />
          </div>
        )}

        <div className="flex gap-4 mt-8">
          <Link href="/crear-envio">
            <Button>← Regresar</Button>
          </Link>
          <Button type="primary" loading={loading} onClick={onSubmit} icon={<CheckCircleOutlined />}>
            Enviar
          </Button>
        </div>
      </Card>

      <Modal
        open={successModalOpen}
        closable
        footer={[
          <Button key="home" onClick={() => { setSuccessModalOpen(false); router.push('/crear-envio'); }}>
            Ir a inicio
          </Button>,
          <Button key="another" type="primary" onClick={() => { setSuccessModalOpen(false); router.push('/crear-envio'); }}>
            Crear otra
          </Button>,
        ]}
      >
        <div className="py-4 flex flex-col items-center gap-4">
          <CheckCircleOutlined className="text-5xl text-green-500" />
          <h3 className="text-xl font-semibold">Orden enviada</h3>
          <p className="text-gray-600 text-center">
            La orden ha sido creada y enviada. Puedes crear otra o ir al historial.
          </p>
        </div>
      </Modal>
    </div>
  );
}
