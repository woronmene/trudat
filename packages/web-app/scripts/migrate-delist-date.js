// Migration script to add delistDate to existing PollListing records
// Run this after updating the Prisma schema

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function migrateDelistDates() {
  try {
    console.log('Starting delistDate migration...');

    // Get all listings that don't have a delistDate set
    const listings = await prisma.pollListing.findMany({
      where: {
        delistDate: null
      },
      select: {
        id: true,
        endDate: true
      }
    });

    console.log(`Found ${listings.length} listings to migrate`);

    let updated = 0;
    for (const listing of listings) {
      // Calculate delist date (endDate + 72 hours)
      const delistDate = new Date(listing.endDate.getTime() + (72 * 60 * 60 * 1000));

      await prisma.pollListing.update({
        where: { id: listing.id },
        data: { delistDate }
      });

      updated++;
      if (updated % 10 === 0) {
        console.log(`Updated ${updated}/${listings.length} listings...`);
      }
    }

    console.log(`Migration completed! Updated ${updated} listings.`);

  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migrateDelistDates();
