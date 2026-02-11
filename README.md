# Boxfull - Frontend

Frontend de la prueba técnica Boxfull: registro, login, creación de órdenes de envío e historial.

## Tecnologías

- Next.js 15 (App Router)
- React 19
- Ant Design 5
- TypeScript
- Tailwind CSS
- Zustand (estado del formulario de orden)

## Vistas

1. **Registro** – Formulario de registro (nombre, apellido, email, teléfono, contraseña) con modal de confirmación de teléfono.
2. **Confirmación de teléfono** – Modal que pide confirmar el número antes de completar el registro.
3. **Login** – Inicio de sesión con email y contraseña.
4. **Crear envío (Paso 1)** – Datos del destinatario, dirección de recolección y entrega, PCE.
5. **Crear envío (Paso 2)** – Listado de paquetes editable (agregar/eliminar) y envío de la orden.
6. **Modal de éxito** – Confirmación “Orden enviada” con opciones Ir a inicio / Crear otra.
7. **Historial** – Tabla de órdenes en orden descendente y descarga CSV.

## Instalación

```bash
npm install
```

## Variables de entorno

Copia `.env.local.example` a `.env.local` y ajusta si es necesario:

```bash
cp .env.local.example .env.local
```

- `NEXT_PUBLIC_API_URL`: URL del backend (por defecto `http://localhost:3000`).

## Ejecución

```bash
# Desarrollo (puerto 3001)
npm run dev

# Build
npm run build

# Producción
npm start
```

Asegúrate de tener el backend en marcha para login, registro y órdenes.
