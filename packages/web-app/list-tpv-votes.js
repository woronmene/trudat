const { MongoClient } = require('mongodb');

async function listTpvVotes() {
  const pollNumber = 'RnbD_S90Bc6FlqbZQHBpWsoo';
  
  try {
    // Connect to MongoDB
    const MONGODB_ATLAS_URL = "mongodb+srv://akinsaluk:OUZnWWDWgdxILMHw@trudat.7u7yohs.mongodb.net/trudat?retryWrites=true&w=majority";
    const client = new MongoClient(MONGODB_ATLAS_URL);
    await client.connect();
    const db = client.db('trudat');

    console.log(`🔍 Listing TPV votes for poll: ${pollNumber}\n`);

    // Get data from TPVVoteIndex collection for this poll
    const tpvVoteIndex = db.collection('TPVVoteIndex');
    
    // Get all records for this poll, sorted by date
    const allRecords = await tpvVoteIndex.find({ pollNumber })
      .sort({ createdAt: 1 })
      .toArray();

    console.log(`📊 Total TPV records found: ${allRecords.length}\n`);

    if (allRecords.length === 0) {
      console.log('❌ No TPV records found for this poll');
      await client.close();
      return;
    }

    // Group by date for better display
    const votesByDate = {};
    
    allRecords.forEach((record, index) => {
      const date = new Date(record.createdAt).toISOString().split('T')[0];
      const time = new Date(record.createdAt).toTimeString().split(' ')[0];
      
      if (!votesByDate[date]) {
        votesByDate[date] = [];
      }
      
      votesByDate[date].push({
        index: index + 1,
        time: time,
        userId: record.userId,
        location: record.location,
        isSentimentChange: record.isSentimentChange,
        voteSequence: record.voteSequence,
        optionId: record.optionId
      });
    });

    // Display votes grouped by date
    Object.keys(votesByDate).sort().forEach(date => {
      console.log(`📅 ${date} (${votesByDate[date].length} votes):`);
      console.log('─'.repeat(80));
      
      votesByDate[date].forEach(vote => {
        const location = vote.location?.country || 'Unknown';
        const city = vote.location?.city || '';
        const sentimentFlag = vote.isSentimentChange ? ' 🔄' : '';
        const sequence = vote.voteSequence > 1 ? ` (seq: ${vote.voteSequence})` : '';
        
        console.log(`  ${vote.index.toString().padStart(2)}. ${vote.time} | ${location}${city ? ` (${city})` : ''} | User: ${vote.userId}${sentimentFlag}${sequence}`);
      });
      
      console.log('');
    });

    // Summary statistics
    console.log('📈 SUMMARY STATISTICS:');
    console.log('─'.repeat(80));
    
    const uniqueVoters = new Set(allRecords.map(record => record.userId));
    const sentimentChanges = allRecords.filter(record => record.isSentimentChange === true).length;
    const locations = new Set(allRecords.map(record => record.location?.country).filter(Boolean));
    
    console.log(`Total votes: ${allRecords.length}`);
    console.log(`Unique voters: ${uniqueVoters.size}`);
    console.log(`Sentiment changes: ${sentimentChanges}`);
    console.log(`Countries: ${Array.from(locations).join(', ')}`);
    
    // Location breakdown
    console.log('\n🌍 LOCATION BREAKDOWN:');
    console.log('─'.repeat(80));
    
    const locationCounts = {};
    allRecords.forEach(record => {
      const country = record.location?.country || 'Unknown';
      locationCounts[country] = (locationCounts[country] || 0) + 1;
    });
    
    Object.entries(locationCounts)
      .sort(([,a], [,b]) => b - a)
      .forEach(([country, count]) => {
        console.log(`${country}: ${count} votes`);
      });

    await client.close();

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Run the script
listTpvVotes(); 