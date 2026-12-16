import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminLevel = await prisma.level.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      description: 'Full system access',
      isActive: true,
    },
  });

  const managerLevel = await prisma.level.upsert({
    where: { name: 'MANAGER' },
    update: {},
    create: {
      name: 'MANAGER',
      description: 'Department or team manager',
      isActive: true,
    },
  });

  const userLevel = await prisma.level.upsert({
    where: { name: 'USER' },
    update: {},
    create: {
      name: 'USER',
      description: 'Standard user access',
      isActive: true,
    },
  });

  const passwordHash = await bcrypt.hash('Password@123', 10);

  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      name: 'Super Admin',
      email: 'admin@example.com',
      passwordHash,
      levelId: adminLevel.id,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'manager@example.com' },
    update: {},
    create: {
      name: 'Default Manager',
      email: 'manager@example.com',
      passwordHash,
      levelId: managerLevel.id,
      isActive: true,
    },
  });

  await prisma.user.upsert({
    where: { email: 'user@example.com' },
    update: {},
    create: {
      name: 'Default User',
      email: 'user@example.com',
      passwordHash,
      levelId: userLevel.id,
      isActive: true,
    },
  });

  console.log('Seeded levels (ADMIN, MANAGER, USER) and default users.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
