import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import logger from '@/shared/utils/logger';

const prisma = new PrismaClient();

async function main() {
  logger.info('🌱 Starting database seeding...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 12);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@senafin.com' },
    update: {},
    create: {
      email: 'admin@senafin.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN',
      isActive: true,
    },
  });

  // Create test user
  const userPassword = await bcrypt.hash('user123', 12);
  const testUser = await prisma.user.upsert({
    where: { email: 'user@senafin.com' },
    update: {},
    create: {
      email: 'user@senafin.com',
      password: userPassword,
      firstName: 'Test',
      lastName: 'User',
      role: 'USER',
      isActive: true,
    },
  });

  logger.info('✅ Database seeded successfully!');
  logger.info('👤 Admin user:', adminUser.email);
  logger.info('👤 Test user:', testUser.email);
  logger.info('🔑 Admin password: admin123');
  logger.info('🔑 User password: user123');
}

main()
  .catch((e) => {
    logger.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  }); 