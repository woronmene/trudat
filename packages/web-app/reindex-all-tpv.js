#!/usr/bin/env node

/**
 * Re-index All TPV Script
 * 
 * This script completely re-indexes ALL votes in the TPV collection
 * using the new unified geocoding service for maximum accuracy.
 */

const { PrismaClient } = require('@prisma/client');
const { MongoClient } = require('mongodb');

const prisma = new PrismaClient();
const MONGODB_URI = "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

// Import the unified geocoding service
const { UnifiedGeocodingService } = require('../packages/shared/dist/lib/unified-geocoding-service');

// Use the robust geocoding service
async function getCountryFromCoordinates(lat, lng) {
  if (!lat || !lng) return 'Unknown';
  
  try {
    const result = await UnifiedGeocodingService.getLocationFromCoordinates(lat, lng, {
      useMapbox: true,
      useDatabase: false,
      cacheResults: false
    });
    
    return result.country !== 'Unknown' ? result.country : 'Others';
  } catch (error) {
    console.warn(`Geocoding failed for (${lat}, ${lng}):`, error.message);
  return 'Others';
  }
}

async function reindexAllTPV() {
  console.log('🔄 RE-INDEXING ALL TPV DATA');
  console.log('============================\n');

  let mongoClient;
  
  try {
    // Connect to MongoDB
    mongoClient = new MongoClient(MONGODB_URI);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    const tpvCollection = db.collection('TPVVoteIndexDemographic');

    // Clear existing TPV data
    console.log('🗑️  Clearing existing TPV data...');
    await tpvCollection.deleteMany({});
    console.log('✅ Existing TPV data cleared');

    // Get all votes with location data
    const votes = await prisma.vote.findMany({
      where: {
        latitude: { not: 0 },
        longitude: { not: 0 }
      },
      select: {
        id: true,
        pollNumber: true,
        latitude: true,
        longitude: true,
        createdAt: true,
        userId: true,
        optionId: true
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    console.log(`📊 Found ${votes.length} votes to re-index`);

    // Get user demographics
    const users = await prisma.user.findMany({
      select: {
        id: true,
        gender: true,
        dateOfBirth: true,
        userLevel: true,
        ethnicity: true
      }
    });

    const userMap = new Map(users.map(user => [user.id, user]));

    // Process votes in batches
    const batchSize = 100;
    let processedCount = 0;
    let countryStats = {};

    for (let i = 0; i < votes.length; i += batchSize) {
      const batch = votes.slice(i, i + batchSize);
      
      for (const vote of batch) {
        try {
          const country = getCountryFromCoordinates(vote.latitude, vote.longitude);
          const user = userMap.get(vote.userId);
          
          // Calculate age
          let age = null;
          let ageGroup = null;
          if (user?.dateOfBirth) {
            const birthDate = new Date(user.dateOfBirth);
            const today = new Date();
            age = today.getFullYear() - birthDate.getFullYear();
            
            if (age < 18) ageGroup = 'under_18';
            else if (age < 25) ageGroup = '18_24';
            else if (age < 35) ageGroup = '25_34';
            else if (age < 45) ageGroup = '35_44';
            else if (age < 55) ageGroup = '45_54';
            else if (age < 65) ageGroup = '55_64';
            else ageGroup = '65_plus';
          }

          // Create TPV record
          const tpvRecord = {
            voteId: vote.id,
            userId: vote.userId,
            pollNumber: vote.pollNumber,
            optionId: vote.optionId,
            latitude: vote.latitude,
            longitude: vote.longitude,
            createdAt: vote.createdAt,
            location: {
              country: country,
              countryCode: country === 'Nigeria' ? 'NG' : 
                           country === 'United States' ? 'US' : 
                           country === 'United Kingdom' ? 'GB' : 
                           country === 'Ghana' ? 'GH' : 
                           country === 'South Africa' ? 'ZA' : 
                           country === 'Kenya' ? 'KE' : 
                           country === 'Egypt' ? 'EG' : 
                           country === 'Japan' ? 'JP' : 
                           country === 'Germany' ? 'DE' : 
                           country === 'Greece' ? 'GR' : 
                           country === 'Singapore' ? 'SG' : 
                           country === 'Turkey' ? 'TR' : 
                           country === 'Canada' ? 'CA' : 
                           country === 'France' ? 'FR' : 
                           country === 'China' ? 'CN' : 
                           country === 'India' ? 'IN' : 
                           country === 'Brazil' ? 'BR' : 
                           country === 'Argentina' ? 'AR' : 
                           country === 'Ukraine' ? 'UA' : 
                           country === 'Australia' ? 'AU' : 'UNK',
              continent: country === 'Nigeria' || country === 'Ghana' || country === 'South Africa' || country === 'Kenya' || country === 'Egypt' ? 'Africa' :
                         country === 'United States' || country === 'Canada' ? 'North America' :
                         country === 'United Kingdom' || country === 'Germany' || country === 'France' || country === 'Greece' || country === 'Turkey' || country === 'Ukraine' ? 'Europe' :
                         country === 'Japan' || country === 'Singapore' || country === 'China' || country === 'India' ? 'Asia' :
                         country === 'Brazil' || country === 'Argentina' ? 'South America' :
                         country === 'Australia' ? 'Oceania' : 'Unknown',
              coordinates: {
                latitude: vote.latitude,
                longitude: vote.longitude
              }
            },
            demographics: {
              gender: user?.gender || 'unknown',
              age: age,
              ageGroup: ageGroup,
              userLevel: user?.userLevel || 'unknown',
              ethnicity: user?.ethnicity || 'unknown'
            },
            voteSequence: 1,
            isSentimentChange: false,
            previousOptionId: null,
            updatedAt: new Date()
          };

          await tpvCollection.insertOne(tpvRecord);
          
          // Track country statistics
          countryStats[country] = (countryStats[country] || 0) + 1;
          processedCount++;

        } catch (error) {
          console.error(`❌ Error processing vote ${vote.id}:`, error.message);
        }
      }

      console.log(`📈 Processed ${processedCount}/${votes.length} votes (${Math.round(processedCount/votes.length*100)}%)`);
    }

    console.log('\n✅ RE-INDEXING COMPLETED!');
    console.log(`📊 Total votes re-indexed: ${processedCount}`);

    console.log('\n🌍 Country distribution:');
    Object.entries(countryStats)
      .sort(([,a], [,b]) => b - a)
      .forEach(([country, count]) => {
        console.log(`   ${country}: ${count} votes`);
      });

    // Verify the re-indexing
    const totalTPVRecords = await tpvCollection.countDocuments();
    console.log(`\n📈 Total TPV records: ${totalTPVRecords}`);

    const uniqueCountries = await tpvCollection.distinct('location.country');
    console.log(`🌍 Unique countries: ${uniqueCountries.length}`);
    console.log('Countries:', uniqueCountries.join(', '));

  } catch (error) {
    console.error('❌ Re-indexing failed:', error);
  } finally {
    if (mongoClient) await mongoClient.close();
    await prisma.$disconnect();
  }
}

reindexAllTPV(); 