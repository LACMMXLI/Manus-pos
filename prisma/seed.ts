import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Iniciando seeding...');

  // 1. Crear Usuario Admin
  const admin = await prisma.user.upsert({
    where: { id: 1n },
    update: {},
    create: {
      id: 1n,
      name: 'Administrador',
      pinHash: '1234', // En producción usar hash real
      role: 'admin',
    },
  });
  console.log('Usuario admin creado:', admin.name);

  // 2. Crear Productos de prueba
  const products = [
    { name: 'Café Americano', price: 35.00, category: 'Bebidas' },
    { name: 'Capuchino', price: 45.00, category: 'Bebidas' },
    { name: 'Sandwich de Jamón', price: 65.00, category: 'Comida' },
    { name: 'Pastel de Chocolate', price: 55.00, category: 'Postres' },
  ];

  for (const p of products) {
    await prisma.product.create({
      data: p,
    });
  }
  console.log('Productos de prueba creados.');

  console.log('Seeding completado con éxito.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
