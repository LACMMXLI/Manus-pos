import { FastifyInstance } from 'fastify';
import { createOrderHandler, payOrderHandler } from './orders.controller';
import { $ref } from './orders.schema';

async function orderRoutes(server: FastifyInstance) {
  server.post(
    '/',
    {
      schema: {
        body: $ref('createOrderSchema'),
      },
    },
    createOrderHandler
  );

  server.post(
    '/:id/pay',
    {
      schema: {
        params: $ref('payOrderParamsSchema'),
        body: $ref('payOrderBodySchema'),
      },
    },
    payOrderHandler
  );
}

export default orderRoutes;
