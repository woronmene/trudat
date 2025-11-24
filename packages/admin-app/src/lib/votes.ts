import prisma from '@/lib/prisma';
import { UnifiedGeocodingService } from '@trudat/shared';
import { encodeGeohash } from '@/lib/geohash';
import { toAlpha3 } from '@/lib/iso-codes';

interface VoteInput {
  userId: string;
  pollNumber: string;
  optionId: string;
  latitude: number;
  longitude: number;
  metadata?: Record<string, any>;
}

interface VoteValidationResult {
  isValid: boolean;
  error?: string;
}

interface Vote {
  id: string;
  pollNumber: string;
  userId: string;
  optionId: string;
  createdAt: Date;
}

/**
 * Validates GPS coordinates
 */
function validateGPS(latitude: number, longitude: number): VoteValidationResult {
  if (latitude < -90 || latitude > 90) {
    return { isValid: false, error: 'Invalid latitude' };
  }
  if (longitude < -180 || longitude > 180) {
    return { isValid: false, error: 'Invalid longitude' };
  }
  return { isValid: true };
}

/**
 * Records a vote with GPS coordinates
 */
export async function recordVote({
  userId,
  pollNumber,
  optionId,
  latitude,
  longitude,
  metadata = {},
}: VoteInput) {
  try {
    // Validate GPS coordinates
    const gpsValidation = validateGPS(latitude, longitude);
    if (!gpsValidation.isValid) {
      throw new Error(gpsValidation.error);
    }

    // Get user's verification status
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { 
        emailVerified: true,
        phoneVerified: true,
        phoneNumber: true 
      },
    });

    if (!user?.emailVerified || !user?.phoneVerified) {
      throw new Error('Both email and phone verification required to vote');
    }

    if (!user?.phoneNumber) {
      throw new Error('Phone number required to vote');
    }

    // Check for existing vote
    const existingVote = await prisma.vote.findFirst({
      where: {
        userId,
        pollNumber,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // If voting for the same option, return existing vote
    if (existingVote?.optionId === optionId) {
      return existingVote;
    }

    // Normalize location before write
    const geo = await UnifiedGeocodingService.getLocationFromCoordinates(latitude, longitude, {
      useMapbox: true,
      cacheResults: true
    });
    const countryCode3 = toAlpha3(geo?.countryCode) || undefined;
    const admin1Code = geo?.admin1Code || undefined;
    const admin2Code = geo?.admin2Code || undefined;
    const cityName = geo?.city || undefined;
    const geoHashPrefix = encodeGeohash(latitude, longitude, 6) || undefined;

    // Create new vote (we don't delete the old one)
    const vote = await prisma.vote.create({
      data: {
        userId,
        pollNumber,
        optionId,
        latitude,
        longitude,
        countryCode3,
        admin1Code,
        admin2Code,
        cityName,
        geoHashPrefix,
        metadata,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    return vote;
  } catch (error) {
    console.error('Error recording vote:', error);
    throw error;
  }
}

/**
 * Gets all votes for a user on a specific poll
 */
export async function getUserPollVotes(userId: string, pollNumber: string) {
  return prisma.vote.findMany({
    where: {
      userId,
      pollNumber,
    },
    include: {
      option: true,
    },
  });
}

/**
 * Gets vote statistics for a poll
 */
export async function getPollVoteStats(pollNumber: string) {
  const votes = await prisma.vote.groupBy({
    by: ['optionId'],
    where: { pollNumber },
    _count: true,
  });

  return votes.map((vote) => ({
    optionId: vote.optionId,
    count: vote._count,
  }));
}

/**
 * Gets vote statistics by location
 */
export async function getVoteLocationStats(pollNumber: string) {
  return prisma.vote.findMany({
    where: { pollNumber },
    include: {
      user: {
        select: {
          location: true,
        },
      },
    },
  });
}

export async function createVote(data: {
  pollNumber: string;
  userId: string;
  optionId: string;
}): Promise<Vote> {
  return prisma.vote.create({
    data: {
      pollNumber: data.pollNumber,
      userId: data.userId,
      optionId: data.optionId,
    },
  });
}

export async function deleteVote(data: {
  pollNumber: string;
  userId: string;
}): Promise<Vote> {
  return prisma.vote.delete({
    where: {
      userId_pollNumber: {
        userId: data.userId,
        pollNumber: data.pollNumber,
      },
    },
  });
}

export async function getVote(data: {
  pollNumber: string;
  userId: string;
}): Promise<Vote | null> {
  return prisma.vote.findUnique({
    where: {
      userId_pollNumber: {
        userId: data.userId,
        pollNumber: data.pollNumber,
      },
    },
  });
} 