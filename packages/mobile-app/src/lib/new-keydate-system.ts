import { format } from 'date-fns';
import prisma from '@/lib/prisma';

// Types for the new KeyDate system
export interface KeyDateEvent {
  id: string;
  pollNumber: string;
  date: Date;
  eventType: KeyDateEventType;
  eventTitle: string;
  priority: number;
  mkAnalytics?: MkAnalytics;
  filterInfo?: string;
  isLive?: boolean;
}

export interface MkAnalytics {
  X: number; // unique votes (cumulative from poll creation)
  Y: number; // total votes (cumulative from poll creation)
  Z: number; // sentiment changes (Y - X)
  V: number; // volatility percentage (Z/X * 100)
}

export interface BmkAnalytics {
  X: number; // unique votes
  Y: number; // total votes
}

export type KeyDateEventType = 
  | 'poll_creation'
  | 'today'
  | 'vote_surge'
  | 'high_volatility'
  | 'milestone'
  | 'yesterday'
  | 'poll_ended';

// Milestone thresholds
export const MILESTONE_THRESHOLDS = [
  250, 500, 1000, 2500, 5000, 7500, 10000, 50000, 100000, 
  250000, 500000, 1000000, 2000000, 5000000, 50000000, 100000000
];

// Priority levels for event types
export const EVENT_PRIORITIES: Record<KeyDateEventType, number> = {
  poll_ended: 0,
  yesterday: 1,
  milestone: 2,
  vote_surge: 3,
  high_volatility: 3,
  poll_creation: 4,
  today: 5
};

// Event titles
export const EVENT_TITLES: Record<KeyDateEventType, string> = {
  poll_creation: 'Poll created',
  today: 'Today',
  vote_surge: 'Vote Surge',
  high_volatility: 'High volatility',
  milestone: 'M voters milestone',
  yesterday: 'polls.markerTooltip.yesterday',
  poll_ended: 'Poll ended'
};

/**
 * Calculate cumulative analytics from poll creation to a specific date
 */
export async function calculateCumulativeAnalytics(
  pollNumber: string,
  targetDate: Date,
  poll: any
): Promise<MkAnalytics> {
  const pollCreationDate = new Date(poll.createdAt);
  
  // Get all votes from poll creation to target date
  const votes = await prisma.vote.findMany({
    where: {
      pollNumber,
      createdAt: {
        gte: pollCreationDate,
        lte: targetDate
      }
    },
    orderBy: {
      createdAt: 'asc'
    }
  });

  // Calculate unique voters (X)
  const uniqueVoters = new Set(votes.map(vote => vote.userId));
  const X = uniqueVoters.size;

  // Calculate total votes (Y)
  const Y = votes.length;

  // Calculate sentiment changes (Z = Y - X)
  const Z = Y - X;

  // Calculate volatility (V = Z/X * 100)
  const V = X > 0 ? (Z / X) * 100 : 0;

  return { X, Y, Z, V };
}

/**
 * Calculate live analytics for today (current data)
 */
export async function calculateLiveAnalytics(
  pollNumber: string,
  poll: any
): Promise<BmkAnalytics> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const votes = await prisma.vote.findMany({
    where: {
      pollNumber,
      createdAt: {
        gte: today
      }
    }
  });

  const uniqueVoters = new Set(votes.map(vote => vote.userId));
  const X = uniqueVoters.size;
  const Y = votes.length;

  return { X, Y };
}

/**
 * Check if a vote surge occurred on a specific date (≥10% of unique voters when unique voters > 500)
 */
export async function checkVoteSurge(
  pollNumber: string,
  date: Date
): Promise<boolean> {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const votes = await prisma.vote.findMany({
    where: {
      pollNumber,
      createdAt: {
        gte: startOfDay,
        lte: endOfDay
      }
    }
  });

  // Get cumulative analytics to check unique voter count
  const poll = await prisma.poll.findFirst({
    where: { secureHash: pollNumber }
  });
  
  if (!poll) return false;
  
  const cumulativeAnalytics = await calculateCumulativeAnalytics(pollNumber, endOfDay, poll);
  
  // Only check for surge if we have more than 500 unique voters
  if (cumulativeAnalytics.X <= 500) {
    return false;
  }
  
  // Calculate 10% of unique voters
  const surgeThreshold = Math.ceil(cumulativeAnalytics.X * 0.1);
  
  return votes.length >= surgeThreshold;
}

/**
 * Check if high volatility occurred on a specific date
 */
export async function checkHighVolatility(
  pollNumber: string,
  date: Date
): Promise<boolean> {
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);

  const votes = await prisma.vote.findMany({
    where: {
      pollNumber,
      createdAt: {
        gte: startOfDay,
        lte: endOfDay
      }
    },
    orderBy: {
      createdAt: 'asc'
    }
  });

  // Calculate sentiment changes for the day
  const sentimentChanges = new Map<string, { from: string, to: string }>();
  
  for (let i = 1; i < votes.length; i++) {
    const currentVote = votes[i];
    const previousVote = votes[i - 1];
    
    if (currentVote.userId === previousVote.userId && 
        currentVote.optionId !== previousVote.optionId) {
      const key = `${currentVote.userId}-${currentVote.createdAt.toISOString()}`;
      sentimentChanges.set(key, {
        from: previousVote.optionId,
        to: currentVote.optionId
      });
    }
  }

  const sentimentChangeCount = sentimentChanges.size;
  const uniqueVoters = new Set(votes.map(vote => vote.userId));
  const volatilityPercentage = uniqueVoters.size > 0 ? 
    (sentimentChangeCount / uniqueVoters.size) * 100 : 0;

  return Math.abs(volatilityPercentage) >= 20;
}

/**
 * Check if a milestone was reached on a specific date
 */
export async function checkMilestone(
  pollNumber: string,
  date: Date
): Promise<number | null> {
  const pollCreationDate = new Date(); // Get from poll data
  pollCreationDate.setHours(0, 0, 0, 0);
  
  const targetDate = new Date(date);
  targetDate.setHours(23, 59, 59, 999);

  const votes = await prisma.vote.findMany({
    where: {
      pollNumber,
      createdAt: {
        gte: pollCreationDate,
        lte: targetDate
      }
    }
  });

  const uniqueVoters = new Set(votes.map(vote => vote.userId));
  const totalUniqueVoters = uniqueVoters.size;

  // Check if any milestone was reached
  for (const threshold of MILESTONE_THRESHOLDS) {
    if (totalUniqueVoters >= threshold) {
      return threshold;
    }
  }

  return null;
}

/**
 * Format milestone number for display
 */
export function formatMilestone(threshold: number): string {
  if (threshold >= 1000000) {
    return `${(threshold / 1000000).toFixed(0)}m`;
  }
  if (threshold >= 1000) {
    return `${(threshold / 1000).toFixed(0)}k`;
  }
  return threshold.toString();
}

/**
 * Generate tooltip text for a KeyDate event
 */
export function generateTooltip(event: KeyDateEvent): string {
  const dateStr = format(event.date, 'MMM dd, yyyy');
  
  switch (event.eventType) {
    case 'poll_creation':
      if (event.filterInfo) {
        return `${event.eventTitle}: ${dateStr}\nResults filtered to ${event.filterInfo}`;
      }
      return `${event.eventTitle}: ${dateStr}`;
      
    case 'today':
      if (event.mkAnalytics) {
        const { X, Y } = event.mkAnalytics;
        return `${event.eventTitle}: ${dateStr}\n${X} unique votes, ${Y} total votes`;
      }
      return `${event.eventTitle}: ${dateStr}`;
      
    case 'poll_ended':
      if (event.mkAnalytics) {
        const { X, Y, Z, V } = event.mkAnalytics;
        return `${event.eventTitle}: ${dateStr}\n${X} unique votes, ${Y} total votes\n${Z} sentiment changes, ${V.toFixed(1)}% volatility`;
      }
      return `${event.eventTitle}: ${dateStr}`;
      
    default:
      if (event.mkAnalytics) {
        const { X, Y, Z, V } = event.mkAnalytics;
        return `${event.eventTitle}: ${dateStr}\n${X} unique votes, ${Y} total votes\n${Z} sentiment changes, ${V.toFixed(1)}% volatility`;
      }
      return `${event.eventTitle}: ${dateStr}`;
  }
}

/**
 * Create KeyDate events for a poll
 */
export async function createKeyDateEvents(
  pollNumber: string,
  poll: any
): Promise<KeyDateEvent[]> {
  const events: KeyDateEvent[] = [];
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  
  // 1. Poll Creation (always present)
  events.push({
    id: `poll_creation_${pollNumber}`,
    pollNumber,
    date: new Date(poll.createdAt),
    eventType: 'poll_creation',
    eventTitle: EVENT_TITLES.poll_creation,
    priority: EVENT_PRIORITIES.poll_creation,
    filterInfo: poll.locationFilter ? 'include location' : undefined
  });

  // 2. Today (always present for live polls)
  if (poll.status === 'live') {
    const liveAnalytics = await calculateLiveAnalytics(pollNumber, poll);
    events.push({
      id: `today_${pollNumber}`,
      pollNumber,
      date: today,
      eventType: 'today',
      eventTitle: EVENT_TITLES.today,
      priority: EVENT_PRIORITIES.today,
      mkAnalytics: {
        X: liveAnalytics.X,
        Y: liveAnalytics.Y,
        Z: liveAnalytics.Y - liveAnalytics.X,
        V: liveAnalytics.X > 0 ? ((liveAnalytics.Y - liveAnalytics.X) / liveAnalytics.X) * 100 : 0
      },
      isLive: true
    });
  }

  // 3. Poll Ended (for ended/archived polls)
  if (poll.status === 'ended' || poll.status === 'archived') {
    const endAnalytics = await calculateCumulativeAnalytics(pollNumber, new Date(poll.updatedAt), poll);
    events.push({
      id: `poll_ended_${pollNumber}`,
      pollNumber,
      date: new Date(poll.updatedAt),
      eventType: 'poll_ended',
      eventTitle: EVENT_TITLES.poll_ended,
      priority: EVENT_PRIORITIES.poll_ended,
      mkAnalytics: endAnalytics
    });
  }

  // 4. Yesterday (always present unless superseded)
  const yesterdayAnalytics = await calculateCumulativeAnalytics(pollNumber, yesterday, poll);
  events.push({
    id: `yesterday_${pollNumber}`,
    pollNumber,
    date: yesterday,
    eventType: 'yesterday',
    eventTitle: EVENT_TITLES.yesterday,
    priority: EVENT_PRIORITIES.yesterday,
    mkAnalytics: yesterdayAnalytics
  });

  // 5. Check for Vote Surge on yesterday
  if (await checkVoteSurge(pollNumber, yesterday)) {
    const surgeAnalytics = await calculateCumulativeAnalytics(pollNumber, yesterday, poll);
    events.push({
      id: `vote_surge_${pollNumber}_${yesterday.toISOString()}`,
      pollNumber,
      date: yesterday,
      eventType: 'vote_surge',
      eventTitle: EVENT_TITLES.vote_surge,
      priority: EVENT_PRIORITIES.vote_surge,
      mkAnalytics: surgeAnalytics
    });
  }

  // 6. Check for High Volatility on yesterday
  if (await checkHighVolatility(pollNumber, yesterday)) {
    const volatilityAnalytics = await calculateCumulativeAnalytics(pollNumber, yesterday, poll);
    events.push({
      id: `high_volatility_${pollNumber}_${yesterday.toISOString()}`,
      pollNumber,
      date: yesterday,
      eventType: 'high_volatility',
      eventTitle: EVENT_TITLES.high_volatility,
      priority: EVENT_PRIORITIES.high_volatility,
      mkAnalytics: volatilityAnalytics
    });
  }

  // 7. Check for Milestone on yesterday
  const milestoneThreshold = await checkMilestone(pollNumber, yesterday);
  if (milestoneThreshold) {
    const milestoneAnalytics = await calculateCumulativeAnalytics(pollNumber, yesterday, poll);
    events.push({
      id: `milestone_${pollNumber}_${milestoneThreshold}_${yesterday.toISOString()}`,
      pollNumber,
      date: yesterday,
      eventType: 'milestone',
      eventTitle: `${formatMilestone(milestoneThreshold)} voters milestone`,
      priority: EVENT_PRIORITIES.milestone,
      mkAnalytics: milestoneAnalytics
    });
  }

  // Apply one-marker-per-day rule
  return applyOneMarkerPerDayRule(events);
}

/**
 * Apply the one-marker-per-day rule by keeping only the highest priority event per day
 */
function applyOneMarkerPerDayRule(events: KeyDateEvent[]): KeyDateEvent[] {
  const eventsByDate = new Map<string, KeyDateEvent>();
  
  // Group events by date and keep only the highest priority event per day
  events.forEach(event => {
    const dateKey = event.date.toISOString().split('T')[0];
    
    if (!eventsByDate.has(dateKey) || event.priority > eventsByDate.get(dateKey)!.priority) {
      // Keep this event if it's the first one for this day or has higher priority (higher number)
      eventsByDate.set(dateKey, event);
    }
  });

  // Convert back to array and sort by date
  const filteredEvents = Array.from(eventsByDate.values());
  return filteredEvents.sort((a, b) => a.date.getTime() - b.date.getTime());
}

/**
 * Main function to generate KeyDates for all polls
 */
export async function generateKeyDatesForAllPolls() {
  console.log('🚀 Starting new KeyDate generation system...');
  
  // Get all polls that need KeyDate generation
  const polls = await prisma.poll.findMany({
    where: {
      status: {
        in: ['live', 'ended', 'archived']
      }
    },
    select: {
      id: true,
      secureHash: true,
      title: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      locationFilter: true
    }
  });

  console.log(`📊 Found ${polls.length} polls to process`);

  let totalEventsGenerated = 0;

  for (const poll of polls) {
    try {
      console.log(`\n🔍 Processing poll: ${poll.title} (${poll.secureHash})`);
      
      // Skip if poll has ended and we already have a poll_ended marker
      const existingEndedMarker = await prisma.keyDate.findFirst({
        where: {
          pollNumber: poll.secureHash,
          eventType: 'poll_ended'
        }
      });

      if (poll.status === 'ended' && existingEndedMarker) {
        console.log(`⏭️  Skipping ended poll ${poll.secureHash} - already has ended marker`);
        continue;
      }

      // Delete existing KeyDates for this poll
      await prisma.keyDate.deleteMany({
        where: {
          pollNumber: poll.secureHash
        }
      });

      // Generate new KeyDate events
      const events = await createKeyDateEvents(poll.secureHash, poll);
      
      // Save events to database
      for (const event of events) {
        await prisma.keyDate.create({
          data: {
            id: event.id,
            pollNumber: event.pollNumber,
            date: event.date,
            eventType: event.eventType,
            eventTitle: event.eventTitle,
            priority: event.priority,
            mkAnalytics: event.mkAnalytics ? JSON.stringify(event.mkAnalytics) : null,
            filterInfo: event.filterInfo,
            isLive: event.isLive || false,
            tooltip: generateTooltip(event)
          }
        });
      }

      totalEventsGenerated += events.length;
      console.log(`✅ Generated ${events.length} KeyDate events for ${poll.secureHash}`);
      
    } catch (error) {
      console.error(`❌ Error processing poll ${poll.secureHash}:`, error);
    }
  }

  console.log(`\n🎉 KeyDate generation completed!`);
  console.log(`📊 Total events generated: ${totalEventsGenerated}`);
  console.log(`📊 Total polls processed: ${polls.length}`);
}

// Export for use in scripts
export default generateKeyDatesForAllPolls; 