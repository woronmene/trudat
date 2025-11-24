const { MongoClient } = require('mongodb');

const MONGODB_URL = 'mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority';

async function migrateToRealTime() {
  const client = new MongoClient(MONGODB_URL);
  
  try {
    await client.connect();
    const db = client.db('trudat');
    
    console.log('🚀 MIGRATING TO REAL-TIME SYSTEM\n');
    
    // Phase 1: Setup Infrastructure
    console.log('📊 Phase 1: Setting up infrastructure...');
    await setupInfrastructure(db);
    
    // Phase 2: Enhance TPV System
    console.log('📊 Phase 2: Enhancing TPV system...');
    await enhanceTPVSystem(db);
    
    // Phase 3: Initialize Counters for Existing Polls
    console.log('📊 Phase 3: Initializing counters for existing polls...');
    await initializeExistingPolls(db);
    
    // Phase 4: Enable Real-time for Test Poll
    console.log('📊 Phase 4: Enabling real-time for test poll...');
    await enableRealTimeForTestPoll(db);
    
    console.log('\n✅ Migration completed successfully!');
    
  } catch (error) {
    console.error('❌ Migration failed:', error);
  } finally {
    await client.close();
  }
}

async function setupInfrastructure(db) {
  // 1. Create PollSettings collection for feature flags
  console.log('  - Creating PollSettings collection...');
  await db.createCollection('PollSettings');
  
  // 2. Create GenderBreakdownCache collection
  console.log('  - Creating GenderBreakdownCache collection...');
  await db.createCollection('GenderBreakdownCache');
  
  // 3. Create indexes for PollSettings
  await db.collection('PollSettings').createIndex(
    { pollNumber: 1 },
    { background: true, name: 'poll_settings_lookup' }
  );
  
  // 4. Create indexes for GenderBreakdownCache
  await db.collection('GenderBreakdownCache').createIndex(
    { pollNumber: 1, locationFilter: 1 },
    { background: true, name: 'cache_lookup' }
  );
  
  await db.collection('GenderBreakdownCache').createIndex(
    { expiresAt: 1 },
    { background: true, name: 'cache_cleanup' }
  );
  
  console.log('  ✅ Infrastructure setup complete');
}

async function enhanceTPVSystem(db) {
  // 1. Add location fields to existing TPV documents
  console.log('  - Adding location fields to TPV system...');
  
  const updateResult = await db.collection('TPVVoteIndexDemographic').updateMany(
    { locationFilter: { $exists: false } },
    {
      $set: {
        locationFilter: "default",
        locationData: {
          country: null,
          city: null,
          state: null,
          coordinates: null
        },
        version: 2
      }
    }
  );
  
  console.log(`  - Updated ${updateResult.modifiedCount} TPV documents`);
  
  // 2. Create location-aware indexes
  console.log('  - Creating location-aware indexes...');
  
  await db.collection('TPVVoteIndexDemographic').createIndex(
    { pollNumber: 1, locationFilter: 1, createdAt: 1 },
    { background: true, name: 'location_poll_time' }
  );
  
  await db.collection('TPVVoteIndexDemographic').createIndex(
    { locationFilter: 1, demographics: 1, createdAt: 1 },
    { background: true, name: 'location_demographics_time' }
  );
  
  console.log('  ✅ TPV system enhanced');
}

async function initializeExistingPolls(db) {
  // Get all unique poll numbers from TPV
  const pollNumbers = await db.collection('TPVVoteIndexDemographic')
    .distinct('pollNumber');
  
  console.log(`  - Found ${pollNumbers.length} polls to initialize`);
  
  let processed = 0;
  const batchSize = 5; // Process in batches to avoid memory issues
  
  for (let i = 0; i < pollNumbers.length; i += batchSize) {
    const batch = pollNumbers.slice(i, i + batchSize);
    
    await Promise.all(batch.map(async (pollNumber) => {
      try {
        await initializePollCounters(db, pollNumber);
        processed++;
        
        if (processed % 10 === 0) {
          console.log(`  - Processed ${processed}/${pollNumbers.length} polls`);
        }
      } catch (error) {
        console.error(`  - Error initializing poll ${pollNumber}:`, error.message);
      }
    }));
  }
  
  console.log(`  ✅ Initialized counters for ${processed} polls`);
}

async function initializePollCounters(db, pollNumber) {
  // Get all unique votes for this poll
  const allVotes = await db.collection('TPVVoteIndexDemographic')
    .aggregate([
      {
        $match: { pollNumber }
      },
      {
        $sort: { userId: 1, createdAt: -1 }
      },
      {
        $group: {
          _id: "$userId",
          latestVote: { $first: "$$ROOT" }
        }
      }
    ]).toArray();
  
  // Initialize counters by location
  const countersByLocation = new Map();
  
  allVotes.forEach(vote => {
    const optionId = vote.latestVote.optionId;
    const gender = normalizeGender(vote.latestVote.demographics.gender);
    const locationFilter = vote.latestVote.locationFilter || 'default';
    
    if (!countersByLocation.has(locationFilter)) {
      countersByLocation.set(locationFilter, new Map());
    }
    
    const locationCounters = countersByLocation.get(locationFilter);
    
    if (!locationCounters.has(optionId)) {
      locationCounters.set(optionId, { male: 0, female: 0, other: 0, total: 0 });
    }
    
    const counter = locationCounters.get(optionId);
    counter[gender]++;
    counter.total++;
  });
  
  // Save counters for each location
  const currentHour = getCurrentHour();
  
  for (const [locationFilter, optionCounters] of countersByLocation) {
    for (const [optionId, counts] of optionCounters) {
      await db.collection('PollGenderCounters').updateOne(
        {
          pollNumber,
          optionId,
          locationFilter,
          timestamp: currentHour
        },
        {
          $set: {
            pollNumber,
            optionId,
            locationFilter,
            timestamp: currentHour,
            genderCounts: counts,
            totalVotes: counts.total,
            lastUpdated: new Date()
          }
        },
        { upsert: true }
      );
    }
  }
  
  // Create initial snapshots
  await createInitialSnapshots(db, pollNumber, countersByLocation);
}

async function createInitialSnapshots(db, pollNumber, countersByLocation) {
  const currentHour = getCurrentHour();
  
  for (const [locationFilter, optionCounters] of countersByLocation) {
    for (const [optionId, counts] of optionCounters) {
      await db.collection('PollGenderSnapshots').insertOne({
        pollNumber,
        optionId,
        locationFilter,
        timestamp: currentHour,
        genderCounts: counts,
        totalVotes: counts.total,
        snapshotType: 'initial',
        createdAt: new Date()
      });
    }
  }
}

async function enableRealTimeForTestPoll(db) {
  // Enable real-time for the test poll
  const testPollNumber = 'RnbD_S90Bc6FlqbZQHBpWsoo';
  
  await db.collection('PollSettings').updateOne(
    { pollNumber: testPollNumber },
    {
      $set: {
        realTimeEnabled: true,
        migratedAt: new Date(),
        version: 1
      }
    },
    { upsert: true }
  );
  
  console.log(`  ✅ Enabled real-time for test poll: ${testPollNumber}`);
}

// Utility functions
function getCurrentHour() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), 0, 0, 0);
}

function normalizeGender(gender) {
  if (!gender) return 'other';
  
  const normalized = gender.toLowerCase().trim();
  if (['male', 'm', 'man', 'men'].includes(normalized)) return 'male';
  if (['female', 'f', 'woman', 'women', 'w'].includes(normalized)) return 'female';
  return 'other';
}

// Run migration
migrateToRealTime(); 