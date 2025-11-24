import { PollVote } from '@prisma/client';
import { AI_CONFIG } from './config';

interface VotingPattern {
  timeGaps: number[];
  userGroups: Map<string, number>;
  votingRates: number[];
}

interface AnomalyReport {
  isAnomaly: boolean;
  confidence: number;
  patterns: string[];
  details: {
    timeBasedAnomalies: string[];
    userGroupAnomalies: string[];
    rateAnomalies: string[];
  };
}

export class AnomalyDetection {
  private readonly anomalyThreshold: number;

  constructor() {
    this.anomalyThreshold = AI_CONFIG.anomalyThreshold;
  }

  public detectAnomalies(votes: PollVote[]): AnomalyReport {
    const patterns = this.extractPatterns(votes);
    const timeAnomalies = this.detectTimeAnomalies(patterns.timeGaps);
    const groupAnomalies = this.detectGroupAnomalies(patterns.userGroups);
    const rateAnomalies = this.detectRateAnomalies(patterns.votingRates);

    const anomalyScore = this.calculateAnomalyScore(
      timeAnomalies.length,
      groupAnomalies.length,
      rateAnomalies.length,
      votes.length
    );

    return {
      isAnomaly: anomalyScore >= this.anomalyThreshold,
      confidence: anomalyScore,
      patterns: [...timeAnomalies, ...groupAnomalies, ...rateAnomalies],
      details: {
        timeBasedAnomalies: timeAnomalies,
        userGroupAnomalies: groupAnomalies,
        rateAnomalies: rateAnomalies
      }
    };
  }

  private extractPatterns(votes: PollVote[]): VotingPattern {
    const sortedVotes = [...votes].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    const timeGaps = this.calculateTimeGaps(sortedVotes);
    const userGroups = this.identifyUserGroups(votes);
    const votingRates = this.calculateVotingRates(sortedVotes);

    return {
      timeGaps,
      userGroups,
      votingRates
    };
  }

  private calculateTimeGaps(sortedVotes: PollVote[]): number[] {
    const gaps: number[] = [];
    for (let i = 1; i < sortedVotes.length; i++) {
      const gap = new Date(sortedVotes[i].createdAt).getTime() - 
                  new Date(sortedVotes[i-1].createdAt).getTime();
      gaps.push(gap);
    }
    return gaps;
  }

  private identifyUserGroups(votes: PollVote[]): Map<string, number> {
    const groups = new Map<string, number>();
    votes.forEach(vote => {
      const count = groups.get(vote.userId) || 0;
      groups.set(vote.userId, count + 1);
    });
    return groups;
  }

  private calculateVotingRates(sortedVotes: PollVote[]): number[] {
    const rates: number[] = [];
    const windowSize = 10; // Configurable window size for rate calculation

    for (let i = windowSize; i < sortedVotes.length; i++) {
      const windowStart = new Date(sortedVotes[i - windowSize].createdAt).getTime();
      const windowEnd = new Date(sortedVotes[i].createdAt).getTime();
      const rate = windowSize / ((windowEnd - windowStart) / 1000); // votes per second
      rates.push(rate);
    }

    return rates;
  }

  private detectTimeAnomalies(timeGaps: number[]): string[] {
    const anomalies: string[] = [];
    const mean = this.calculateMean(timeGaps);
    const stdDev = this.calculateStdDev(timeGaps, mean);
    const threshold = 3 * stdDev; // Using 3-sigma rule

    timeGaps.forEach((gap, index) => {
      if (Math.abs(gap - mean) > threshold) {
        anomalies.push(`Unusual time gap detected at index ${index}: ${gap}ms`);
      }
    });

    return anomalies;
  }

  private detectGroupAnomalies(userGroups: Map<string, number>): string[] {
    const anomalies: string[] = [];
    const voteCounts = Array.from(userGroups.values());
    const mean = this.calculateMean(voteCounts);
    const stdDev = this.calculateStdDev(voteCounts, mean);
    const threshold = 2 * stdDev; // Using 2-sigma rule for user behavior

    userGroups.forEach((count, userId) => {
      if (Math.abs(count - mean) > threshold) {
        anomalies.push(`Unusual voting frequency for user ${userId}: ${count} votes`);
      }
    });

    return anomalies;
  }

  private detectRateAnomalies(rates: number[]): string[] {
    const anomalies: string[] = [];
    const mean = this.calculateMean(rates);
    const stdDev = this.calculateStdDev(rates, mean);
    const threshold = 2.5 * stdDev; // Using 2.5-sigma rule for rates

    rates.forEach((rate, index) => {
      if (Math.abs(rate - mean) > threshold) {
        anomalies.push(`Unusual voting rate detected at index ${index}: ${rate.toFixed(2)} votes/second`);
      }
    });

    return anomalies;
  }

  private calculateAnomalyScore(
    timeAnomalies: number,
    groupAnomalies: number,
    rateAnomalies: number,
    totalVotes: number
  ): number {
    const weights = {
      time: 0.3,
      group: 0.4,
      rate: 0.3
    };

    const normalizedTimeScore = timeAnomalies / Math.max(1, totalVotes - 1);
    const normalizedGroupScore = groupAnomalies / Math.max(1, totalVotes);
    const normalizedRateScore = rateAnomalies / Math.max(1, totalVotes - 10);

    return (
      weights.time * normalizedTimeScore +
      weights.group * normalizedGroupScore +
      weights.rate * normalizedRateScore
    );
  }

  private calculateMean(numbers: number[]): number {
    return numbers.reduce((sum, num) => sum + num, 0) / numbers.length;
  }

  private calculateStdDev(numbers: number[], mean: number): number {
    const squaredDiffs = numbers.map(num => Math.pow(num - mean, 2));
    const variance = squaredDiffs.reduce((sum, diff) => sum + diff, 0) / numbers.length;
    return Math.sqrt(variance);
  }
} 