'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, DatePicker, InputNumber, Switch, Card } from 'antd';
import { useAuth } from '@/context/AuthContext';
import { useOrderStore } from '@/store/orderStore';

export default function CrearEnvioPage() {
  const router = useRouter();
  const { setStep1, step1, setMontoLiquidar } = useOrderStore();
  const [pce, setPce] = useState(false);
  const [monto, setMonto] = useState<number>(0);
  const [form] = Form.useForm();

  const handleMontoChange = (value: number) => {
    const v = Number(value) || 0;
    setMonto(v);
    setMontoLiquidar(v);
  };

  const handlePceChange = (checked: boolean) => {
    setPce(checked);
    if (!checked) setMontoLiquidar(0);
    else setMontoLiquidar(monto);
  };

  useEffect(() => {
    if (step1?.montoPce != null) {
      setMonto(step1.montoPce);
      setMontoLiquidar(step1.montoPce);
      setPce(step1.montoPce > 0);
    }
  }, [step1?.montoPce]);

  const onFinish = (values: Record<string, unknown>) => {
    setStep1({
      direccionRecoleccion: values.direccionRecoleccion as string,
      fechaProgramada: values.fechaProgramada,
      nombres: values.nombres as string,
      apellidos: values.apellidos as string,
      correo: values.correo as string,
      telefono: values.telefono as string,
      direccionDestino: values.direccionDestino as string,
      departamento: values.departamento as string,
      municipio: values.municipio as string,
      puntoReferencia: values.puntoReferencia as string,
      indicaciones: values.indicaciones as string,
      pce,
      montoPce: monto,
    });
    router.push('/crear-envio/paso-2');
  };

  return (
    <div className="max-w-4xl">
      <Card className="mb-6">
        <h2 className="text-lg font-semibold mb-1">Crea una orden</h2>
        <p className="text-gray-600 mb-6">
          Dale una ventaja competitiva a tu negocio con entregas <strong>el mismo día</strong> (Área Metropolitana) y <strong>el día siguiente</strong> a nivel nacional.
        </p>

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          initialValues={step1 ?? undefined}
        >
          <p className="font-medium text-gray-700 mb-4">Completa los datos</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
            <Form.Item name="direccionRecoleccion" label="Dirección de recolección" rules={[{ required: true }]}>
              <Input placeholder="Colonia Las Magnolias, calle militar 1, San Salvador" />
            </Form.Item>
            <Form.Item name="fechaProgramada" label="Fecha programada" rules={[{ required: true }]}>
              <DatePicker className="w-full" format="DD/MM/YYYY" />
            </Form.Item>
            <Form.Item name="nombres" label="Nombres" rules={[{ required: true }]}>
              <Input placeholder="Gabriela Reneé" />
            </Form.Item>
            <Form.Item name="apellidos" label="Apellidos" rules={[{ required: true }]}>
              <Input placeholder="Días López" />
            </Form.Item>
            <Form.Item name="correo" label="Correo electrónico" rules={[{ required: true }, { type: 'email' }]}>
              <Input placeholder="gabbydiaz@gmail.com" />
            </Form.Item>
            <Form.Item name="telefono" label="Teléfono" rules={[{ required: true }]}>
              <Input addonBefore="+503" placeholder="7777 7777" />
            </Form.Item>
            <Form.Item name="direccionDestino" label="Dirección del destinatario" rules={[{ required: true }]} className="md:col-span-2">
              <Input placeholder="Final 49 Av. Sur y Bulevar Los Proceres, Smartcenter, Bodega #8, San Salvador" />
            </Form.Item>
            <Form.Item name="departamento" label="Departamento">
              <Input placeholder="San Salvador" />
            </Form.Item>
            <Form.Item name="municipio" label="Municipio">
              <Input placeholder="San Salvador" />
            </Form.Item>
            <Form.Item name="puntoReferencia" label="Punto de referencia" className="md:col-span-2">
              <Input placeholder="Cerca de redondel Arbol de la Paz" />
            </Form.Item>
            <Form.Item name="indicaciones" label="Indicaciones" className="md:col-span-2">
              <Input.TextArea rows={2} placeholder="Llamar antes de entregar" />
            </Form.Item>
          </div>

          <div className="flex items-center justify-between py-4 px-4 mt-6 rounded-lg bg-rose-50 border border-rose-100">
            <div>
              <p className="font-medium text-gray-900">Pago contra entrega (PCE)</p>
              <p className="text-sm text-gray-600">Tu cliente paga el monto que indiques al momento de la entrega</p>
            </div>
            <div className="flex items-center gap-4">
              <InputNumber
                prefix="$"
                value={monto}
                onChange={(v) => handleMontoChange(Number(v) || 0)}
                disabled={!pce}
                min={0}
                step={0.01}
                placeholder="00.00"
              />
              <Switch checked={pce} onChange={handlePceChange} />
            </div>
          </div>

          <Form.Item className="mb-0 mt-6">
            <div className="flex justify-end">
              <Button type="primary" htmlType="submit" size="large">
                Siguiente →
              </Button>
            </div>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
