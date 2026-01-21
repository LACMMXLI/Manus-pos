import { PrismaClient, Prisma } from "@prisma/client";

export type CreateOrderInput = {
  createdByUserId: bigint;
  items: Array<{ productId: bigint; qty: number; notes?: string | null }>;
};

export type PayOrderInput =
  | { orderId: bigint; method: "CARD" }
  | { orderId: bigint; method: "CASH"; cashReceived: number };

export async function createOrderTx(prisma: PrismaClient | Prisma.TransactionClient, input: CreateOrderInput) {
  // 1) Turno OPEN
  const shift = await prisma.shift.findFirst({
    where: { status: "OPEN" },
    select: { id: true },
  });
  if (!shift) throw new Error("NO_OPEN_SHIFT");

  // 2) Cargar productos (y validar activos)
  const productIds = input.items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, active: true },
    select: { id: true, name: true, price: true, active: true },
  });

  if (products.length !== new Set(productIds.map(id => id.toString())).size) {
    throw new Error("INVALID_OR_INACTIVE_PRODUCT");
  }

  // 3) Calcular totales usando snapshots
  const byId = new Map(products.map((p) => [p.id.toString(), p]));
  let subtotal = new Prisma.Decimal(0);

  const itemsToCreate = input.items.map((i) => {
    const p = byId.get(i.productId.toString())!;
    const line = p.price.mul(i.qty);
    subtotal = subtotal.add(line);

    return {
      productId: p.id,
      qty: i.qty,
      notes: i.notes ?? null,
      priceSnapshot: p.price,
      nameSnapshot: p.name,
    };
  });

  const total = subtotal;

  // 4) Folio consecutivo por turno
  const last = await prisma.order.findFirst({
    where: { shiftId: shift.id },
    orderBy: { folio: "desc" },
    select: { folio: true },
  });
  const nextFolio = (last?.folio ?? 0) + 1;

  // 5) Crear order + items
  const order = await prisma.order.create({
    data: {
      shiftId: shift.id,
      createdByUserId: input.createdByUserId,
      status: "OPEN",
      folio: nextFolio,
      subtotal,
      total,
      items: { create: itemsToCreate },
    },
    include: { items: true },
  });

  return order;
}

export async function payOrderTx(prisma: PrismaClient | Prisma.TransactionClient, input: PayOrderInput) {
  // 1) Leer la orden
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
    include: { shift: true, items: true },
  });
  if (!order) throw new Error("ORDER_NOT_FOUND");
  if (order.status !== "OPEN") throw new Error("ORDER_NOT_OPEN");
  if (order.shift.status !== "OPEN") throw new Error("SHIFT_NOT_OPEN");

  let paymentMethod: "CASH" | "CARD" = input.method;
  let cashReceived: Prisma.Decimal | null = null;
  let changeGiven: Prisma.Decimal | null = null;

  if (paymentMethod === "CASH") {
    const received = new Prisma.Decimal((input as any).cashReceived);
    if (received.lt(order.total)) throw new Error("INSUFFICIENT_CASH");
    cashReceived = received;
    changeGiven = received.sub(order.total);
  }

  // 2) Update atómico
  const updated = await prisma.order.update({
    where: { id: order.id },
    data: {
      status: "PAID",
      paymentMethod,
      cashReceived,
      changeGiven,
      paidAt: new Date(),
    },
    include: { items: true }
  });

  return updated;
}
