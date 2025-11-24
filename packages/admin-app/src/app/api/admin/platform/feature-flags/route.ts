import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

export async function GET(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'FEATURE_FLAGS_LIST', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const featureFlags = await prisma.featureFlag.findMany({
      orderBy: { createdAt: 'desc' }
    });

    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAGS_LIST', outcome: 'SUCCESS' });
    return NextResponse.json({ featureFlags });
  } catch (error) {
    console.error('Error fetching feature flags:', error);
    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAGS_LIST', outcome: 'ERROR', metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Failed to fetch feature flags' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'FEATURE_FLAG_CREATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { name, description, isEnabled, rolloutPercentage, targetUsers } = body;

    // Validate required fields
    if (!name) {
      return NextResponse.json({ error: 'Feature flag name is required' }, { status: 400 });
    }

    // Validate rollout percentage
    if (rolloutPercentage !== undefined && (rolloutPercentage < 0 || rolloutPercentage > 100)) {
      return NextResponse.json({ error: 'Rollout percentage must be between 0 and 100' }, { status: 400 });
    }

    const featureFlag = await prisma.featureFlag.create({
      data: {
        name,
        description,
        isEnabled: isEnabled ?? false,
        rolloutPercentage: rolloutPercentage ?? 100,
        targetUsers: targetUsers ?? [],
        createdBy: admin.id,
        updatedBy: admin.id
      }
    });

    await writeAudit({ 
      adminId: admin.id, 
      action: 'FEATURE_FLAG_CREATE', 
      outcome: 'SUCCESS', 
      req: request, 
      metadata: { featureFlagId: featureFlag.id, name: featureFlag.name } 
    });
    return NextResponse.json(featureFlag, { status: 201 });
  } catch (error) {
    console.error('Error creating feature flag:', error);
    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_CREATE', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Failed to create feature flag' }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'FEATURE_FLAG_UPDATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { id, name, description, isEnabled, rolloutPercentage, targetUsers } = body;

    if (!id) {
      return NextResponse.json({ error: 'Feature flag ID is required' }, { status: 400 });
    }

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
      metadata: { featureFlagId: id, name: featureFlag.name } 
    });
    return NextResponse.json(featureFlag);
  } catch (error) {
    console.error('Error updating feature flag:', error);
    await writeAudit({ adminId: admin.id, action: 'FEATURE_FLAG_UPDATE', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Failed to update feature flag' }, { status: 400 });
  }
}
