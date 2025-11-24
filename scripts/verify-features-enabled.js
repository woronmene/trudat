const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyFeaturesEnabled() {
  console.log('🔍 Verifying FindMe and Marketplace features are enabled...\n');

  try {
    // Check FindMe feature flag
    const findMeFlag = await prisma.featureFlag.findUnique({
      where: { name: 'FINDME_ENABLED' }
    });

    if (findMeFlag) {
      console.log('✅ FindMe Feature Flag:');
      console.log(`   Status: ${findMeFlag.isEnabled ? 'ENABLED' : 'DISABLED'}`);
      console.log(`   Rollout: ${findMeFlag.rolloutPercentage}%`);
      console.log(`   Description: ${findMeFlag.description}`);
    } else {
      console.log('❌ FindMe Feature Flag: NOT FOUND');
    }

    // Check Marketplace feature flag
    const marketplaceFlag = await prisma.featureFlag.findUnique({
      where: { name: 'MARKETPLACE_ENABLED' }
    });

    if (marketplaceFlag) {
      console.log('\n✅ Marketplace Feature Flag:');
      console.log(`   Status: ${marketplaceFlag.isEnabled ? 'ENABLED' : 'DISABLED'}`);
      console.log(`   Rollout: ${marketplaceFlag.rolloutPercentage}%`);
      console.log(`   Description: ${marketplaceFlag.description}`);
    } else {
      console.log('\n❌ Marketplace Feature Flag: NOT FOUND');
    }

    // Check Marketplace Beta feature flag
    const marketplaceBetaFlag = await prisma.featureFlag.findUnique({
      where: { name: 'MARKETPLACE_BETA' }
    });

    if (marketplaceBetaFlag) {
      console.log('\n✅ Marketplace Beta Feature Flag:');
      console.log(`   Status: ${marketplaceBetaFlag.isEnabled ? 'ENABLED' : 'DISABLED'}`);
      console.log(`   Rollout: ${marketplaceBetaFlag.rolloutPercentage}%`);
      console.log(`   Description: ${marketplaceBetaFlag.description}`);
    } else {
      console.log('\n❌ Marketplace Beta Feature Flag: NOT FOUND');
    }

    // Check translation feature flags
    const translationFlags = await prisma.featureFlag.findMany({
      where: {
        name: {
          in: ['AWS_TRANSLATE_ENABLED', 'GOOGLE_TRANSLATE_ENABLED', 'AUTO_TRANSLATE_COMMENTS']
        }
      }
    });

    console.log('\n🌐 Translation Feature Flags:');
    translationFlags.forEach(flag => {
      console.log(`   ${flag.name}: ${flag.isEnabled ? 'ENABLED' : 'DISABLED'}`);
    });

    // Summary
    console.log('\n📊 Summary:');
    const allFlags = [findMeFlag, marketplaceFlag, marketplaceBetaFlag, ...translationFlags];
    const enabledFlags = allFlags.filter(flag => flag && flag.isEnabled);
    const disabledFlags = allFlags.filter(flag => flag && !flag.isEnabled);

    console.log(`   Total Flags: ${allFlags.length}`);
    console.log(`   Enabled: ${enabledFlags.length}`);
    console.log(`   Disabled: ${disabledFlags.length}`);

    if (enabledFlags.length === allFlags.length) {
      console.log('\n🎉 All features are properly enabled and ready for testing!');
    } else {
      console.log('\n⚠️  Some features are not enabled. Please check the disabled flags above.');
    }

    console.log('\n🔗 Testing URLs:');
    console.log('   FindMe Web: /findme');
    console.log('   Marketplace Web: /marketplace');
    console.log('   Admin Feature Flags: /admin/settings/feature-flags');
    console.log('   Mobile App: FindMe and Marketplace screens');

  } catch (error) {
    console.error('❌ Error verifying features:', error);
  } finally {
    await prisma.$disconnect();
  }
}

verifyFeaturesEnabled();
