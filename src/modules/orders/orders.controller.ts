import { FastifyRequest, FastifyReply } from 'fastify';
import { createOrderTx, payOrderTx } from './orders.service';
import { CreateOrderInput, PayOrderBody, PayOrderParams } from './orders.schema';

const MOCK_USER_ID = 1n;

export async function createOrderHandler(
  request: FastifyRequest<{ Body: CreateOrderInput }>,
  reply: FastifyReply
) {
  try {
    const order = await request.server.prisma.$transaction(async (tx) => {
      return createOrderTx(tx, {
        createdByUserId: MOCK_USER_ID,
        items: request.body.items.map(i => ({
          productId: BigInt(i.productId),
          qty: i.qty,
          notes: i.notes
        })),
      });
    });
    
    // Convert BigInt to string for JSON serialization
    return reply.code(201).send(JSON.parse(JSON.stringify(order, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    )));
  } catch (error: any) {
    return reply.code(400).send({ error: error.message });
  }
}

export async function payOrderHandler(
  request: FastifyRequest<{ Params: PayOrderParams; Body: PayOrderBody }>,
  reply: FastifyReply
) {
  try {
    const id = BigInt(request.params.id);
    const { method, cashReceived } = request.body;

    const finalOrder = await request.server.prisma.$transaction(async (tx) => {
      return payOrderTx(tx, {
        orderId: id,
        method: method as "CASH" | "CARD",
        cashReceived: cashReceived || 0
      });
    });

    return reply.code(200).send(JSON.parse(JSON.stringify(finalOrder, (key, value) =>
      typeof value === 'bigint' ? value.toString() : value
    )));
  } catch (error: any) {
    return reply.code(400).send({ error: error.message });
  }
}
