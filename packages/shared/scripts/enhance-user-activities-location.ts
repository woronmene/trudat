import { PrismaClient } from '@prisma/client';
import { UnifiedGeocodingService } from '../src/lib/unified-geocoding-service';

const prisma = new PrismaClient();

async function enhanceUserActivitiesLocation() {
  console.log('Starting to enhance UserActivity records with location details...');

  try {
    // Get all UserActivity records that have coordinates but missing location details
    const activities = await prisma.userActivity.findMany({
      where: {
        latitude: { not: null },
        longitude: { not: null },
        OR: [
          { country: null },
          { city: null },
          { region: null }
        ]
      },
      orderBy: {
        timestamp: 'desc'
      }
    });

    console.log(`Found ${activities.length} UserActivity records to enhance`);

    let enhanced = 0;
    let skipped = 0;
    let errors = 0;

    for (const activity of activities) {
      try {
        if (!activity.latitude || !activity.longitude) {
          skipped++;
          continue;
        }

        // Use the UnifiedGeocodingService to resolve location details
        const locationResult = await UnifiedGeocodingService.getLocationFromCoordinates(
          activity.latitude,
          activity.longitude,
          {
            useMapbox: true,
            useDatabase: true,
            cacheResults: true
          }
        );

        if (locationResult && locationResult.country !== 'Unknown') {
          // Update the UserActivity record with resolved location details
          await prisma.userActivity.update({
            where: { id: activity.id },
            data: {
              country: locationResult.country || activity.country,
              city: locationResult.city || activity.city,
              region: locationResult.region || activity.region,
              metadata: {
                ...(activity.metadata as any || {}),
                locationResolution: {
                  method: locationResult.method,
                  confidence: locationResult.confidence,
                  resolvedAt: new Date().toISOString()
                }
              }
            }
          });

          enhanced++;
          
          if (enhanced % 50 === 0) {
            console.log(`Enhanced ${enhanced} UserActivity records...`);
          }
        } else {
          skipped++;
        }
      } catch (error) {
        console.error(`Error enhancing UserActivity ${activity.id}:`, error);
        errors++;
      }
    }

    console.log(`✅ Enhancement complete!`);
    console.log(`- Enhanced: ${enhanced} UserActivity records`);
    console.log(`- Skipped: ${skipped} records (no location data or already resolved)`);
    console.log(`- Errors: ${errors} records`);

  } catch (error) {
    console.error('Error enhancing UserActivity records:', error);
  } finally {
    await prisma.$disconnect();
  }
}

// Run the enhancement script
enhanceUserActivitiesLocation();
