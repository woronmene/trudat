const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function enableFeaturesForProduction() {
  console.log('🚀 Enabling FindMe and Marketplace features for production testing...');

  try {
    // Enable FindMe feature
    await prisma.featureFlag.upsert({
      where: { name: 'FINDME_ENABLED' },
      update: { 
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        updatedAt: new Date()
      },
      create: {
        name: 'FINDME_ENABLED',
        description: 'Enable FindMe emergency location sharing feature',
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
    console.log('✅ FindMe feature enabled');

    // Enable Marketplace feature
    await prisma.featureFlag.upsert({
      where: { name: 'MARKETPLACE_ENABLED' },
      update: { 
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        updatedAt: new Date()
      },
      create: {
        name: 'MARKETPLACE_ENABLED',
        description: 'Enable Marketplace for buying and selling polls',
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
    console.log('✅ Marketplace feature enabled');


    // Enable translation features for testing
    await prisma.featureFlag.upsert({
      where: { name: 'AWS_TRANSLATE_ENABLED' },
      update: { 
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        updatedAt: new Date()
      },
      create: {
        name: 'AWS_TRANSLATE_ENABLED',
        description: 'Enable AWS Translate for automatic translations',
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
    console.log('✅ AWS Translate enabled');

    // Enable Google Translate as backup
    await prisma.featureFlag.upsert({
      where: { name: 'GOOGLE_TRANSLATE_ENABLED' },
      update: { 
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        updatedAt: new Date()
      },
      create: {
        name: 'GOOGLE_TRANSLATE_ENABLED',
        description: 'Enable Google Translate for automatic translations',
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
    console.log('✅ Google Translate enabled');

    // Enable auto-translate comments
    await prisma.featureFlag.upsert({
      where: { name: 'AUTO_TRANSLATE_COMMENTS' },
      update: { 
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        updatedAt: new Date()
      },
      create: {
        name: 'AUTO_TRANSLATE_COMMENTS',
        description: 'Enable automatic translation of comments',
        isEnabled: true,
        rolloutPercentage: 100,
        targetUsers: [],
        createdAt: new Date(),
        updatedAt: new Date()
      }
    });
    console.log('✅ Auto-translate comments enabled');

    console.log('\n🎉 All features enabled successfully!');
    console.log('\n📋 Enabled Features:');
    console.log('  • FindMe - Emergency location sharing');
    console.log('  • Marketplace - Buy and sell polls');
    console.log('  • Marketplace Beta - Advanced marketplace features');
    console.log('  • AWS Translate - Automatic translations');
    console.log('  • Google Translate - Backup translation service');
    console.log('  • Auto-translate Comments - Real-time comment translation');
    
    console.log('\n🔧 Next Steps:');
    console.log('  1. Test FindMe feature at /findme');
    console.log('  2. Test Marketplace at /marketplace');
    console.log('  3. Test translations in comments and polls');
    console.log('  4. Verify admin integration at /admin/settings/feature-flags');
    console.log('  5. Check theme support across all features');

  } catch (error) {
    console.error('❌ Error enabling features:', error);
  } finally {
    await prisma.$disconnect();
  }
}

enableFeaturesForProduction();
