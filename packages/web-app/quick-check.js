const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function quickCheck() {
  try {
    const poll = await prisma.poll.findFirst({
      where: { secureHash: 'dX2QQx4OCGMafyWDATR6jFSo' },
      select: { id: true, title: true, options: { select: { id: true } } }
    });
    
    const votes = await prisma.vote.findMany({
      where: { optionId: { in: poll.options.map(opt => opt.id) } },
      select: { id: true, latitude: true, longitude: true, userId: true, createdAt: true }
    });
    
    console.log('Total votes:', votes.length);
    
    const nigeria = votes.filter(v => v.latitude >= 4 && v.latitude <= 14 && v.longitude >= 3 && v.longitude <= 15).length;
    const uk = votes.filter(v => v.latitude >= 50 && v.latitude <= 60 && v.longitude >= -8 && v.longitude <= 2).length;
    const us = votes.filter(v => v.latitude >= 25 && v.latitude <= 50 && v.longitude >= -125 && v.longitude <= -65).length;
    const dubai = votes.filter(v => v.latitude >= 22 && v.latitude <= 26 && v.longitude >= 51 && v.longitude <= 57).length;
    
    console.log('Nigeria:', nigeria);
    console.log('UK:', uk);
    console.log('US:', us);
    console.log('Dubai:', dubai);
    
    // Check sentiment changes
    const userVotes = {};
    votes.forEach(vote => {
      if (vote.userId) {
        if (!userVotes[vote.userId]) userVotes[vote.userId] = [];
        userVotes[vote.userId].push(vote);
      }
    });
    
    let sentimentChanges = 0;
    Object.values(userVotes).forEach(userVoteList => {
      if (userVoteList.length > 1) {
        sentimentChanges += userVoteList.length - 1;
      }
    });
    
    console.log('Sentiment changes:', sentimentChanges);
    
  } catch(e) {
    console.error(e);
  } finally {
    await prisma.$disconnect();
  }
}

quickCheck(); 