import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
  const password = await hash('admin123', 10);
  
  const admin = await prisma.admin.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      password,
      name: 'مدير المتجر',
    },
  });

  console.log('✅ Admin user created:', admin.username);
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
