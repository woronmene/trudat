import prisma from '@/lib/prisma';

export interface TravelEvent {
  userId: string;
  pollNumber: string;
  fromLocation: {
    country: string;
    region: string;
    coordinates: { lat: number; lng: number };
    timestamp: Date;
  };
  toLocation: {
    country: string;
    region: string;
    coordinates: { lat: number; lng: number };
    timestamp: Date;
  };
  distance: number; // in kilometers
  timeDifference: number; // in hours
  speed: number; // km/h
  isSuspicious: boolean;
}

export interface TravelPattern {
  userId: string;
  totalTravels: number;
  totalDistance: number;
  averageSpeed: number;
  countriesVisited: string[];
  suspiciousTravels: number;
  firstTravel: Date;
  lastTravel: Date;
}

export class TravelDetector {
  private static readonly SUSPICIOUS_SPEED_THRESHOLD = 1000; // km/h
  private static readonly MIN_DISTANCE_THRESHOLD = 50; // km

  /**
   * Calculate distance between two coordinates using Haversine formula
   */
  private static calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLng = this.toRadians(lng2 - lng1);
    
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Get location from coordinates
   */
  private static async getLocationFromCoordinates(lat: number, lng: number): Promise<{ country: string; region: string }> {
    // Simplified location mapping - in production, use a proper geocoding service
    if (lat >= 4 && lat <= 14 && lng >= 3 && lng <= 15) {
      return { country: 'Nigeria', region: 'Africa' };
    }
    if (lat >= 4 && lat <= 12 && lng >= -4 && lng <= 2) {
      return { country: 'Ghana', region: 'Africa' };
    }
    if (lat >= 25 && lat <= 50 && lng >= -125 && lng <= -65) {
      return { country: 'United States', region: 'North America' };
    }
    if (lat >= 50 && lat <= 60 && lng >= -8 && lng <= 2) {
      return { country: 'United Kingdom', region: 'Europe' };
    }
    if (lat >= -35 && lat <= -10 && lng >= 113 && lng <= 154) {
      return { country: 'Australia', region: 'Oceania' };
    }
    return { country: 'Unknown', region: 'Unknown' };
  }

  /**
   * Detect travel events for a specific user and poll
   */
  static async detectUserTravel(userId: string, pollNumber: string): Promise<TravelEvent[]> {
    try {
      // Get all votes for this user and poll, ordered by time
      const votes = await prisma.vote.findMany({
        where: {
          userId,
          pollNumber
        },
        orderBy: {
          createdAt: 'asc'
        },
        select: {
          id: true,
          latitude: true,
          longitude: true,
          createdAt: true
        }
      });

      if (votes.length < 2) {
        return []; // Need at least 2 votes to detect travel
      }

      const travelEvents: TravelEvent[] = [];

      for (let i = 1; i < votes.length; i++) {
        const previousVote = votes[i - 1];
        const currentVote = votes[i];

        const distance = this.calculateDistance(
          previousVote.latitude,
          previousVote.longitude,
          currentVote.latitude,
          currentVote.longitude
        );

        // Only consider it travel if distance is significant
        if (distance >= this.MIN_DISTANCE_THRESHOLD) {
          const timeDifference = (currentVote.createdAt.getTime() - previousVote.createdAt.getTime()) / (1000 * 60 * 60); // hours
          const speed = timeDifference > 0 ? distance / timeDifference : 0;
          const isSuspicious = speed > this.SUSPICIOUS_SPEED_THRESHOLD;

          const fromLocation = await this.getLocationFromCoordinates(previousVote.latitude, previousVote.longitude);
          const toLocation = await this.getLocationFromCoordinates(currentVote.latitude, currentVote.longitude);

          travelEvents.push({
            userId,
            pollNumber,
            fromLocation: {
              country: fromLocation.country,
              region: fromLocation.region,
              coordinates: { lat: previousVote.latitude, lng: previousVote.longitude },
              timestamp: previousVote.createdAt
            },
            toLocation: {
              country: toLocation.country,
              region: toLocation.region,
              coordinates: { lat: currentVote.latitude, lng: currentVote.longitude },
              timestamp: currentVote.createdAt
            },
            distance,
            timeDifference,
            speed,
            isSuspicious
          });
        }
      }

      return travelEvents;
    } catch (error) {
      console.error('Error detecting user travel:', error);
      return [];
    }
  }

  /**
   * Get travel patterns for a specific poll
   */
  static async getPollTravelPatterns(pollNumber: string): Promise<TravelPattern[]> {
    try {
      // Get all unique users who voted on this poll
      const users = await prisma.vote.groupBy({
        by: ['userId'],
        where: { pollNumber }
      });

      const patterns: TravelPattern[] = [];

      for (const user of users) {
        const travelEvents = await this.detectUserTravel(user.userId, pollNumber);
        
        if (travelEvents.length > 0) {
          const totalDistance = travelEvents.reduce((sum, event) => sum + event.distance, 0);
          const averageSpeed = travelEvents.reduce((sum, event) => sum + event.speed, 0) / travelEvents.length;
          const suspiciousTravels = travelEvents.filter(event => event.isSuspicious).length;
          const countriesVisited = new Set([
            ...travelEvents.map(event => event.fromLocation.country),
            ...travelEvents.map(event => event.toLocation.country)
          ]);

          patterns.push({
            userId: user.userId,
            totalTravels: travelEvents.length,
            totalDistance,
            averageSpeed,
            countriesVisited: Array.from(countriesVisited),
            suspiciousTravels,
            firstTravel: travelEvents[0].fromLocation.timestamp,
            lastTravel: travelEvents[travelEvents.length - 1].toLocation.timestamp
          });
        }
      }

      return patterns.sort((a, b) => b.totalTravels - a.totalTravels);
    } catch (error) {
      console.error('Error getting poll travel patterns:', error);
      return [];
    }
  }

  /**
   * Get travel patterns for a specific user across all polls
   */
  static async getUserTravelPatterns(userId: string): Promise<TravelPattern[]> {
    try {
      // Get all polls this user has voted on
      const polls = await prisma.vote.groupBy({
        by: ['pollNumber'],
        where: { userId }
      });

      const patterns: TravelPattern[] = [];

      for (const poll of polls) {
        const travelEvents = await this.detectUserTravel(userId, poll.pollNumber);
        
        if (travelEvents.length > 0) {
          const totalDistance = travelEvents.reduce((sum, event) => sum + event.distance, 0);
          const averageSpeed = travelEvents.reduce((sum, event) => sum + event.speed, 0) / travelEvents.length;
          const suspiciousTravels = travelEvents.filter(event => event.isSuspicious).length;
          const countriesVisited = new Set([
            ...travelEvents.map(event => event.fromLocation.country),
            ...travelEvents.map(event => event.toLocation.country)
          ]);

          patterns.push({
            userId,
            totalTravels: travelEvents.length,
            totalDistance,
            averageSpeed,
            countriesVisited: Array.from(countriesVisited),
            suspiciousTravels,
            firstTravel: travelEvents[0].fromLocation.timestamp,
            lastTravel: travelEvents[travelEvents.length - 1].toLocation.timestamp
          });
        }
      }

      return patterns.sort((a, b) => b.totalTravels - a.totalTravels);
    } catch (error) {
      console.error('Error getting user travel patterns:', error);
      return [];
    }
  }

  /**
   * Get suspicious travel events across all polls
   */
  static async getSuspiciousTravels(limit: number = 100): Promise<TravelEvent[]> {
    try {
      // Get all votes with location data
      const votes = await prisma.vote.findMany({
        where: {
          latitude: { not: 0 },
          longitude: { not: 0 }
        },
        orderBy: {
          createdAt: 'asc'
        },
        select: {
          id: true,
          userId: true,
          pollNumber: true,
          latitude: true,
          longitude: true,
          createdAt: true
        }
      });

      const suspiciousEvents: TravelEvent[] = [];
      const userVotes = new Map<string, any[]>();

      // Group votes by user
      for (const vote of votes) {
        if (!userVotes.has(vote.userId)) {
          userVotes.set(vote.userId, []);
        }
        userVotes.get(vote.userId)!.push(vote);
      }

      // Check each user's votes for suspicious travel
      for (const [userId, userVoteList] of userVotes) {
        for (let i = 1; i < userVoteList.length; i++) {
          const previousVote = userVoteList[i - 1];
          const currentVote = userVoteList[i];

          const distance = this.calculateDistance(
            previousVote.latitude,
            previousVote.longitude,
            currentVote.latitude,
            currentVote.longitude
          );

          if (distance >= this.MIN_DISTANCE_THRESHOLD) {
            const timeDifference = (currentVote.createdAt.getTime() - previousVote.createdAt.getTime()) / (1000 * 60 * 60);
            const speed = timeDifference > 0 ? distance / timeDifference : 0;

            if (speed > this.SUSPICIOUS_SPEED_THRESHOLD) {
              const fromLocation = await this.getLocationFromCoordinates(previousVote.latitude, previousVote.longitude);
              const toLocation = await this.getLocationFromCoordinates(currentVote.latitude, currentVote.longitude);

              suspiciousEvents.push({
                userId,
                pollNumber: currentVote.pollNumber,
                fromLocation: {
                  country: fromLocation.country,
                  region: fromLocation.region,
                  coordinates: { lat: previousVote.latitude, lng: previousVote.longitude },
                  timestamp: previousVote.createdAt
                },
                toLocation: {
                  country: toLocation.country,
                  region: toLocation.region,
                  coordinates: { lat: currentVote.latitude, lng: currentVote.longitude },
                  timestamp: currentVote.createdAt
                },
                distance,
                timeDifference,
                speed,
                isSuspicious: true
              });

              if (suspiciousEvents.length >= limit) {
                break;
              }
            }
          }
        }
      }

      return suspiciousEvents.sort((a, b) => b.speed - a.speed);
    } catch (error) {
      console.error('Error getting suspicious travels:', error);
      return [];
    }
  }

  /**
   * Get travel statistics for admin dashboard
   */
  static async getTravelStatistics(): Promise<{
    totalTravels: number;
    totalDistance: number;
    averageSpeed: number;
    suspiciousTravels: number;
    countriesWithTravel: number;
    mostActiveTravelers: Array<{ userId: string; travelCount: number }>;
  }> {
    try {
      // This would be implemented with more efficient queries in production
      // For now, we'll use a simplified approach
      
      const allVotes = await prisma.vote.findMany({
        where: {
          latitude: { not: 0 },
          longitude: { not: 0 }
        },
        select: {
          userId: true,
          latitude: true,
          longitude: true,
          createdAt: true
        },
        orderBy: {
          createdAt: 'asc'
        }
      });

      const userTravels = new Map<string, number>();
      const countriesVisited = new Set<string>();
      let totalTravels = 0;
      let totalDistance = 0;
      let suspiciousTravels = 0;
      const speeds: number[] = [];

      const userVotes = new Map<string, any[]>();
      for (const vote of allVotes) {
        if (!userVotes.has(vote.userId)) {
          userVotes.set(vote.userId, []);
        }
        userVotes.get(vote.userId)!.push(vote);
      }

      for (const [userId, votes] of userVotes) {
        for (let i = 1; i < votes.length; i++) {
          const distance = this.calculateDistance(
            votes[i - 1].latitude,
            votes[i - 1].longitude,
            votes[i].latitude,
            votes[i].longitude
          );

          if (distance >= this.MIN_DISTANCE_THRESHOLD) {
            totalTravels++;
            totalDistance += distance;
            
            const timeDifference = (votes[i].createdAt.getTime() - votes[i - 1].createdAt.getTime()) / (1000 * 60 * 60);
            const speed = timeDifference > 0 ? distance / timeDifference : 0;
            speeds.push(speed);

            if (speed > this.SUSPICIOUS_SPEED_THRESHOLD) {
              suspiciousTravels++;
            }

            userTravels.set(userId, (userTravels.get(userId) || 0) + 1);

            const fromLocation = await this.getLocationFromCoordinates(votes[i - 1].latitude, votes[i - 1].longitude);
            const toLocation = await this.getLocationFromCoordinates(votes[i].latitude, votes[i].longitude);
            countriesVisited.add(fromLocation.country);
            countriesVisited.add(toLocation.country);
          }
        }
      }

      const averageSpeed = speeds.length > 0 ? speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length : 0;

      const mostActiveTravelers = Array.from(userTravels.entries())
        .map(([userId, count]) => ({ userId, travelCount: count }))
        .sort((a, b) => b.travelCount - a.travelCount)
        .slice(0, 10);

      return {
        totalTravels,
        totalDistance,
        averageSpeed,
        suspiciousTravels,
        countriesWithTravel: countriesVisited.size,
        mostActiveTravelers
      };
    } catch (error) {
      console.error('Error getting travel statistics:', error);
      return {
        totalTravels: 0,
        totalDistance: 0,
        averageSpeed: 0,
        suspiciousTravels: 0,
        countriesWithTravel: 0,
        mostActiveTravelers: []
      };
    }
  }
} 