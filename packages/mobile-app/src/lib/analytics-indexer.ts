import prisma from '@/lib/prisma';
import { LocationService } from '@/lib/location-service';

export interface VoteAnalytics {
  totalVotes: number;
  uniqueVoters: number;
  sentimentChanges: number;
  volatility: number;
  lastCalculated: string;
}

export interface CountryAnalytics {
  country: string;
  region: string;
  totalVotes: number;
  uniqueVoters: number;
  genderBreakdown: {
    male: number;
    female: number;
    other: number;
  };
  ageBreakdown: {
    under18: number;
    age18to24: number;
    age25to34: number;
    age35to44: number;
    age45to54: number;
    age55plus: number;
  };
  lastUpdated: string;
}

export interface PollAnalyticsData {
  pollNumber: string;
  totalVotes: number;
  uniqueVoters: number;
  sentimentChanges: number;
  volatility: number;
  countries: CountryAnalytics[];
  genderBreakdown: {
    male: number;
    female: number;
    other: number;
  };
  ageBreakdown: {
    under18: number;
    age18to24: number;
    age25to34: number;
    age35to44: number;
    age45to54: number;
    age55plus: number;
  };
  lastUpdated: string;
  version: string;
}

export class AnalyticsIndexer {
  private static readonly VERSION = '1.0.0';

  /**
   * Index a new vote in real-time
   */
  static async indexVote(voteId: string, pollNumber: string): Promise<void> {
    try {
      console.log(`🔍 AnalyticsIndexer: Indexing vote ${voteId} for poll ${pollNumber}`);

      // Get the vote with user demographics
      const vote = await prisma.vote.findUnique({
        where: { id: voteId },
        include: {
          user: {
            select: {
              id: true,
              gender: true,
              dateOfBirth: true
            }
          },
          option: {
            select: {
              id: true,
              text: true,
              color: true
            }
          }
        }
      });

      if (!vote) {
        console.error(`❌ AnalyticsIndexer: Vote ${voteId} not found`);
        return;
      }

      // Get or create location data
      const locationData = await this.getLocationFromCoordinates(vote.latitude, vote.longitude);
      
      // Calculate user age
      const userAge = vote.user.dateOfBirth ? this.calculateAge(vote.user.dateOfBirth) : null;
      const ageGroup = userAge ? this.getAgeGroup(userAge) : null;

      // Update poll analytics
      await this.updatePollAnalytics(pollNumber, {
        voteId,
        userId: vote.userId,
        country: locationData.country,
        region: locationData.region,
        gender: vote.user.gender,
        ageGroup,
        isNewVoter: await this.isNewVoter(vote.userId, pollNumber),
        isSentimentChange: await this.isSentimentChange(vote.userId, pollNumber, vote.optionId)
      });

      console.log(`✅ AnalyticsIndexer: Successfully indexed vote ${voteId}`);
    } catch (error) {
      console.error(`❌ AnalyticsIndexer: Error indexing vote ${voteId}:`, error);
    }
  }

  /**
   * Get location data from coordinates
   */
  private static async getLocationFromCoordinates(lat: number, lng: number): Promise<{ country: string; region: string }> {
    try {
      const locationInfo = await LocationService.getLocationFromCoordinates(lat, lng);
      return {
        country: locationInfo?.country || 'Unknown',
        region: this.getRegionFromCountry(locationInfo?.country || 'Unknown')
      };
    } catch (error) {
      console.error('Error getting location from coordinates:', error);
      return { country: 'Unknown', region: 'Unknown' };
    }
  }

  /**
   * Get region from country
   */
  private static getRegionFromCountry(country: string): string {
    const regionMap: { [key: string]: string } = {
      'Nigeria': 'Africa',
      'Ghana': 'Africa',
      'Senegal': 'Africa',
      'Sierra Leone': 'Africa',
      'Egypt': 'Africa',
      'Kenya': 'Africa',
      'South Africa': 'Africa',
      'Rwanda': 'Africa',
      'Cameroon': 'Africa',
      'Chad': 'Africa',
      'United States': 'North America',
      'Canada': 'North America',
      'United Kingdom': 'Europe',
      'France': 'Europe',
      'Germany': 'Europe',
      'Australia': 'Oceania',
      'China': 'Asia',
      'India': 'Asia',
      'Japan': 'Asia'
    };
    return regionMap[country] || 'Unknown';
  }

  /**
   * Calculate age from date of birth
   */
  private static calculateAge(dateOfBirth: Date): number {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  }

  /**
   * Get age group from age
   */
  private static getAgeGroup(age: number): string {
    if (age < 18) return 'under18';
    if (age >= 18 && age <= 24) return 'age18to24';
    if (age >= 25 && age <= 34) return 'age25to34';
    if (age >= 35 && age <= 44) return 'age35to44';
    if (age >= 45 && age <= 54) return 'age45to54';
    return 'age55plus';
  }

  /**
   * Check if this is a new voter for this poll
   */
  private static async isNewVoter(userId: string, pollNumber: string): Promise<boolean> {
    const previousVotes = await prisma.vote.findMany({
      where: {
        userId,
        pollNumber
      },
      orderBy: {
        createdAt: 'asc'
      },
      take: 1
    });
    
    return previousVotes.length === 1; // This is the first vote
  }

  /**
   * Check if this is a sentiment change
   */
  private static async isSentimentChange(userId: string, pollNumber: string, currentOptionId: string): Promise<boolean> {
    const previousVote = await prisma.vote.findFirst({
      where: {
        userId,
        pollNumber
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip: 1 // Skip the current vote
    });
    
    return previousVote ? previousVote.optionId !== currentOptionId : false;
  }

  /**
   * Update poll analytics with new vote data
   */
  private static async updatePollAnalytics(pollNumber: string, voteData: {
    voteId: string;
    userId: string;
    country: string;
    region: string;
    gender: string | null;
    ageGroup: string | null;
    isNewVoter: boolean;
    isSentimentChange: boolean;
  }): Promise<void> {
    try {
      // Get current analytics data
      const poll = await prisma.poll.findUnique({
        where: { secureHash: pollNumber },
        select: {
          id: true,
          markers: true
        }
      });

      if (!poll) {
        console.error(`❌ AnalyticsIndexer: Poll ${pollNumber} not found`);
        return;
      }

      // Parse existing analytics or create new
      let analytics: PollAnalyticsData = poll.markers ? 
        JSON.parse(poll.markers as string) : 
        this.createInitialAnalytics(pollNumber);

      // Update analytics with new vote
      analytics = this.updateAnalyticsWithVote(analytics, voteData);

      // Save updated analytics back to poll
      await prisma.poll.update({
        where: { secureHash: pollNumber },
        data: {
          markers: JSON.stringify(analytics)
        }
      });

      console.log(`✅ AnalyticsIndexer: Updated analytics for poll ${pollNumber}`);
    } catch (error) {
      console.error(`❌ AnalyticsIndexer: Error updating poll analytics:`, error);
    }
  }

  /**
   * Create initial analytics structure
   */
  private static createInitialAnalytics(pollNumber: string): PollAnalyticsData {
    return {
      pollNumber,
      totalVotes: 0,
      uniqueVoters: 0,
      sentimentChanges: 0,
      volatility: 0,
      countries: [],
      genderBreakdown: {
        male: 0,
        female: 0,
        other: 0
      },
      ageBreakdown: {
        under18: 0,
        age18to24: 0,
        age25to34: 0,
        age35to44: 0,
        age45to54: 0,
        age55plus: 0
      },
      lastUpdated: new Date().toISOString(),
      version: this.VERSION
    };
  }

  /**
   * Update analytics with new vote data
   */
  private static updateAnalyticsWithVote(analytics: PollAnalyticsData, voteData: {
    voteId: string;
    userId: string;
    country: string;
    region: string;
    gender: string | null;
    ageGroup: string | null;
    isNewVoter: boolean;
    isSentimentChange: boolean;
  }): PollAnalyticsData {
    // Update total votes
    analytics.totalVotes++;

    // Update unique voters if new voter
    if (voteData.isNewVoter) {
      analytics.uniqueVoters++;
    }

    // Update sentiment changes
    if (voteData.isSentimentChange) {
      analytics.sentimentChanges++;
    }

    // Update volatility
    analytics.volatility = analytics.uniqueVoters > 0 ? 
      (analytics.sentimentChanges / analytics.uniqueVoters) * 100 : 0;

    // Update country analytics
    let countryAnalytics = analytics.countries.find(c => c.country === voteData.country);
    if (!countryAnalytics) {
      countryAnalytics = {
        country: voteData.country,
        region: voteData.region,
        totalVotes: 0,
        uniqueVoters: 0,
        genderBreakdown: { male: 0, female: 0, other: 0 },
        ageBreakdown: {
          under18: 0, age18to24: 0, age25to34: 0,
          age35to44: 0, age45to54: 0, age55plus: 0
        },
        lastUpdated: new Date().toISOString()
      };
      analytics.countries.push(countryAnalytics);
    }

    countryAnalytics.totalVotes++;
    if (voteData.isNewVoter) {
      countryAnalytics.uniqueVoters++;
    }

    // Update gender breakdown
    if (voteData.gender) {
      const genderKey = voteData.gender.toLowerCase() as keyof typeof analytics.genderBreakdown;
      if (genderKey in analytics.genderBreakdown) {
        analytics.genderBreakdown[genderKey]++;
        countryAnalytics.genderBreakdown[genderKey]++;
      }
    }

    // Update age breakdown
    if (voteData.ageGroup) {
      const ageKey = voteData.ageGroup as keyof typeof analytics.ageBreakdown;
      if (ageKey in analytics.ageBreakdown) {
        analytics.ageBreakdown[ageKey]++;
        countryAnalytics.ageBreakdown[ageKey]++;
      }
    }

    // Update timestamps
    analytics.lastUpdated = new Date().toISOString();
    countryAnalytics.lastUpdated = new Date().toISOString();

    return analytics;
  }

  /**
   * Get analytics for a poll
   */
  static async getPollAnalytics(pollNumber: string): Promise<PollAnalyticsData | null> {
    try {
      console.log(`🔍 AnalyticsIndexer: Getting analytics for poll ${pollNumber}`);
      
      const poll = await prisma.poll.findUnique({
        where: { secureHash: pollNumber },
        select: { 
          markers: true
        }
      });

      if (!poll) {
        console.log(`❌ AnalyticsIndexer: Poll ${pollNumber} not found`);
        return null;
      }

      // Get votes separately to handle potential null user references
      const votes = await prisma.vote.findMany({
        where: { pollNumber },
        include: {
          user: {
            select: {
              gender: true,
              dateOfBirth: true
            }
          }
        }
      }).catch(error => {
        console.log(`⚠️ AnalyticsIndexer: Error fetching votes with user data, falling back to basic votes:`, error.message);
        // Fallback: get votes without user data
        return prisma.vote.findMany({
          where: { pollNumber },
          select: {
            id: true,
            userId: true,
            optionId: true,
            latitude: true,
            longitude: true,
            createdAt: true
          }
        });
      });

      // If no markers, create basic analytics from votes
      if (!poll.markers) {
        console.log(`🔍 AnalyticsIndexer: No markers found, creating basic analytics from votes`);
        return this.createBasicAnalyticsFromVotes(pollNumber, votes);
      }

      // Parse markers if it's a string
      const markers = typeof poll.markers === 'string' ? JSON.parse(poll.markers) : poll.markers;

      // Check if this is the new multi-filter structure
      if (markers.defaultFilter && markers.defaultFilter.milestones) {
        console.log(`🔍 AnalyticsIndexer: Found multi-filter structure`);
        // Extract the latest analytics from the default filter
        const defaultMilestones = markers.defaultFilter.milestones;
        const latestMilestone = defaultMilestones[defaultMilestones.length - 1];
        
        if (latestMilestone && latestMilestone.analyticsInsights) {
          const insights = latestMilestone.analyticsInsights;
          
          // Create PollAnalyticsData from the latest milestone
          const analytics = {
            pollNumber,
            totalVotes: insights.totalVotesOnDate || 0,
            uniqueVoters: insights.uniqueVotersOnDate || 0,
            sentimentChanges: insights.sentimentChangesCount || 0,
            volatility: insights.volatilityPercentage || 0,
            countries: [], // Will be populated from location data if needed
            genderBreakdown: { male: 0, female: 0, other: 0 }, // Default values
            ageBreakdown: {
              under18: 0, age18to24: 0, age25to34: 0,
              age35to44: 0, age45to54: 0, age55plus: 0
            },
            lastUpdated: new Date().toISOString(),
            version: this.VERSION
          };
          
          console.log(`✅ AnalyticsIndexer: Created analytics from markers:`, analytics);
          return analytics;
        }
      }

      // Handle legacy format
      if (typeof poll.markers === 'string') {
        return JSON.parse(poll.markers);
      } else if (typeof poll.markers === 'object') {
        return poll.markers as PollAnalyticsData;
      }

      // Fallback: create basic analytics from votes
      console.log(`🔍 AnalyticsIndexer: No valid markers found, creating basic analytics from votes`);
      return this.createBasicAnalyticsFromVotes(pollNumber, votes);
    } catch (error) {
      console.error(`❌ AnalyticsIndexer: Error getting poll analytics:`, error);
      return null;
    }
  }

  /**
   * Create basic analytics from votes when no markers are available
   */
  private static createBasicAnalyticsFromVotes(pollNumber: string, votes: any[]): PollAnalyticsData {
    console.log(`🔍 AnalyticsIndexer: Creating basic analytics from ${votes.length} votes`);
    
    const totalVotes = votes.length;
    const uniqueVoters = new Set(votes.map(v => v.userId)).size;
    
    // Calculate demographics
    const genderBreakdown = { male: 0, female: 0, other: 0 };
    const ageBreakdown = {
      under18: 0, age18to24: 0, age25to34: 0,
      age35to44: 0, age45to54: 0, age55plus: 0
    };
    
    votes.forEach(vote => {
      // Handle votes that might not have user data (from fallback query)
      if (vote.user && vote.user.gender) {
        const gender = vote.user.gender.toLowerCase();
        if (gender in genderBreakdown) {
          genderBreakdown[gender as keyof typeof genderBreakdown]++;
        }
      }
      
      if (vote.user && vote.user.dateOfBirth) {
        const age = this.calculateAge(vote.user.dateOfBirth);
        const ageGroup = this.getAgeGroup(age);
        if (ageGroup in ageBreakdown) {
          ageBreakdown[ageGroup as keyof typeof ageBreakdown]++;
        }
      }
    });
    
    const analytics: PollAnalyticsData = {
      pollNumber,
      totalVotes,
      uniqueVoters,
      sentimentChanges: 0, // Would need more complex logic to calculate
      volatility: 0, // Would need more complex logic to calculate
      countries: [], // Would need location data to populate
      genderBreakdown,
      ageBreakdown,
      lastUpdated: new Date().toISOString(),
      version: this.VERSION
    };
    
    console.log(`✅ AnalyticsIndexer: Created basic analytics:`, analytics);
    return analytics;
  }

  /**
   * Batch process analytics for all polls (for daily cron jobs)
   */
  static async batchProcessAllPolls(): Promise<void> {
    try {
      console.log('🔄 AnalyticsIndexer: Starting batch process for all polls');

      const polls = await prisma.poll.findMany({
        where: { status: 'live' },
        select: { secureHash: true }
      });

      for (const poll of polls) {
        await this.recalculatePollAnalytics(poll.secureHash);
      }

      console.log(`✅ AnalyticsIndexer: Completed batch process for ${polls.length} polls`);
    } catch (error) {
      console.error('❌ AnalyticsIndexer: Error in batch process:', error);
    }
  }

  /**
   * Recalculate analytics for a specific poll
   */
  static async recalculatePollAnalytics(pollNumber: string): Promise<void> {
    try {
      console.log(`🔄 AnalyticsIndexer: Recalculating analytics for poll ${pollNumber}`);

      // Get all votes for this poll
      const votes = await prisma.vote.findMany({
        where: { pollNumber },
        include: {
          user: {
            select: {
              id: true,
              gender: true,
              dateOfBirth: true
            }
          }
        },
        orderBy: { createdAt: 'asc' }
      });

      // Create fresh analytics
      const analytics = this.createInitialAnalytics(pollNumber);
      const userVotes = new Map<string, any[]>();
      const userFirstVotes = new Set<string>();

      // Process all votes
      for (const vote of votes) {
        const locationData = await this.getLocationFromCoordinates(vote.latitude, vote.longitude);
        const userAge = vote.user.dateOfBirth ? this.calculateAge(vote.user.dateOfBirth) : null;
        const ageGroup = userAge ? this.getAgeGroup(userAge) : null;

        // Track user votes for sentiment analysis
        if (!userVotes.has(vote.userId)) {
          userVotes.set(vote.userId, []);
          userFirstVotes.add(vote.userId);
        }
        userVotes.get(vote.userId)!.push(vote);

        // Update analytics
        analytics.totalVotes++;
        if (userFirstVotes.has(vote.userId)) {
          analytics.uniqueVoters++;
          userFirstVotes.delete(vote.userId);
        }

        // Check for sentiment change
        const userVoteHistory = userVotes.get(vote.userId)!;
        if (userVoteHistory.length > 1) {
          const previousVote = userVoteHistory[userVoteHistory.length - 2];
          if (previousVote.optionId !== vote.optionId) {
            analytics.sentimentChanges++;
          }
        }

        // Update country analytics
        let countryAnalytics = analytics.countries.find(c => c.country === locationData.country);
        if (!countryAnalytics) {
          countryAnalytics = {
            country: locationData.country,
            region: locationData.region,
            totalVotes: 0,
            uniqueVoters: 0,
            genderBreakdown: { male: 0, female: 0, other: 0 },
            ageBreakdown: {
              under18: 0, age18to24: 0, age25to34: 0,
              age35to44: 0, age45to54: 0, age55plus: 0
            },
            lastUpdated: new Date().toISOString()
          };
          analytics.countries.push(countryAnalytics);
        }

        countryAnalytics.totalVotes++;
        if (userVotes.get(vote.userId)!.length === 1) {
          countryAnalytics.uniqueVoters++;
        }

        // Update demographics
        if (vote.user.gender) {
          const genderKey = vote.user.gender.toLowerCase() as keyof typeof analytics.genderBreakdown;
          if (genderKey in analytics.genderBreakdown) {
            analytics.genderBreakdown[genderKey]++;
            countryAnalytics.genderBreakdown[genderKey]++;
          }
        }

        if (ageGroup) {
          const ageKey = ageGroup as keyof typeof analytics.ageBreakdown;
          if (ageKey in analytics.ageBreakdown) {
            analytics.ageBreakdown[ageKey]++;
            countryAnalytics.ageBreakdown[ageKey]++;
          }
        }
      }

      // Calculate final volatility
      analytics.volatility = analytics.uniqueVoters > 0 ? 
        (analytics.sentimentChanges / analytics.uniqueVoters) * 100 : 0;

      // Save to database
      await prisma.poll.update({
        where: { secureHash: pollNumber },
        data: {
          markers: JSON.stringify(analytics)
        }
      });

      console.log(`✅ AnalyticsIndexer: Recalculated analytics for poll ${pollNumber}`);
    } catch (error) {
      console.error(`❌ AnalyticsIndexer: Error recalculating poll analytics:`, error);
    }
  }
} 