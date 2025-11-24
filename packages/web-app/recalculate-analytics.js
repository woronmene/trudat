const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// Quality score calculation function (JavaScript version)
function calculatePollQualityScore(poll) {
  // Vote-based stars (0-2 stars)
  let voteStars = 0;
  if (poll.voteCount >= 100000) {
    voteStars = 2;
  } else if (poll.voteCount >= 10000) {
    voteStars = 1;
  }

  // Comment-based star (0-1 star)
  const commentStar = (poll._count?.comments || 0) >= 999 ? 1 : 0;

  // High engagement star (0-1 star) for polls with 999+ comments within 48 hours
  const highEngagementStar = (poll._count?.comments || 0) >= 999 && 
    (new Date().getTime() - new Date(poll.createdAt).getTime()) <= 48 * 60 * 60 * 1000 ? 1 : 0;

  // Like/Dislike ratio star (0-1 star)
  const totalReactions = (poll._count?.likes || 0) + (poll._count?.dislikes || 0);
  const likeRatio = totalReactions > 0 ? (poll._count?.likes || 0) / totalReactions : 0;
  const likeDislikeStar = likeRatio >= 0.7 && totalReactions >= 100 ? 1 : 0;

  // Total score (0-5 stars)
  return voteStars + commentStar + highEngagementStar + likeDislikeStar;
}

async function recalculateAnalytics() {
  try {
    console.log('🔄 Starting analytics recalculation...\n');

    // Get all polls with their counts
    const polls = await prisma.poll.findMany({
      include: {
        options: {
          include: {
            votes: true
          }
        },
        votes: true,
        _count: {
          select: {
            votes: true,
            comments: true,
            likes: true,
            dislikes: true
          }
        }
      }
    });

    console.log(`Found ${polls.length} polls to process\n`);

    let processedPolls = 0;
    let updatedQualityScores = 0;
    let updatedKeyDates = 0;

    for (const poll of polls) {
      console.log(`📊 Processing poll: "${poll.title}" (${poll.id})`);
      
      // Calculate total votes for this poll
      const totalVotes = poll.votes.length;
      const uniqueVoters = new Set(poll.votes.map(v => v.userId)).size;
      
      console.log(`   Total votes: ${totalVotes}, Unique voters: ${uniqueVoters}`);

      // Prepare poll data for quality score calculation
      const pollData = {
        voteCount: totalVotes,
        createdAt: poll.createdAt,
        endDate: poll.endDate,
        status: poll.status,
        _count: poll._count
      };

      // Recalculate quality score
      const qualityScore = calculatePollQualityScore(pollData);

      // Update poll with new quality score
      await prisma.poll.update({
        where: { id: poll.id },
        data: { qualityScore }
      });

      console.log(`   ✅ Updated quality score: ${qualityScore.toFixed(2)}`);
      updatedQualityScores++;

      // Recalculate key dates based on vote distribution
      if (totalVotes > 0) {
        // Delete existing key dates for this poll
        await prisma.keyDate.deleteMany({
          where: { pollNumber: poll.secureHash }
        });

        // Group votes by date
        const votesByDate = {};
        poll.votes.forEach(vote => {
          const dateKey = vote.createdAt.toISOString().split('T')[0];
          if (!votesByDate[dateKey]) {
            votesByDate[dateKey] = [];
          }
          votesByDate[dateKey].push(vote);
        });

        // Create key dates for significant vote spikes
        const keyDates = [];
        const sortedDates = Object.keys(votesByDate).sort();
        
        for (const date of sortedDates) {
          const votesOnDate = votesByDate[date];
          const uniqueVotersOnDate = new Set(votesOnDate.map(v => v.userId)).size;
          
          // Consider it a key date if there are significant votes
          if (votesOnDate.length >= 50 || uniqueVotersOnDate >= 30) {
            const votePercentage = (votesOnDate.length / totalVotes * 100).toFixed(1);
            const uniquePercentage = (uniqueVotersOnDate / uniqueVoters * 100).toFixed(1);
            
            keyDates.push({
              pollNumber: poll.secureHash,
              date: new Date(date + 'T12:00:00.000Z'),
              title: `Vote Spike - ${votesOnDate.length} votes (${votePercentage}%)`,
              description: `${uniqueVotersOnDate} unique voters participated (${uniquePercentage}% of total voters)`,
              userLevel: 1, // Default to bronze level
              createdAt: new Date(),
              updatedAt: new Date()
            });
          }
        }

        // Add key dates to database
        if (keyDates.length > 0) {
          await prisma.keyDate.createMany({
            data: keyDates
          });
          console.log(`   ✅ Created ${keyDates.length} key dates`);
          updatedKeyDates += keyDates.length;
        } else {
          console.log(`   ℹ️  No significant key dates found`);
        }
      }

      processedPolls++;
      console.log('');
    }

    console.log('🎉 Analytics recalculation completed!');
    console.log('📊 Summary:');
    console.log(`   - Processed polls: ${processedPolls}`);
    console.log(`   - Updated quality scores: ${updatedQualityScores}`);
    console.log(`   - Created key dates: ${updatedKeyDates}`);

    // Show some sample results
    console.log('\n📈 Sample Quality Scores:');
    const samplePolls = await prisma.poll.findMany({
      select: {
        title: true,
        qualityScore: true,
        voteCount: true
      },
      orderBy: { qualityScore: 'desc' },
      take: 5
    });

    samplePolls.forEach((poll, index) => {
      console.log(`   ${index + 1}. "${poll.title}" - Score: ${poll.qualityScore?.toFixed(2) || 'N/A'} (${poll.voteCount} votes)`);
    });

  } catch (error) {
    console.error('❌ Error recalculating analytics:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

recalculateAnalytics(); 