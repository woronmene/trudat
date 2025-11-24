import { PrismaClient } from '@prisma/client';
import { AIService } from './AIService';

export class TrendMonitor {
  private prisma: PrismaClient;
  private aiService: AIService;

  constructor() {
    this.prisma = new PrismaClient();
    this.aiService = new AIService();
  }

  async checkActivePolls() {
    try {
      // Get all active polls
      const activePolls = await this.prisma.poll.findMany({
        where: { status: 'live' },
        include: { votes: true }
      });

      for (const poll of activePolls) {
        const trends = await this.aiService.detectImportantTrends(poll.pollNumber);
        
        if (trends.success && trends.shouldNotify) {
          await this.sendTrendNotification(poll.pollNumber, trends.trends);
        }
      }
    } catch (error) {
      console.error('Failed to check active polls:', error);
    }
  }

  private async sendTrendNotification(pollNumber: string, trends: any) {
    try {
      // Get poll details
      const poll = await this.prisma.poll.findUnique({
        where: { pollNumber },
        include: { votes: { include: { user: true } } }
      });

      if (!poll) return;

      // Get unique users who have voted
      const uniqueUsers = Array.from(new Set(poll.votes.map(vote => vote.userId)));

      // Create notification for each user
      for (const userId of uniqueUsers) {
        // Check if notification model exists, if not create a custom notification
        try {
          await this.prisma.$queryRaw`
            INSERT INTO Notification (userId, type, title, message, data, createdAt, updatedAt)
            VALUES (${userId}, 'TREND_ALERT', 'Important Poll Trend Detected', 
            ${this.generateTrendMessage(poll, trends)}, 
            ${JSON.stringify({ pollNumber, trends })}, NOW(), NOW())
          `;
        } catch (error) {
          console.error('Failed to create notification:', error);
          // Fallback to a simpler notification method if needed
        }
      }
    } catch (error) {
      console.error('Failed to send trend notification:', error);
    }
  }

  private generateTrendMessage(poll: any, trends: any): string {
    if (trends.anomalies?.length > 0) {
      return `Unusual activity detected in poll: "${poll.title}"`;
    }
    
    if (trends.rateOfChange > 0.5) {
      return `Rapid changes in poll: "${poll.title}"`;
    }
    
    return `High engagement in poll: "${poll.title}"`;
  }
} 