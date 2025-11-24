import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAnyRole } from '@/lib/admin-guards';
import { writeAudit } from '@/lib/audit';

// Cron setting keys
const CRON_KEYDATE_FIRST_RUN = 'cron_keydate_first_run';
const CRON_KEYDATE_SECOND_RUN = 'cron_keydate_second_run';
const CRON_QUALITY_FIRST_RUN = 'cron_quality_first_run';
const CRON_QUALITY_SECOND_RUN = 'cron_quality_second_run';
const CRON_ANALYTICS_FIRST_RUN = 'cron_analytics_first_run';
const CRON_ANALYTICS_SECOND_RUN = 'cron_analytics_second_run';
const CRON_BIRTHDAY_RUN = 'cron_birthday_run';
const CRON_AGE_UPDATE_RUN = 'cron_age_update_run';
const CRON_MARKETPLACE_CLEANUP_RUN = 'cron_marketplace_cleanup_run';
const CRON_SUBSCRIPTION_RUN = 'cron_subscription_run';
const CRON_MARKER_VALIDATION_RUN = 'cron_marker_validation_run';
const CRON_POLL_PROCESSING_RUN = 'cron_poll_processing_run';

export async function GET() {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'CRON_SETTINGS_GET', outcome: 'FORBIDDEN' });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    // Get current cron settings
    const [
      keyDateFirst, keyDateSecond, 
      qualityFirst, qualitySecond,
      analyticsFirst, analyticsSecond,
      birthdayRun, ageUpdateRun,
      marketplaceCleanupRun, subscriptionRun,
      markerValidationRun, pollProcessingRun
    ] = await Promise.all([
      prisma.systemSettings.findUnique({ where: { key: CRON_KEYDATE_FIRST_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_KEYDATE_SECOND_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_QUALITY_FIRST_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_QUALITY_SECOND_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_ANALYTICS_FIRST_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_ANALYTICS_SECOND_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_BIRTHDAY_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_AGE_UPDATE_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_MARKETPLACE_CLEANUP_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_SUBSCRIPTION_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_MARKER_VALIDATION_RUN } }),
      prisma.systemSettings.findUnique({ where: { key: CRON_POLL_PROCESSING_RUN } })
    ]);

    const settings = {
      keyDate: {
        firstRunTime: keyDateFirst?.value || '02:00',
        secondRunTime: keyDateSecond?.value || '14:00'
      },
      qualityScore: {
        firstRunTime: qualityFirst?.value || '03:00',
        secondRunTime: qualitySecond?.value || '15:00'
      },
      analytics: {
        firstRunTime: analyticsFirst?.value || '06:00',
        secondRunTime: analyticsSecond?.value || '18:00'
      },
      birthday: {
        runTime: birthdayRun?.value || '09:00'
      },
      ageUpdate: {
        runTime: ageUpdateRun?.value || '01:00'
      },
      marketplaceCleanup: {
        runTime: marketplaceCleanupRun?.value || '23:00'
      },
      subscription: {
        runTime: subscriptionRun?.value || '00:00'
      },
      markerValidation: {
        runTime: markerValidationRun?.value || '04:00'
      },
      pollProcessing: {
        runTime: pollProcessingRun?.value || '05:00'
      }
    };

    await writeAudit({ adminId: admin.id, action: 'CRON_SETTINGS_GET', outcome: 'SUCCESS' });
    return NextResponse.json(settings);
  } catch (error) {
    console.error('Error fetching cron settings:', error);
    await writeAudit({ adminId: admin.id, action: 'CRON_SETTINGS_GET', outcome: 'ERROR', metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Failed to fetch cron settings' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'SystemAdmin']);
  if (!allowed || !admin) {
    await writeAudit({ adminId: admin?.id ?? null, action: 'CRON_SETTINGS_UPDATE', outcome: 'FORBIDDEN', req: request });
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { 
      keyDate, qualityScore, analytics, birthday, ageUpdate, 
      marketplaceCleanup, subscription, markerValidation, pollProcessing 
    } = body;

    // Validate time format (HH:MM)
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    const times = [
      keyDate?.firstRunTime, keyDate?.secondRunTime,
      qualityScore?.firstRunTime, qualityScore?.secondRunTime,
      analytics?.firstRunTime, analytics?.secondRunTime,
      birthday?.runTime, ageUpdate?.runTime,
      marketplaceCleanup?.runTime, subscription?.runTime,
      markerValidation?.runTime, pollProcessing?.runTime
    ].filter(Boolean);

    for (const time of times) {
      if (time && !timeRegex.test(time)) {
        return NextResponse.json({ error: 'Invalid time format. Use HH:MM format.' }, { status: 400 });
      }
    }

    // Update cron settings
    await Promise.all([
      prisma.systemSettings.upsert({
        where: { key: CRON_KEYDATE_FIRST_RUN },
        update: { value: keyDate?.firstRunTime || '02:00', updatedBy: admin.id },
        create: { 
          key: CRON_KEYDATE_FIRST_RUN, 
          value: keyDate?.firstRunTime || '02:00', 
          description: 'Key date generation first run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_KEYDATE_SECOND_RUN },
        update: { value: keyDate?.secondRunTime || '14:00', updatedBy: admin.id },
        create: { 
          key: CRON_KEYDATE_SECOND_RUN, 
          value: keyDate?.secondRunTime || '14:00', 
          description: 'Key date generation second run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_QUALITY_FIRST_RUN },
        update: { value: qualityScore?.firstRunTime || '03:00', updatedBy: admin.id },
        create: { 
          key: CRON_QUALITY_FIRST_RUN, 
          value: qualityScore?.firstRunTime || '03:00', 
          description: 'Quality score calculation first run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_QUALITY_SECOND_RUN },
        update: { value: qualityScore?.secondRunTime || '15:00', updatedBy: admin.id },
        create: { 
          key: CRON_QUALITY_SECOND_RUN, 
          value: qualityScore?.secondRunTime || '15:00', 
          description: 'Quality score calculation second run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      // Analytics settings
      prisma.systemSettings.upsert({
        where: { key: CRON_ANALYTICS_FIRST_RUN },
        update: { value: analytics?.firstRunTime || '06:00', updatedBy: admin.id },
        create: { 
          key: CRON_ANALYTICS_FIRST_RUN, 
          value: analytics?.firstRunTime || '06:00', 
          description: 'Analytics processing first run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_ANALYTICS_SECOND_RUN },
        update: { value: analytics?.secondRunTime || '18:00', updatedBy: admin.id },
        create: { 
          key: CRON_ANALYTICS_SECOND_RUN, 
          value: analytics?.secondRunTime || '18:00', 
          description: 'Analytics processing second run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      // Single run time settings
      prisma.systemSettings.upsert({
        where: { key: CRON_BIRTHDAY_RUN },
        update: { value: birthday?.runTime || '09:00', updatedBy: admin.id },
        create: { 
          key: CRON_BIRTHDAY_RUN, 
          value: birthday?.runTime || '09:00', 
          description: 'Birthday notifications run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_AGE_UPDATE_RUN },
        update: { value: ageUpdate?.runTime || '01:00', updatedBy: admin.id },
        create: { 
          key: CRON_AGE_UPDATE_RUN, 
          value: ageUpdate?.runTime || '01:00', 
          description: 'User age update run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_MARKETPLACE_CLEANUP_RUN },
        update: { value: marketplaceCleanup?.runTime || '23:00', updatedBy: admin.id },
        create: { 
          key: CRON_MARKETPLACE_CLEANUP_RUN, 
          value: marketplaceCleanup?.runTime || '23:00', 
          description: 'Marketplace cleanup run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_SUBSCRIPTION_RUN },
        update: { value: subscription?.runTime || '00:00', updatedBy: admin.id },
        create: { 
          key: CRON_SUBSCRIPTION_RUN, 
          value: subscription?.runTime || '00:00', 
          description: 'Subscription processing run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_MARKER_VALIDATION_RUN },
        update: { value: markerValidation?.runTime || '04:00', updatedBy: admin.id },
        create: { 
          key: CRON_MARKER_VALIDATION_RUN, 
          value: markerValidation?.runTime || '04:00', 
          description: 'Marker validation run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      }),
      prisma.systemSettings.upsert({
        where: { key: CRON_POLL_PROCESSING_RUN },
        update: { value: pollProcessing?.runTime || '05:00', updatedBy: admin.id },
        create: { 
          key: CRON_POLL_PROCESSING_RUN, 
          value: pollProcessing?.runTime || '05:00', 
          description: 'Poll processing run time',
          category: 'cron',
          isAdminOnly: true,
          createdBy: admin.id,
          updatedBy: admin.id
        }
      })
    ]);

    await writeAudit({ 
      adminId: admin.id, 
      action: 'CRON_SETTINGS_UPDATE', 
      outcome: 'SUCCESS', 
      req: request,
      metadata: { 
        keyDate, qualityScore, analytics, birthday, ageUpdate, 
        marketplaceCleanup, subscription, markerValidation, pollProcessing 
      }
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating cron settings:', error);
    await writeAudit({ adminId: admin.id, action: 'CRON_SETTINGS_UPDATE', outcome: 'ERROR', req: request, metadata: { error: String(error) } });
    return NextResponse.json({ error: 'Failed to update cron settings' }, { status: 500 });
  }
}
