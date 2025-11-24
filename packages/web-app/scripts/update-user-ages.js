const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

/**
 * Update User Ages Script
 * 
 * This script updates all users' age field based on their dateOfBirth.
 * This will make age queries much faster since we're now using the age field
 * instead of calculating from dateOfBirth in real-time.
 */

async function updateUserAges() {
  try {
    console.log('🔄 UPDATING USER AGES FROM DATE OF BIRTH\n');
    
    // Get all users with dateOfBirth but missing or null age
    console.log('1️⃣ FETCHING USERS WITH DATE OF BIRTH:');
    
    const users = await prisma.user.findMany({
      where: {
        dateOfBirth: {
          not: null
        }
      },
      select: {
        id: true,
        email: true,
        dateOfBirth: true,
        age: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`✅ Found ${users.length} users with date of birth`);
    
    let updatedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    
    console.log('\n2️⃣ PROCESSING USERS:');
    
    for (const user of users) {
      try {
        // Calculate age from dateOfBirth
        const birthDate = new Date(user.dateOfBirth);
        const today = new Date();
        const age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        // Adjust age if birthday hasn't occurred this year
        const actualAge = monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate()) 
          ? age - 1 
          : age;
        
        // Only update if age is different or null
        if (user.age !== actualAge) {
          await prisma.user.update({
            where: {
              id: user.id
            },
            data: {
              age: actualAge
            }
          });
          
          updatedCount++;
          console.log(`✅ Updated ${user.email}: age ${user.age || 'null'} → ${actualAge}`);
        } else {
          skippedCount++;
          console.log(`⏭️  Skipped ${user.email}: age already correct (${actualAge})`);
        }
        
      } catch (error) {
        errorCount++;
        console.error(`❌ Error updating ${user.email}:`, error.message);
      }
    }
    
    console.log('\n3️⃣ SUMMARY:');
    console.log(`✅ Updated: ${updatedCount} users`);
    console.log(`⏭️  Skipped: ${skippedCount} users (already correct)`);
    console.log(`❌ Errors: ${errorCount} users`);
    console.log(`📊 Total processed: ${users.length} users`);
    
    // Verify the update
    console.log('\n4️⃣ VERIFICATION:');
    const usersWithAge = await prisma.user.count({
      where: {
        age: {
          not: null
        },
        dateOfBirth: {
          not: null
        }
      }
    });
    
    const usersWithoutAge = await prisma.user.count({
      where: {
        age: null,
        dateOfBirth: {
          not: null
        }
      }
    });
    
    console.log(`✅ Users with age field: ${usersWithAge}`);
    console.log(`⚠️  Users still missing age: ${usersWithoutAge}`);
    
    if (usersWithoutAge === 0) {
      console.log('\n🎉 SUCCESS: All users with dateOfBirth now have age field populated!');
      console.log('🚀 Age queries will now be much faster!');
    } else {
      console.log('\n⚠️  Some users still need age field updates');
    }
    
  } catch (error) {
    console.error('❌ Script failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the script
updateUserAges()
  .then(() => {
    console.log('\n✅ Script completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  });
