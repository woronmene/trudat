import { NextRequest, NextResponse } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import prisma from '@/lib/prisma';
import { FEATURE_FLAGS } from '@trudat/shared';

async function getSetting(key: string, fallback: string): Promise<string> {
  try {
    const setting = await prisma.systemSettings.findFirst({ where: { key } });
    return setting?.value ?? fallback;
  } catch {
    return fallback;
  }
}

async function setSetting(key: string, value: string): Promise<void> {
  await prisma.systemSettings.upsert({
    where: { key },
    update: { value },
    create: { key, value, description: `Marketplace setting for ${key}`, category: 'marketplace' }
  });
}

async function updateFeatureFlag(flagName: string, enabled: boolean): Promise<void> {
  await prisma.featureFlag.upsert({
    where: { name: flagName },
    update: { isEnabled: enabled },
    create: { 
      name: flagName, 
      isEnabled: enabled,
      description: `Feature flag for ${flagName}`,
      rolloutPercentage: 100
    }
  });
}

export async function GET(_request: NextRequest) {
  try {
    await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
    
    // Check both system settings and feature flags for marketplace status
    const systemEnabled = await getSetting('marketplace_enabled', 'false') === 'true';
    const featureFlag = await prisma.featureFlag.findUnique({ 
      where: { name: FEATURE_FLAGS.MARKETPLACE_ENABLED } 
    });
    const isEnabled = systemEnabled || (featureFlag?.isEnabled ?? false);
    const allowBidding = await getSetting('marketplace_allow_bidding', 'true') === 'true';
    const allowDirectPurchase = await getSetting('marketplace_allow_direct', 'true') === 'true';
    const platformFeePercentage = parseFloat(await getSetting('marketplace_fee_percentage', '50')); // 50% platform, 50% seller
    const minimumListingPrice = parseFloat(await getSetting('marketplace_min_price', '1'));
    const listingDurationDays = parseInt(await getSetting('marketplace_duration_days', '30'));
    const autoApproveListings = await getSetting('marketplace_auto_approve', 'false') === 'true';
    const requireVerification = await getSetting('marketplace_require_verification', 'true') === 'true';
    const maxListingsPerUser = parseInt(await getSetting('marketplace_max_listings', '10'));

    return NextResponse.json({
      isEnabled,
      allowBidding,
      allowDirectPurchase,
      platformFeePercentage,
      minimumListingPrice,
      listingDurationDays,
      autoApproveListings,
      requireVerification,
      maxListingsPerUser,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await requireAnyRole(['ContentAdmin', 'SuperAdmin', 'OwnerAdmin']);
    
    const body = await request.json();
    
    // Update individual settings
    if (typeof body.isEnabled === 'boolean') {
      await setSetting('marketplace_enabled', body.isEnabled.toString());
      // Also update the feature flag
      await updateFeatureFlag(FEATURE_FLAGS.MARKETPLACE_ENABLED, body.isEnabled);
    }
    if (typeof body.allowBidding === 'boolean') {
      await setSetting('marketplace_allow_bidding', body.allowBidding.toString());
    }
    if (typeof body.allowDirectPurchase === 'boolean') {
      await setSetting('marketplace_allow_direct', body.allowDirectPurchase.toString());
    }
    if (typeof body.platformFeePercentage === 'number') {
      await setSetting('marketplace_fee_percentage', body.platformFeePercentage.toString());
    }
    if (typeof body.minimumListingPrice === 'number') {
      await setSetting('marketplace_min_price', body.minimumListingPrice.toString());
    }
    if (typeof body.listingDurationDays === 'number') {
      await setSetting('marketplace_duration_days', body.listingDurationDays.toString());
    }
    if (typeof body.autoApproveListings === 'boolean') {
      await setSetting('marketplace_auto_approve', body.autoApproveListings.toString());
    }
    if (typeof body.requireVerification === 'boolean') {
      await setSetting('marketplace_require_verification', body.requireVerification.toString());
    }
    if (typeof body.maxListingsPerUser === 'number') {
      await setSetting('marketplace_max_listings', body.maxListingsPerUser.toString());
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
