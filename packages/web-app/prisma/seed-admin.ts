import bcrypt from 'bcryptjs';
import { PrismaClient, AdminRole } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const email = process.env.OWNER_ADMIN_EMAIL || 'ownerAdmin@trudat.ai';
  const password = process.env.OWNER_ADMIN_PASSWORD || '@Babasala123#';

  const hashedPassword = await bcrypt.hash(password, 12);

  // Upsert OwnerAdmin
  const admin = await prisma.adminUser.upsert({
    where: { email },
    update: {
      hashedPassword,
      isActive: true,
      role: AdminRole.OwnerAdmin,
    },
    create: {
      email,
      hashedPassword,
      displayName: 'Owner Admin',
      role: AdminRole.OwnerAdmin,
      isActive: true,
    },
  });

  await prisma.adminActionLog.create({
    data: {
      adminId: admin.id,
      action: 'ADMIN_SEED_OWNER',
      targetType: 'AdminUser',
      targetId: admin.id,
      details: { email },
    },
  });

  console.log(`OwnerAdmin ready: ${email}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });


