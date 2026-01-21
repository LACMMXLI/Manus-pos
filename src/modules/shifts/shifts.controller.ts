import { FastifyRequest, FastifyReply } from 'fastify';
import { OpenShiftInput, CloseShiftInput } from './shifts.schema';

const MOCK_USER_ID = 1n;

export async function openShiftHandler(
  request: FastifyRequest<{ Body: OpenShiftInput }>,
  reply: FastifyReply
) {
  const { prisma } = request.server;
  
  const existingShift = await prisma.shift.findFirst({
    where: { status: 'OPEN' }
  });

  if (existingShift) {
    return reply.code(400).send({ error: 'Ya existe un turno abierto' });
  }

  const shift = await prisma.shift.create({
    data: {
      openingCash: request.body.openingCash,
      openedByUserId: MOCK_USER_ID,
      status: 'OPEN'
    }
  });

  return reply.code(201).send(JSON.parse(JSON.stringify(shift, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  )));
}

export async function closeShiftHandler(
  request: FastifyRequest<{ Body: CloseShiftInput }>,
  reply: FastifyReply
) {
  const { prisma } = request.server;

  const currentShift = await prisma.shift.findFirst({
    where: { status: 'OPEN' }
  });

  if (!currentShift) {
    return reply.code(400).send({ error: 'No hay un turno abierto para cerrar' });
  }

  const shift = await prisma.shift.update({
    where: { id: currentShift.id },
    data: {
      closingCashCounted: request.body.closingCashCounted,
      closedByUserId: MOCK_USER_ID,
      status: 'CLOSED',
      closedAt: new Date()
    }
  });

  return reply.code(200).send(JSON.parse(JSON.stringify(shift, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  )));
}

export async function getCurrentShiftHandler(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const shift = await request.server.prisma.shift.findFirst({
    where: { status: 'OPEN' },
    include: { openedBy: true }
  });

  if (!shift) {
    return reply.code(404).send({ error: 'No hay turno abierto' });
  }

  return reply.send(JSON.parse(JSON.stringify(shift, (key, value) =>
    typeof value === 'bigint' ? value.toString() : value
  )));
}
