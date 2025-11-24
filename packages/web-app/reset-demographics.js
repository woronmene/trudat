const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function resetDemographics() {
  try {
    console.log('🔄 Resetting demographics data...');
    
    // Delete all existing demographics records
    const deleteResult = await prisma.pollDemographics.deleteMany({});
    console.log(`🗑️ Deleted ${deleteResult.count} existing demographics records`);
    
    // Get all live polls
    const polls = await prisma.poll.findMany({
      where: {
        status: 'live'
      },
      include: {
        options: true
      }
    });
    
    console.log(`📊 Found ${polls.length} live polls to process`);
    
    let totalCreated = 0;
    
    for (const poll of polls) {
      console.log(`\n🎯 Processing poll: ${poll.title} (${poll.secureHash})`);
      
      // Create demographics records for each option
      for (const option of poll.options) {
        await prisma.pollDemographics.create({
          data: {
            pollNumber: poll.secureHash,
            optionId: option.id,
            maleCount: 0,
            femaleCount: 0,
            otherCount: 0,
            under18: 0,
            age18to24: 0,
            age25to34: 0,
            age35to44: 0,
            age45to54: 0,
            age55plus: 0,
            totalUniqueVoters: 0
          }
        });
        totalCreated++;
      }
      
      console.log(`✅ Created demographics for ${poll.options.length} options in poll ${poll.secureHash}`);
    }
    
    console.log(`\n🎉 Demographics reset completed! Created ${totalCreated} records`);
    
  } catch (error) {
    console.error('❌ Error resetting demographics:', error);
  } finally {
    await prisma.$disconnect();
  }
}

resetDemographics(); 