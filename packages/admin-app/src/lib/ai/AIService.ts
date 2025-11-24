import OpenAI from 'openai';
import { PrismaClient, Poll, Option } from '@prisma/client';

// Define AI configuration
const AI_CONFIG = {
  openai: {
    model: "gpt-3.5-turbo",
    maxTokens: 500,
    temperature: 0.7
  }
};

// Define types for anomaly detection
interface AnomalyPattern {
  type: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  evidence: string[];
}

// Define type for similar poll detection
interface SimilarPoll {
  poll: Poll;
  similarityScore: number;
  reason: string;
}

export class AIService {
  private openai: OpenAI;
  private prisma: PrismaClient;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY environment variable is not set');
    }
    
    this.openai = new OpenAI({
      apiKey: apiKey,
    });
    this.prisma = new PrismaClient();
  }

  async testConfiguration() {
    try {
      const response = await this.openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: "Hello, this is a test message." }],
        max_tokens: 10,
      });

      return {
        success: true,
        message: "OpenAI configuration is working correctly",
        response: response.choices[0]?.message?.content || "No response content"
      };
    } catch (error) {
      console.error('OpenAI test failed:', error);
      return {
        success: false,
        message: "Failed to connect to OpenAI",
        error: error instanceof Error ? error.message : "Unknown error"
      };
    }
  }

  async detectAnomalies(pollNumber: string) {
    const poll = await this.prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: { votes: true }
    });

    if (!poll) {
      throw new Error(`Poll with number ${pollNumber} not found`);
    }

    const patterns = this.analyzeVotingPatterns(poll.votes);
    return this.identifyAnomalousPatterns(patterns);
  }

  private identifyAnomalousPatterns(patterns: any) {
    // Implement anomaly detection logic
    const anomalies: AnomalyPattern[] = [];
    
    // Check time-based anomalies
    if (patterns.timeDistribution) {
      // Add time-based anomaly detection
    }

    // Check user cluster anomalies
    if (patterns.userClusters) {
      // Add user cluster anomaly detection
    }

    // Check voting speed anomalies
    if (patterns.votingSpeed) {
      // Add voting speed anomaly detection
    }

    return {
      hasAnomalies: anomalies.length > 0,
      anomalies
    };
  }

  async generatePollPredictions(pollNumber: string, userId: string) {
    // Check if user has access to advanced AI features
    const hasAccess = await this.hasAdvancedAIAccess(userId);
    if (!hasAccess) {
      throw new Error('Advanced AI features are only available for Gold tier users');
    }

    const poll = await this.prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        votes: {
          include: { user: true }
        },
        options: true
      }
    });

    if (!poll) throw new Error('Poll not found');

    const analysis = await this.analyzePollData(poll);
    return this.predictOutcome(analysis);
  }

  async moderateContent(content: string) {
    const response = await this.openai.moderations.create({
      input: content
    });

    return {
      isAppropriate: !response.results[0].flagged,
      categories: response.results[0].categories,
      scores: response.results[0].category_scores
    };
  }

  async generateRecommendations(userId: string) {
    const userVotes = await this.prisma.vote.findMany({
      where: { userId },
      include: { poll: true }
    });

    const userPreferences = this.analyzeUserPreferences(userVotes);
    return this.recommendPolls(userPreferences);
  }

  private analyzeVotingPatterns(votes: any[]) {
    // Implement pattern analysis logic using statistical methods
    const patterns = {
      timeDistribution: this.calculateTimeDistribution(votes),
      userClusters: this.identifyUserClusters(votes),
      votingSpeed: this.analyzeVotingSpeed(votes)
    };

    return patterns;
  }

  private async analyzePollData(poll: Poll & { votes: any[]; options: Option[] }) {
    const demographics = this.analyzeDemographics(poll.votes);
    const engagement = this.calculateEngagement(poll);
    const trends = this.analyzeTrends(poll.votes);

    return {
      demographics,
      engagement,
      trends,
      totalVotes: poll.votes.length
    };
  }

  private async predictOutcome(analysis: any) {
    const prompt = this.constructPredictionPrompt(analysis);
    
    const completion = await this.openai.completions.create({
      model: AI_CONFIG.openai.model,
      prompt,
      max_tokens: AI_CONFIG.openai.maxTokens,
      temperature: AI_CONFIG.openai.temperature,
    });

    return this.parsePredictionResponse(completion.choices[0].text);
  }

  private analyzeUserPreferences(votes: any[]) {
    // Implement user preference analysis
    return {
      categories: this.extractPreferredCategories(votes),
      votingTimes: this.analyzeVotingTimes(votes),
      engagementLevel: this.calculateUserEngagement(votes)
    };
  }

  private async recommendPolls(preferences: any) {
    const activePolls = await this.prisma.poll.findMany({
      where: { status: 'live' },
      include: { votes: true }
    });

    return this.rankPollsByRelevance(activePolls, preferences);
  }

  // Helper methods
  private calculateTimeDistribution(votes: any[]) {
    // Implement time-based analysis
    return {};
  }

  private identifyUserClusters(votes: any[]) {
    // Implement clustering logic
    return [];
  }

  private analyzeVotingSpeed(votes: any[]) {
    // Implement voting speed analysis
    return {};
  }

  private analyzeDemographics(votes: any[]) {
    // Implement demographic analysis
    return {};
  }

  private calculateEngagement(poll: Poll & { votes: any[] }) {
    // Implement engagement metrics calculation
    return {};
  }

  private analyzeTrends(votes: any[]) {
    // Implement trend analysis
    return {
      rateOfChange: 0.3,
      engagementScore: 0.6
    };
  }

  private constructPredictionPrompt(analysis: any) {
    // Construct GPT prompt based on analysis
    return '';
  }

  private parsePredictionResponse(response: string | undefined) {
    // Parse and structure GPT response
    return {};
  }

  private extractPreferredCategories(votes: any[]) {
    // Implement category preference analysis
    return [];
  }

  private analyzeVotingTimes(votes: any[]) {
    // Implement voting time analysis
    return {};
  }

  private calculateUserEngagement(votes: any[]) {
    // Implement user engagement calculation
    return 0;
  }

  private rankPollsByRelevance(polls: Poll[], preferences: any) {
    // Implement poll ranking logic
    return [];
  }

  async generatePollInsights(pollNumber: string, userId: string) {
    // Check if user has access to advanced AI features
    const hasAccess = await this.hasAdvancedAIAccess(userId);
    if (!hasAccess) {
      throw new Error('Advanced AI features are only available for Gold tier users');
    }

    const poll = await this.prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        votes: {
          include: { user: true }
        },
        options: true
      }
    });

    if (!poll) throw new Error('Poll not found');

    const analysis = await this.analyzePollData(poll);
    const suggestions = await this.generateQuestionSuggestions(poll);

    return {
      analysis,
      suggestions,
      trends: await this.detectImportantTrends(pollNumber, userId)
    };
  }

  async generateQuestionSuggestions(poll: Poll & { votes: any[]; options: Option[] }) {
    const prompt = this.constructQuestionSuggestionPrompt(poll);
    
    const completion = await this.openai.completions.create({
      model: AI_CONFIG.openai.model,
      prompt,
      max_tokens: AI_CONFIG.openai.maxTokens,
      temperature: AI_CONFIG.openai.temperature,
    });

    return this.parseQuestionSuggestions(completion.choices[0].text);
  }

  async detectImportantTrends(pollNumber: string, userId: string) {
    // Check if user has access to advanced AI features
    const hasAccess = await this.hasAdvancedAIAccess(userId);
    if (!hasAccess) {
      throw new Error('Advanced AI features are only available for Gold tier users');
    }

    const poll = await this.prisma.poll.findUnique({
      where: { secureHash: pollNumber },
      include: {
        votes: {
          include: { user: true }
        },
        options: true
      }
    });

    if (!poll) throw new Error('Poll not found');

    const trends = this.analyzeTrends(poll.votes);
    const anomalies = await this.detectAnomalies(pollNumber);

    return {
      success: true,
      shouldNotify: this.isSignificantTrend(trends, anomalies),
      trends,
      anomalies
    };
  }

  private isSignificantTrend(trends: any, anomalies: any): boolean {
    return trends.rateOfChange > 0.5 || anomalies.hasAnomalies;
  }

  async generatePersonalizedRecommendations(userId: string) {
    const userVotes = await this.prisma.vote.findMany({
      where: { userId },
      include: { poll: true }
    });

    const preferences = this.analyzeUserPreferences(userVotes);
    const activePolls = await this.prisma.poll.findMany({
      where: { status: 'live' },
      include: { votes: true }
    });

    return activePolls
      .map(poll => ({
        poll,
        relevanceScore: this.calculateRelevanceScore(poll, preferences),
        reason: this.generateRecommendationReason(poll, preferences)
      }))
      .filter(rec => rec.relevanceScore > 0.5)
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, 5);
  }

  private calculateRelevanceScore(poll: Poll, preferences: any): number {
    // Implement relevance scoring logic
    return 0;
  }

  private generateRecommendationReason(poll: Poll, preferences: any): string {
    // Implement recommendation reason generation
    return '';
  }

  async findSimilarPolls(title: string, description?: string, limit: number = 3): Promise<SimilarPoll[]> {
    const existingPolls = await this.prisma.poll.findMany({
      where: { status: 'live' },
      include: {
        options: true,
        votes: true
      }
    });

    return this.comparePollsWithAI(title, description, existingPolls, limit);
  }

  private async comparePollsWithAI(
    title: string, 
    description: string | undefined, 
    existingPolls: (Poll & { options: Option[]; votes: any[] })[], 
    limit: number
  ): Promise<SimilarPoll[]> {
    const prompt = `Compare the following poll with existing polls and find the most similar ones:

New Poll:
Title: ${title}
Description: ${description || 'No description provided'}

Existing Polls:
${existingPolls.map(poll => `
Poll ${poll.secureHash}:
Title: ${poll.title}
Description: ${poll.description || 'No description'}
Options: ${poll.options.map(opt => opt.text).join(', ')}
Votes: ${poll.votes.length}
`).join('\n')}

Please analyze the similarity between the new poll and each existing poll based on:
1. Topic and theme
2. Question structure
3. Option types
4. Target audience
5. Purpose

Return the top ${limit} most similar polls with their similarity scores and reasons for similarity.`;

    const completion = await this.openai.completions.create({
      model: AI_CONFIG.openai.model,
      prompt,
      max_tokens: AI_CONFIG.openai.maxTokens,
      temperature: AI_CONFIG.openai.temperature,
    });

    return this.parseSimilarPollsResponse(completion.choices[0].text, existingPolls);
  }

  private parseSimilarPollsResponse(response: string | undefined, existingPolls: Poll[]): SimilarPoll[] {
    // Implement response parsing logic
    return [];
  }

  private constructQuestionSuggestionPrompt(poll: Poll & { votes: any[]; options: Option[] }): string {
    return `Based on the following poll data, suggest relevant follow-up questions:

Poll Title: ${poll.title}
Description: ${poll.description || 'No description'}
Total Votes: ${poll.votes.length}
Options: ${poll.options.map(opt => opt.text).join(', ')}

Please suggest 3-5 follow-up questions that would help gather more insights about the topic.`;
  }

  private parseQuestionSuggestions(response: string | undefined): string {
    // Implement response parsing logic
    return '';
  }

  private async hasAdvancedAIAccess(userId: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { userLevel: true }
    });

    return user?.userLevel === 'gold';
  }
} 