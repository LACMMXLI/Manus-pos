import { z } from 'zod';
import { buildJsonSchemas } from 'fastify-zod';

const openShiftSchema = z.object({
  openingCash: z.number().min(0),
});

const closeShiftSchema = z.object({
  closingCashCounted: z.number().min(0),
});

export type OpenShiftInput = z.infer<typeof openShiftSchema>;
export type CloseShiftInput = z.infer<typeof closeShiftSchema>;

export const { schemas: shiftSchemas, $ref } = buildJsonSchemas({
  openShiftSchema,
  closeShiftSchema,
}, { $id: 'ShiftSchema' });
