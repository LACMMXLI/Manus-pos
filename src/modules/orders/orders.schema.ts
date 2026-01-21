import { z } from 'zod';
import { buildJsonSchemas } from 'fastify-zod';

const createOrderSchema = z.object({
  items: z.array(z.object({
    productId: z.string().or(z.number()),
    qty: z.number().int().positive(),
    notes: z.string().nullable().optional(),
  })).min(1, "La orden debe tener al menos un item."),
});

const payOrderParamsSchema = z.object({
  id: z.string().or(z.number()),
});

const payOrderBodySchema = z.object({
    method: z.enum(['CASH', 'CARD']),
    cashReceived: z.number().positive().optional(),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type PayOrderParams = z.infer<typeof payOrderParamsSchema>;
export type PayOrderBody = z.infer<typeof payOrderBodySchema>;

export const { schemas: orderSchemas, $ref } = buildJsonSchemas({
  createOrderSchema,
  payOrderParamsSchema,
  payOrderBodySchema,
}, { $id: 'OrderSchema' });
