'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Form, Input, Button, message } from 'antd';
import { useAuth } from '@/context/AuthContext';
import { apiLogin } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth, token } = useAuth();
  const [loading, setLoading] = useState(false);

  if (token) {
    router.replace('/crear-envio');
    return null;
  }

  const onFinish = async (values: { email: string; password: string }) => {
    setLoading(true);
    try {
      const { user, token: t } = await apiLogin(values.email, values.password);
      setAuth(
        { id: user.id, email: user.email, name: user.name ?? null },
        t
      );
      message.success('Sesión iniciada');
      router.push('/crear-envio');
    } catch (e) {
      message.error(e instanceof Error ? e.message : 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="w-full max-w-md flex flex-col justify-center px-8 bg-white">
        <Image
          src="/assets/logo_boxful.png"
          alt="Boxfull"
          width={160}
          height={48}
          className="mb-8"
          priority
        />
        <p className="text-3xl font-bold text-gray-900 mb-2">Bienvenido</p>
        <p className="text-gray-600 mb-8">Por favor ingresa tus credenciales</p>
        <Form
          layout="vertical"
          onFinish={onFinish}
          requiredMark={false}
        >
          <Form.Item
            label="Correo electrónico"
            name="email"
            rules={[
              { required: true, message: 'Ingresa tu correo' },
              { type: 'email', message: 'Correo no válido' },
            ]}
          >
            <Input placeholder="Digita tu correo" size="large" />
          </Form.Item>
          <Form.Item
            label="Contraseña"
            name="password"
            rules={[{ required: true, message: 'Ingresa tu contraseña' }]}
          >
            <Input.Password placeholder="Digita tu contraseña" size="large" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" size="large" block loading={loading}>
              Iniciar sesión
            </Button>
          </Form.Item>
        </Form>
        <p className="text-gray-600 text-center mt-4">
          ¿Necesitas una cuenta? <Link href="/registro" className="text-blue-600 font-medium">Regístrate aquí</Link>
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
    </div>
  );
}
