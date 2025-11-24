const { MongoClient } = require('mongodb');
require('dotenv').config({ path: '.env.local' });

async function checkKeyDates() {
  const client = new MongoClient(process.env.DATABASE_URL);
  
  try {
    await client.connect();
    const db = client.db();
    const keyDatesCollection = db.collection('KeyDate');
    // Get all key dates
    const keyDates = await keyDatesCollection.find({}).toArray();
    if (keyDates.length > 0) {
      const recentDates = keyDates
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 10);
      
      recentDates.forEach((keyDate, index) => {
        const date = new Date(keyDate.date);
        const now = new Date();
        const daysDiff = Math.floor((date - now) / (1000 * 60 * 60 * 24));
      });
      
      // Check for upcoming key dates (next 30 days)
      const upcomingDates = keyDates.filter(keyDate => {
        const date = new Date(keyDate.date);
        const now = new Date();
        const daysDiff = Math.floor((date - now) / (1000 * 60 * 60 * 24));
        return daysDiff >= 0 && daysDiff <= 30;
      });
      if (upcomingDates.length > 0) {
        upcomingDates.forEach((keyDate, index) => {
          const date = new Date(keyDate.date);
          const now = new Date();
          const daysDiff = Math.floor((date - now) / (1000 * 60 * 60 * 24));
        });
      }
      
      // Check for past key dates
      const pastDates = keyDates.filter(keyDate => {
        const date = new Date(keyDate.date);
        const now = new Date();
        return date < now;
      });
      // Check key dates by user level
      const levelCounts = {};
      keyDates.forEach(keyDate => {
        const level = keyDate.userLevel || 'unknown';
        levelCounts[level] = (levelCounts[level] || 0) + 1;
      });
      Object.entries(levelCounts).forEach(([level, count]) => {
      });
    }
    
  } catch (error) {
    console.error('Error checking key dates:', error);
  } finally {
    await client.close();
  }
}

checkKeyDates(); 