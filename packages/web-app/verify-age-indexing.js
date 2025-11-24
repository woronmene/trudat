#!/usr/bin/env node

/**
 * Verify Age Indexing Script
 * 
 * Quick verification that all votes have proper age groups.
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";

async function verifyAgeIndexing() {
  console.log('✅ VERIFYING AGE INDEXING');
  console.log('=========================\n');

  let mongoClient;
  
  try {
    // Connect to MongoDB
    mongoClient = new MongoClient(MONGODB_URI);
    await mongoClient.connect();
    const db = mongoClient.db('trudat');
    const tpvCollection = db.collection('TPVVoteIndexDemographic');

    // Check total votes
    const totalVotes = await tpvCollection.countDocuments();
    console.log(`📊 Total votes: ${totalVotes}`);

    // Check votes with unknown age groups
    const unknownAgeGroups = await tpvCollection.countDocuments({
      'demographics.ageGroup': 'unknown'
    });

    console.log(`⚠️  Votes with unknown age groups: ${unknownAgeGroups}`);

    // Check votes with null age groups
    const nullAgeGroups = await tpvCollection.countDocuments({
      'demographics.ageGroup': null
    });

    console.log(`⚠️  Votes with null age groups: ${nullAgeGroups}`);

    // Check votes with missing age groups
    const missingAgeGroups = await tpvCollection.countDocuments({
      $or: [
        { 'demographics.ageGroup': { $exists: false } },
        { 'demographics.ageGroup': null },
        { 'demographics.ageGroup': 'unknown' }
      ]
    });

    console.log(`⚠️  Votes missing age groups: ${missingAgeGroups}`);

    // Get age group distribution
    const ageGroupStats = await tpvCollection.aggregate([
      {
        $group: {
          _id: '$demographics.ageGroup',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]).toArray();

    console.log('\n📅 Age Group Distribution:');
    ageGroupStats.forEach(stat => {
      const percentage = ((stat.count / totalVotes) * 100).toFixed(1);
      console.log(`   ${stat._id}: ${stat.count} votes (${percentage}%)`);
    });

    // Check if all votes have age data
    const votesWithAge = await tpvCollection.countDocuments({
      'demographics.age': { $exists: true, $ne: null }
    });

    console.log(`\n📊 Votes with age data: ${votesWithAge}/${totalVotes}`);

    // Final verification
    const properlyIndexed = totalVotes - missingAgeGroups;
    const percentageIndexed = ((properlyIndexed / totalVotes) * 100).toFixed(1);

    console.log(`\n🎯 FINAL VERIFICATION:`);
    console.log(`   ✅ Properly indexed: ${properlyIndexed}/${totalVotes} (${percentageIndexed}%)`);
    
    if (missingAgeGroups === 0) {
      console.log(`   🎉 ALL VOTES ARE PROPERLY INDEXED BY AGE!`);
    } else {
      console.log(`   ⚠️  ${missingAgeGroups} votes still need age indexing`);
    }

  } catch (error) {
    console.error('❌ Verification failed:', error);
  } finally {
    if (mongoClient) await mongoClient.close();
  }
}

verifyAgeIndexing(); 