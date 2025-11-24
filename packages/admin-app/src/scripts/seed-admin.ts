import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const ownerEmail = process.env.OWNER_ADMIN_EMAIL || 'ownerAdmin@trudat.ai';
  const plainPassword = process.env.OWNER_ADMIN_PASSWORD || '@Babasala123#';

  // Secure hash the provided password
  const hashedPassword = await bcrypt.hash(plainPassword, 12);

  // Ensure owner admin user exists
  const adminUser = await prisma.adminUser.upsert({
    where: { email: ownerEmail },
    update: { 
      hashedPassword,
      isActive: true,
      role: 'OwnerAdmin',
      displayName: 'Owner Admin'
    },
    create: {
      email: ownerEmail,
      hashedPassword,
      isActive: true,
      role: 'OwnerAdmin',
      displayName: 'Owner Admin'
    },
  });

  // Output one-time notice (no plaintext password stored in DB beyond hash)
  console.log(`Seeded Owner Admin: ${ownerEmail}`);
  console.log(`Default password: ${plainPassword}`);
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


