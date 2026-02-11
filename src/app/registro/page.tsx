'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, Select, DatePicker, message, Modal } from 'antd';
import { ExclamationCircleOutlined } from '@ant-design/icons';
import { useAuth } from '@/context/AuthContext';
import { apiRegister } from '@/lib/api';
import type { Dayjs } from 'dayjs';

type FormValues = {
  nombre: string;
  apellido: string;
  sexo?: string;
  fechaNacimiento?: Dayjs;
  email: string;
  whatsapp?: string;
  password: string;
  repetirPassword: string;
};

export default function RegistroPage() {
  const router = useRouter();
  const { setAuth, token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [confirmPhoneOpen, setConfirmPhoneOpen] = useState(false);
  const pendingValues = useRef<FormValues | null>(null);
  const [form] = Form.useForm();

  if (token) {
    router.replace('/crear-envio');
    return null;
  }

  const doRegister = async (values: FormValues) => {
    const fullName = `${values.nombre} ${values.apellido}`.trim();
    const { user, token: t } = await apiRegister(values.email, values.password, fullName);
    setAuth(
      { id: user.id, email: user.email, name: user.name ?? null },
      t
    );
    message.success('Cuenta creada');
    router.push('/crear-envio');
  };

  const onFinish = (values: FormValues) => {
    if (values.password !== values.repetirPassword) {
      message.error('Las contraseñas no coinciden');
      return;
    }
    pendingValues.current = values;
    const phone = values.whatsapp ? `+503 ${values.whatsapp}` : null;
    if (phone) {
      setConfirmPhoneOpen(true);
    } else {
      setLoading(true);
      doRegister(values).catch((e) => {
        message.error(e instanceof Error ? e.message : 'Error al registrarse');
      }).finally(() => setLoading(false));
    }
  };

  const handleConfirmPhone = async (accept: boolean) => {
    setConfirmPhoneOpen(false);
    const values = pendingValues.current;
    pendingValues.current = null;
    if (!accept || !values) return;
    setLoading(true);
    try {
      await doRegister(values);
    } catch (e) {
      message.error(e instanceof Error ? e.message : 'Error al registrarse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="w-full max-w-2xl flex flex-col justify-center px-8 py-12 bg-white">
        <Image
          src="/assets/logo_boxful.png"
          alt="Boxfull"
          width={160}
          height={48}
          className="mb-6"
          priority
        />
        <Link href="/login" className="text-gray-600 mb-4 inline-flex items-center gap-1">
          <span>&lt;</span> Cuéntanos de ti
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Registro - paso 2</h1>
        <p className="text-gray-600 mb-8">Completa la información de registro</p>
        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
        >
          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Nombre" name="nombre" rules={[{ required: true }]}>
              <Input placeholder="Digita tu nombre" />
            </Form.Item>
            <Form.Item label="Apellido" name="apellido" rules={[{ required: true }]}>
              <Input placeholder="Digita tu apellido" />
            </Form.Item>
            <Form.Item label="Sexo" name="sexo">
              <Select placeholder="Seleccionar" allowClear options={[
                { value: 'M', label: 'Masculino' },
                { value: 'F', label: 'Femenino' },
                { value: 'Otro', label: 'Otro' },
              ]} />
            </Form.Item>
            <Form.Item label="Fecha de nacimiento" name="fechaNacimiento">
              <DatePicker className="w-full" placeholder="Seleccionar" />
            </Form.Item>
            <Form.Item label="Correo electrónico" name="email" rules={[{ required: true }, { type: 'email' }]}>
              <Input placeholder="Digitar correo" />
            </Form.Item>
            <Form.Item label="Número de whatsapp" name="whatsapp">
              <Input addonBefore="+503" placeholder="7777 7777" />
            </Form.Item>
            <Form.Item label="Contraseña" name="password" rules={[{ required: true }, { min: 6 }]}>
              <Input.Password placeholder="Digitar contraseña" />
            </Form.Item>
            <Form.Item label="Repetir contraseña" name="repetirPassword" rules={[{ required: true }]}>
              <Input.Password placeholder="Digitar contraseña" />
            </Form.Item>
          </div>
          <Form.Item>
            <Button type="primary" htmlType="submit" size="large" block loading={loading}>
              Siguiente
            </Button>
          </Form.Item>
        </Form>
        <p className="text-gray-600 text-center mt-4">
          ¿Ya tienes cuenta? <Link href="/login" className="text-blue-600 font-medium">Inicia sesión</Link>
        </p>
      </div>
      <div className="flex-1 relative min-h-screen bg-gray-100">
        <Image
          src="/assets/big-image.png"
          alt=""
          fill
          className="object-cover object-center"
          priority
          sizes="(max-width: 768px) 0px, 66vw"
        />
      </div>

      <Modal
        title="Confirmar número de teléfono"
        open={confirmPhoneOpen}
        onCancel={() => handleConfirmPhone(false)}
        footer={[
          <Button key="cancel" onClick={() => handleConfirmPhone(false)}>Cancelar</Button>,
          <Button key="ok" type="primary" onClick={() => handleConfirmPhone(true)}>Aceptar</Button>,
        ]}
        closable
      >
        <div className="flex flex-col items-center gap-4 py-2">
          <ExclamationCircleOutlined className="text-4xl text-orange-500" />
          <p className="text-center">
            ¿Está seguro de que desea continuar con el número +503 {pendingValues.current?.whatsapp ? ` ${pendingValues.current.whatsapp}` : ''}?
          </p>
        </div>
      </Modal>
    </div>
  );
}
