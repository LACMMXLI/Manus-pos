import { FastifyInstance } from 'fastify';
import { openShiftHandler, closeShiftHandler, getCurrentShiftHandler } from './shifts.controller';
import { $ref } from './shifts.schema';

async function shiftRoutes(server: FastifyInstance) {
  server.post(
    '/open',
    {
      schema: {
        body: $ref('openShiftSchema'),
      },
    },
    openShiftHandler
  );

  server.post(
    '/close',
    {
      schema: {
        body: $ref('closeShiftSchema'),
      },
    },
    closeShiftHandler
  );

  server.get('/current', getCurrentShiftHandler);
}

export default shiftRoutes;
