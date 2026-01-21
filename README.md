# POS API Fastify

Este es el backend para el sistema de Punto de Venta (POS) simple, desarrollado con Fastify, Prisma y TypeScript.

## Requisitos

- Node.js (v18+)
- PostgreSQL

## Configuración Rápida

1. **Instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea un archivo `.env` en la raíz con tu URL de base de datos:
   ```env
   DATABASE_URL="postgresql://usuario:password@localhost:5432/pos_db?schema=public"
   ```

3. **Inicializar base de datos y datos de prueba:**
   ```bash
   npx prisma migrate dev --name init
   npm run prisma:seed
   ```

4. **Ejecutar en desarrollo:**
   ```bash
   npm run dev
   ```

## Endpoints Principales

### Turnos (Shifts)
- `POST /v1/shifts/open`: Abrir un nuevo turno.
- `POST /v1/shifts/close`: Cerrar el turno actual.
- `GET /v1/shifts/current`: Obtener información del turno abierto.

### Órdenes (Orders)
- `POST /v1/orders`: Crear una nueva orden (requiere turno abierto).
- `POST /v1/orders/:id/pay`: Pagar una orden existente.

## Notas de Implementación
- Las transacciones de Prisma aseguran que la creación de órdenes y pagos sean atómicas.
- Se utiliza `BigInt` para los IDs, el cual se serializa como string en las respuestas JSON.
- El login por PIN está simulado con un `MOCK_USER_ID` por ahora.
