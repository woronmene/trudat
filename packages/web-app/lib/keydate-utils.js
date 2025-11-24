// KeyDate utility functions with proper title enforcement
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// KeyDate title constants for non-milestone types
const KEYDATE_TITLES = {
  VOTE_SURGE: 'Vote Surge',
  POLL_CREATED: 'Poll Created',
  POLL_CLOSED: 'Poll Closed',
  FIRST_100_VOTES: 'First 100 Votes'
};

// Utility function for creating KeyDates with proper titles
async function createKeyDate(pollNumber, date, type, description = null, milestone = null) {
  let title;
  if (type === 'MILESTONE') {
    title = `${milestone.toLocaleString()}th Vote`;
  } else {
    title = KEYDATE_TITLES[type];
  }
  if (!title) {
    throw new Error(`Invalid KeyDate type: ${type}. Valid types: ${Object.keys(KEYDATE_TITLES).join(', ')} or MILESTONE`);
  }

  try {
    // Delete any existing KeyDate for this poll and date and title
    await prisma.keyDate.deleteMany({
      where: {
        pollNumber,
        date: new Date(date),
        title
      }
    });

    // Create new KeyDate with proper title
    const keyDate = await prisma.keyDate.create({
      data: {
        pollNumber,
        date: new Date(date),
        title: title, // Store the resolved title string
        description: description || title
      }
    });

    console.log(`✅ Created KeyDate: ${title} for ${new Date(date).toLocaleDateString()}`);
    return keyDate;
  } catch (error) {
    console.error(`❌ Error creating KeyDate: ${error.message}`);
    throw error;
  }
}

// Main function to recalculate KeyDates for a poll
async function recalculateKeyDates(pollNumber) {
  try {
    console.log(`🔄 Recalculating KeyDates for poll: ${pollNumber}`);

    // Get poll details
    const poll = await prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      select: { id: true, title: true, createdAt: true, status: true }
    });

    if (!poll) {
      throw new Error(`Poll not found: ${pollNumber}`);
    }

    // Get all votes for this poll
    const votes = await prisma.vote.findMany({
      where: { pollNumber },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' }
    });

    if (votes.length === 0) {
      console.log(`⚠️  No votes found for poll: ${pollNumber}`);
      return;
    }

    // Group votes by date
    const votesByDate = {};
    votes.forEach(vote => {
      const date = vote.createdAt.toISOString().split('T')[0];
      votesByDate[date] = (votesByDate[date] || 0) + 1;
    });

    // Calculate average daily votes
    const totalDays = Object.keys(votesByDate).length;
    const totalVotes = votes.length;
    const averageDailyVotes = totalVotes / totalDays;

    console.log(`📊 Total votes: ${totalVotes}, Average daily votes: ${averageDailyVotes.toFixed(2)}`);

    // Clear existing KeyDates for this poll
    await prisma.keyDate.deleteMany({
      where: { pollNumber }
    });

    // 1. Always add "Poll Created" as the first KeyDate
    await createKeyDate(pollNumber, poll.createdAt, 'POLL_CREATED');

    // 2. Add "First 500 Votes" milestone
    let cumulativeVotes = 0;
    let first500Date = null;
    for (const [date, voteCount] of Object.entries(votesByDate)) {
      cumulativeVotes += voteCount;
      if (cumulativeVotes >= 500 && !first500Date) {
        first500Date = date;
        await createKeyDate(pollNumber, date, 'FIRST_500_VOTES');
        break;
      }
    }

    // 3. Add vote surge KeyDates (≥1.5× average)
    const surgeThreshold = averageDailyVotes * 1.5;
    for (const [date, voteCount] of Object.entries(votesByDate)) {
      if (voteCount >= surgeThreshold) {
        await createKeyDate(pollNumber, date, 'VOTE_SURGE');
      }
    }

    // 4. Add dynamic milestone KeyDates
    const milestoneSteps = [1000, 2000, 5000, 10000, 50000, 100000];
    let nextMilestone = 1000;
    let milestoneIndex = 0;
    cumulativeVotes = 0;
    for (const [date, voteCount] of Object.entries(votesByDate)) {
      cumulativeVotes += voteCount;
      while (cumulativeVotes >= nextMilestone) {
        await createKeyDate(pollNumber, date, 'MILESTONE', null, nextMilestone);
        // Increase milestone step
        if (milestoneIndex < milestoneSteps.length - 1) {
          milestoneIndex++;
          nextMilestone = milestoneSteps[milestoneIndex];
        } else {
          // After 100,000, increase by 100,000 each time
          nextMilestone += 100000;
        }
      }
    }

    // 5. Add "Poll Closed" if poll is not live
    if (poll.status !== 'live') {
      const lastVoteDate = Object.keys(votesByDate).sort().pop();
      if (lastVoteDate) {
        await createKeyDate(pollNumber, lastVoteDate, 'POLL_CLOSED');
      }
    }

    console.log(`✅ KeyDate recalculation completed for poll: ${pollNumber}`);

  } catch (error) {
    console.error(`❌ Error recalculating KeyDates: ${error.message}`);
    throw error;
  }
}

module.exports = {
  createKeyDate,
  recalculateKeyDates,
  KEYDATE_TITLES,
  prisma
}; 