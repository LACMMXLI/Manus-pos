import Fastify from 'fastify';
import cors from '@fastify/cors';
import prismaPlugin from './plugins/prisma';
import { orderSchemas } from './modules/orders/orders.schema';
import orderRoutes from './modules/orders/orders.route';
import { shiftSchemas } from './modules/shifts/shifts.schema';
import shiftRoutes from './modules/shifts/shifts.route';

const server = Fastify({
  logger: true,
});

async function main() {
  // Registrar CORS
  await server.register(cors, {
    origin: true,
  });

  // Registrar esquemas de Zod
  for (const schema of [...orderSchemas, ...shiftSchemas]) {
    server.addSchema(schema);
  }

  // Registrar plugins
  await server.register(prismaPlugin);

  // Registrar rutas
  await server.register(orderRoutes, { prefix: '/v1/orders' });
  await server.register(shiftRoutes, { prefix: '/v1/shifts' });

  // Ruta de salud
  server.get('/health', async () => {
    return { status: 'ok' };
  });

  try {
    const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
    await server.listen({ port, host: '0.0.0.0' });
    console.log(`Servidor POS listo en http://localhost:${port}`);
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}

main();
