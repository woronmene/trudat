import prisma from '@/lib/prisma';

interface TimeFilter {
  startDate?: Date;
  endDate?: Date;
}

export interface SentimentEvolution {
  userId: string;
  optionId: string;
  timestamp: Date;
  location: string;
  latitude: number;
  longitude: number;
}

export interface SentimentHotspot {
  location: string;
  latitude: number;
  longitude: number;
  sentimentCounts: Record<string, number>;
  totalVotes: number;
}

export interface SentimentTrend {
  timestamp: Date;
  sentimentCounts: Record<string, number>;
  locationCounts: Record<string, number>;
}

export interface SentimentInsight {
  keyInsights: string[];
  geographicPatterns: string[];
  temporalPatterns: string[];
  userBehavior: string[];
}

export interface SentimentCorrelation {
  optionId: string;
  correlation: number;
  confidence: number;
}

export interface SentimentCluster {
  id: string;
  center: {
    latitude: number;
    longitude: number;
  };
  radius: number;
  sentimentCounts: Record<string, number>;
  totalVotes: number;
}

export interface SentimentPrediction {
  optionId: string;
  probability: number;
  factors: {
    timeOfDay: number;
    dayOfWeek: number;
    location: number;
    previousVotes: number;
  };
}

export async function getLatestSentiments(pollNumber: string, timeFilter: TimeFilter): Promise<SentimentData[]> {
  const poll = await prisma.poll.findUnique({
    where: { pollNumber },
    include: { sentiments: true }
  });
  // ... rest of the function
}

export async function getSentimentCounts(
  pollNumber: string,
  timeFilter?: TimeFilter
): Promise<Map<string, number>> {
  try {
    // Get latest sentiments for each user
    const latestSentiments = await getLatestSentiments(pollNumber, timeFilter);

    // Count sentiments for each option
    const sentimentCounts = new Map<string, number>();
    latestSentiments.forEach(optionId => {
      const count = sentimentCounts.get(optionId) || 0;
      sentimentCounts.set(optionId, count + 1);
    });

    return sentimentCounts;
  } catch (error) {
    console.error('Error getting sentiment counts:', error);
    return new Map();
  }
}

export async function getSentimentEvolution(pollNumber: string, timeFilter: TimeFilter): Promise<SentimentEvolution[]> {
  const poll = await prisma.poll.findUnique({
    where: { pollNumber },
    include: { sentiments: true }
  });
  // ... rest of the function
}

export async function getSentimentHotspots(pollNumber: string, timeFilter: TimeFilter): Promise<SentimentHotspot[]> {
  const poll = await prisma.poll.findUnique({
    where: { pollNumber },
    include: { sentiments: true }
  });
  // ... rest of the function
}

export async function getSentimentTrends(pollNumber: string, timeFilter: TimeFilter): Promise<SentimentTrend[]> {
  const poll = await prisma.poll.findUnique({
    where: { pollNumber },
    include: { sentiments: true }
  });
  // ... rest of the function
}

export async function generateSentimentInsights(
  pollNumber: string,
  timeFilter?: TimeFilter
): Promise<SentimentInsight> {
  try {
    const [hotspots, trends, evolution] = await Promise.all([
      getSentimentHotspots(pollNumber, timeFilter),
      getSentimentTrends(pollNumber, timeFilter),
      getSentimentEvolution(pollNumber, timeFilter)
    ]);

    // Generate insights based on the data
    const insights: SentimentInsight = {
      keyInsights: [],
      geographicPatterns: [],
      temporalPatterns: [],
      userBehavior: []
    };

    // Analyze geographic patterns
    if (hotspots.length > 0) {
      const mostActiveLocation = hotspots.reduce((max, current) => 
        current.totalVotes > max.totalVotes ? current : max
      );
      insights.geographicPatterns.push(
        `Strongest sentiment activity in ${mostActiveLocation.location} with ${mostActiveLocation.totalVotes} votes`
      );
    }

    // Analyze temporal patterns
    if (trends.length > 0) {
      const peakActivity = trends.reduce((max, current) => {
        const currentTotal = Object.values(current.sentimentCounts).reduce((sum, count) => sum + count, 0);
        const maxTotal = Object.values(max.sentimentCounts).reduce((sum, count) => sum + count, 0);
        return currentTotal > maxTotal ? current : max;
      });
      insights.temporalPatterns.push(
        `Peak activity on ${peakActivity.timestamp.toLocaleDateString()}`
      );
    }

    // Analyze user behavior
    const userVoteCounts = evolution.reduce((acc, vote) => {
      acc[vote.userId] = (acc[vote.userId] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const mostActiveUsers = Object.entries(userVoteCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3);
    
    if (mostActiveUsers.length > 0) {
      insights.userBehavior.push(
        `Top users contributed ${mostActiveUsers[0][1]} votes each`
      );
    }

    return insights;
  } catch (error) {
    console.error('Error generating sentiment insights:', error);
    return {
      keyInsights: [],
      geographicPatterns: [],
      temporalPatterns: [],
      userBehavior: []
    };
  }
}

export async function getSentimentCorrelations(
  pollNumber: string,
  timeFilter?: TimeFilter
): Promise<SentimentCorrelation[]> {
  try {
    const votes = await prisma.vote.findMany({
      where: {
        pollNumber,
        createdAt: {
          gte: timeFilter?.startDate,
          lte: timeFilter?.endDate
        }
      },
      select: {
        optionId: true,
        latitude: true,
        longitude: true,
        createdAt: true
      }
    });

    // Calculate correlations between sentiment and various factors
    const correlations = votes.reduce((acc, vote) => {
      const hour = vote.createdAt.getHours();
      const dayOfWeek = vote.createdAt.getDay();
      
      if (!acc[vote.optionId]) {
        acc[vote.optionId] = {
          optionId: vote.optionId,
          correlation: 0,
          confidence: 0
        };
      }

      // Simple correlation calculation (can be enhanced with more sophisticated methods)
      const timeCorrelation = Math.sin(hour * Math.PI / 12); // Time of day correlation
      const locationCorrelation = Math.sqrt(vote.latitude ** 2 + vote.longitude ** 2); // Location correlation
      
      acc[vote.optionId].correlation = (timeCorrelation + locationCorrelation) / 2;
      acc[vote.optionId].confidence = 0.8; // Placeholder confidence value

      return acc;
    }, {} as Record<string, SentimentCorrelation>);

    return Object.values(correlations);
  } catch (error) {
    console.error('Error getting sentiment correlations:', error);
    return [];
  }
}

export async function getSentimentClusters(
  pollNumber: string,
  timeFilter?: TimeFilter
): Promise<SentimentCluster[]> {
  try {
    const votes = await prisma.vote.findMany({
      where: {
        pollNumber,
        createdAt: {
          gte: timeFilter?.startDate,
          lte: timeFilter?.endDate
        }
      },
      select: {
        optionId: true,
        latitude: true,
        longitude: true
      }
    });

    // Simple clustering algorithm (can be enhanced with more sophisticated methods)
    const clusters: SentimentCluster[] = [];
    const visited = new Set<string>();

    votes.forEach(vote => {
      if (visited.has(`${vote.latitude},${vote.longitude}`)) return;

      const nearbyVotes = votes.filter(v => 
        Math.abs(v.latitude - vote.latitude) < 0.1 && 
        Math.abs(v.longitude - vote.longitude) < 0.1
      );

      if (nearbyVotes.length > 0) {
        const center = {
          latitude: nearbyVotes.reduce((sum, v) => sum + v.latitude, 0) / nearbyVotes.length,
          longitude: nearbyVotes.reduce((sum, v) => sum + v.longitude, 0) / nearbyVotes.length
        };

        const sentimentCounts = nearbyVotes.reduce((acc, v) => {
          acc[v.optionId] = (acc[v.optionId] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        clusters.push({
          id: `${center.latitude},${center.longitude}`,
          center,
          radius: 0.1,
          sentimentCounts,
          totalVotes: nearbyVotes.length
        });

        nearbyVotes.forEach(v => visited.add(`${v.latitude},${v.longitude}`));
      }
    });

    return clusters;
  } catch (error) {
    console.error('Error getting sentiment clusters:', error);
    return [];
  }
}

export async function predictSentiment(
  pollNumber: string,
  userId: string,
  timeFilter?: TimeFilter
): Promise<SentimentPrediction> {
  try {
    const [userVotes, allVotes] = await Promise.all([
      prisma.vote.findMany({
        where: {
          pollNumber,
          userId,
          createdAt: {
            gte: timeFilter?.startDate,
            lte: timeFilter?.endDate
          }
        },
        select: {
          optionId: true,
          createdAt: true,
          latitude: true,
          longitude: true
        }
      }),
      prisma.vote.findMany({
        where: {
          pollNumber,
          createdAt: {
            gte: timeFilter?.startDate,
            lte: timeFilter?.endDate
          }
        },
        select: {
          optionId: true,
          createdAt: true,
          latitude: true,
          longitude: true
        }
      })
    ]);

    // Simple prediction algorithm (can be enhanced with more sophisticated methods)
    const lastVote = userVotes[userVotes.length - 1];
    const timeOfDay = lastVote ? lastVote.createdAt.getHours() : new Date().getHours();
    const dayOfWeek = lastVote ? lastVote.createdAt.getDay() : new Date().getDay();
    
    // Calculate probabilities based on various factors
    const timeOfDayFactor = Math.sin(timeOfDay * Math.PI / 12);
    const dayOfWeekFactor = Math.sin(dayOfWeek * Math.PI / 7);
    const locationFactor = lastVote ? 
      Math.sqrt(lastVote.latitude ** 2 + lastVote.longitude ** 2) : 0;
    const previousVotesFactor = userVotes.length / allVotes.length;

    // Combine factors to get final prediction
    const probability = (timeOfDayFactor + dayOfWeekFactor + locationFactor + previousVotesFactor) / 4;

    return {
      optionId: lastVote?.optionId || allVotes[0]?.optionId || '',
      probability,
      factors: {
        timeOfDay: timeOfDayFactor,
        dayOfWeek: dayOfWeekFactor,
        location: locationFactor,
        previousVotes: previousVotesFactor
      }
    };
  } catch (error) {
    console.error('Error predicting sentiment:', error);
    return {
      optionId: '',
      probability: 0,
      factors: {
        timeOfDay: 0,
        dayOfWeek: 0,
        location: 0,
        previousVotes: 0
      }
    };
  }
} 