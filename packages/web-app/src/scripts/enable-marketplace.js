#!/usr/bin/env node

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function enableMarketplace() {
  try {
    console.log('🔧 Enabling Marketplace feature...');

    // Enable marketplace feature flag
    const marketplaceFlag = await prisma.featureFlag.upsert({
      where: { name: 'MARKETPLACE_ENABLED' },
      update: { isEnabled: true },
      create: {
        name: 'MARKETPLACE_ENABLED',
        description: 'Enable the Marketplace feature for all users',
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: []
      }
    });

    console.log('✅ Marketplace feature enabled successfully!');
    console.log('📊 Feature flags updated:');
    console.log(`   - MARKETPLACE_ENABLED: ${marketplaceFlag.isEnabled}`);
    
    console.log('\n🌐 The marketplace should now be accessible at:');
    console.log('   http://localhost:3000/marketplace');
    
  } catch (error) {
    console.error('❌ Error enabling marketplace:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

async function disableMarketplace() {
  try {
    console.log('🔧 Disabling Marketplace feature...');

    // Disable marketplace feature flag
    const marketplaceFlag = await prisma.featureFlag.upsert({
      where: { name: 'MARKETPLACE_ENABLED' },
      update: { isEnabled: false },
      create: {
        name: 'MARKETPLACE_ENABLED',
        description: 'Enable the Marketplace feature for all users',
        isEnabled: false,
        rolloutPercentage: 0,
        targetUsers: []
      }
    });

    console.log('✅ Marketplace feature disabled successfully!');
    console.log('📊 Feature flags updated:');
    console.log(`   - MARKETPLACE_ENABLED: ${marketplaceFlag.isEnabled}`);
    
  } catch (error) {
    console.error('❌ Error disabling marketplace:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Check command line arguments
const command = process.argv[2];

if (command === 'disable') {
  disableMarketplace();
} else {
  enableMarketplace();
}
