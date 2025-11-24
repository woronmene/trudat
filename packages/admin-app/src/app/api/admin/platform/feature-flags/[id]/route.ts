import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';
// System feature flags that cannot be deleted
const SYSTEM_FEATURE_FLAGS = [
  'MARKETPLACE_ENABLED',
  'SUBSCRIPTION_SYSTEM', 
  'REAL_TIME_ANALYTICS',
  'HEAT_MAP_VISUALIZATION',
  'USER_BEHAVIOR_ANALYTICS',
  'TRANSLATION_CACHE_ENABLED',
  'TRANSLATION_QUALITY_SCORE',
  'BOT_DETECTION',
  'CONTENT_MODERATION',
];

function isSystemFeatureFlag(flagName: string): boolean {
  return SYSTEM_FEATURE_FLAGS.includes(flagName);
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'FEATURE_FLAG_GET', outcome: 'FORBIDDEN', metadata: { id } });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const featureFlag = await prisma.featureFlag.findUnique({
      where: { id }
    });

    if (!featureFlag) {
      await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_GET', outcome: 'ERROR', metadata: { id, error: 'NOT_FOUND' } });
      return NextResponse.json({ error: 'Feature flag not found' }, { status: 404 });
    }

    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_GET', outcome: 'SUCCESS', metadata: { id } });
    return NextResponse.json(featureFlag);
  } catch (error) {
    console.error(`Error fetching feature flag ${id}:`, error);
    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_GET', outcome: 'ERROR', metadata: { id, error: String(error) } });
    return NextResponse.json({ error: 'Failed to fetch feature flag' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'FEATURE_FLAG_UPDATE', outcome: 'FORBIDDEN', req: request, metadata: { id } });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const body = await request.json();
  const { name, description, isEnabled, rolloutPercentage, targetUsers } = body;

  try {
    // Validate rollout percentage
    if (rolloutPercentage !== undefined && (rolloutPercentage < 0 || rolloutPercentage > 100)) {
      return NextResponse.json({ error: 'Rollout percentage must be between 0 and 100' }, { status: 400 });
    }

    const featureFlag = await prisma.featureFlag.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(isEnabled !== undefined && { isEnabled }),
        ...(rolloutPercentage !== undefined && { rolloutPercentage }),
        ...(targetUsers !== undefined && { targetUsers }),
        updatedBy: admin.id,
        updatedAt: new Date()
      }
    });

    await writeAudit({ 
      adminId: admin.id, 
      action: 'FEATURE_FLAG_UPDATE', 
      outcome: 'SUCCESS', 
      req: request, 
      metadata: { id, name: featureFlag.name } 
    });
    return NextResponse.json(featureFlag);
  } catch (error) {
    console.error(`Error updating feature flag ${id}:`, error);
    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_UPDATE', outcome: 'ERROR', req: request, metadata: { id, error: String(error) } });
    return NextResponse.json({ error: 'Failed to update feature flag' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'FEATURE_FLAG_DELETE', outcome: 'FORBIDDEN', req: request, metadata: { id } });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Check if this is a system-critical feature flag that cannot be deleted
    const flag = await prisma.featureFlag.findUnique({ where: { id } });
    if (!flag) {
      return NextResponse.json({ error: 'Feature flag not found' }, { status: 404 });
    }

    if (isSystemFeatureFlag(flag.name)) {
      await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_DELETE', outcome: 'ERROR', req: request, metadata: { id, error: 'System flag cannot be deleted' } });
      return NextResponse.json({ error: 'System feature flags cannot be deleted. You can only enable/disable them.' }, { status: 400 });
    }

    await prisma.featureFlag.delete({ where: { id } });
    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_DELETE', outcome: 'SUCCESS', req: request, metadata: { id } });
    return NextResponse.json({ message: 'Feature flag deleted successfully' });
  } catch (error) {
    console.error(`Error deleting feature flag ${id}:`, error);
    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_DELETE', outcome: 'ERROR', req: request, metadata: { id, error: String(error) } });
    return NextResponse.json({ error: 'Failed to delete feature flag' }, { status: 400 });
  }
}
