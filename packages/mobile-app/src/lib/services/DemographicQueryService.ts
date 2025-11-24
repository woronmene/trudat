import { DatabaseProvider, DatabaseProviderFactory } from './DatabaseProvider';
import { PerformanceMonitor } from './PerformanceMonitor';
import { getEthnicityLabel } from '@/lib/ethnicity-config';

export interface DemographicQueryOptions {
  pollNumber: string;
  optionText?: string;
  optionId?: string;
  date?: Date;
  genderFilter?: string;
  limit?: number;
}

export interface DemographicBreakdown {
  label: string;
  count: number;
  percentage?: number;
}

export interface DemographicQueryResult {
  data: DemographicBreakdown[];
  total: number;
  queryTime: number;
}

/**
 * Database-agnostic demographic query service
 * Works with any database through the DatabaseProvider interface
 */
export class DemographicQueryService {
  private static instance: DemographicQueryService;
  private databaseProvider: DatabaseProvider | null = null;

  private constructor() {}

  public static getInstance(): DemographicQueryService {
    if (!DemographicQueryService.instance) {
      DemographicQueryService.instance = new DemographicQueryService();
    }
    return DemographicQueryService.instance;
  }

  /**
   * Initialize the service with the appropriate database provider
   */
  public async initialize(): Promise<void> {
    if (!this.databaseProvider) {
      this.databaseProvider = await DatabaseProviderFactory.createProvider();
    }
  }

  /**
   * Get age group breakdown (database-agnostic for 1M+ votes)
   */
  public async getAgeBreakdown(options: DemographicQueryOptions): Promise<DemographicQueryResult> {
    await this.initialize();
    
    const startTime = Date.now();
    
    try {
      let results;
      
      // Use database-specific optimization
      if (process.env.DATABASE_TYPE === 'dynamodb') {
        // DynamoDB: Use query with GSI and application-level grouping
        const query = this.buildDemographicQuery(options, 'age');
        results = await this.databaseProvider!.queryDemographics(query);
      } else {
        // MongoDB: Use aggregation pipeline for better performance
        const pipeline = this.buildAgeAggregationPipeline(options);
        results = await this.databaseProvider!.aggregateDemographics(pipeline);
      }
      
      // Transform results to breakdown format
      let breakdown;
      if (process.env.DATABASE_TYPE === 'dynamodb') {
        // Application-level age grouping for DynamoDB
        breakdown = this.groupByAgeRanges(results);
      } else {
        // MongoDB aggregation provides grouped results, calculate percentages
        const totalCount = results.reduce((sum: number, result: any) => sum + result.count, 0);
        breakdown = results.map((result: any) => ({
          label: result._id,
          count: result.count,
          percentage: totalCount > 0 ? (result.count / totalCount) * 100 : 0
        }));
      }

      const queryTime = Date.now() - startTime;
      
      // Record performance metrics
      const performanceMonitor = PerformanceMonitor.getInstance();
      performanceMonitor.recordQuery({
        queryType: 'age_breakdown',
        pollNumber: options.pollNumber,
        queryTime,
        resultCount: breakdown.length,
        timestamp: new Date(),
        databaseType: process.env.DATABASE_TYPE || 'mongodb'
      });

      return {
        data: breakdown,
        total: breakdown.reduce((sum: number, item: DemographicBreakdown) => sum + item.count, 0),
        queryTime
      };
    } catch (error) {
      console.error('Error getting age breakdown:', error);
      throw error;
    }
  }

  /**
   * Get location breakdown
   */
  public async getLocationBreakdown(options: DemographicQueryOptions): Promise<DemographicQueryResult> {
    await this.initialize();
    
    const startTime = Date.now();
    
    try {
      const query = this.buildDemographicQuery(options, 'location');
      const results = await this.databaseProvider!.queryDemographics(query);
      
      // Group by country
      const countries = new Map<string, number>();
      
      results.forEach((result: any) => {
        const country = result.location?.country || 'Unknown';
        countries.set(country, (countries.get(country) || 0) + 1);
      });

      const breakdown = Array.from(countries.entries())
        .map(([label, count]) => ({
          label,
          count,
          percentage: results.length > 0 ? ((count / results.length) * 100) : 0
        }))
        .sort((a, b) => b.count - a.count);

      return {
        data: breakdown,
        total: results.length,
        queryTime: Date.now() - startTime
      };
    } catch (error) {
      console.error('Error getting location breakdown:', error);
      throw error;
    }
  }

  /**
   * Get ethnicity breakdown
   */
  public async getEthnicityBreakdown(options: DemographicQueryOptions): Promise<DemographicQueryResult> {
    await this.initialize();
    
    const startTime = Date.now();
    
    try {
      const query = this.buildDemographicQuery(options, 'ethnicity');
      const results = await this.databaseProvider!.queryDemographics(query);
      
      // Group by ethnicity
      const ethnicities = new Map<string, number>();
      
      results.forEach((result: any) => {
        const ethnicity = result.demographics?.ethnicity || 'Unknown';
        ethnicities.set(ethnicity, (ethnicities.get(ethnicity) || 0) + 1);
      });

      const breakdown = Array.from(ethnicities.entries())
        .map(([label, count]) => ({
          label: this.getEthnicityDisplayName(label),
          count,
          percentage: results.length > 0 ? ((count / results.length) * 100) : 0
        }))
        .sort((a, b) => b.count - a.count);

      return {
        data: breakdown,
        total: results.length,
        queryTime: Date.now() - startTime
      };
    } catch (error) {
      console.error('Error getting ethnicity breakdown:', error);
      throw error;
    }
  }

  /**
   * Get comprehensive demographics for a poll
   */
  public async getPollDemographics(pollNumber: string): Promise<{
    genderBreakdown: { [key: string]: number };
    ageBreakdown: { [key: string]: number };
    locationBreakdown: { [key: string]: number };
    ethnicityBreakdown: { [key: string]: number };
    totalVotes: number;
  }> {
    await this.initialize();
    
    try {
      const query = {
        pollNumber,
        isLatestVote: true
      };
      
      const results = await this.databaseProvider!.queryDemographics(query);
      
      const genderBreakdown = { male: 0, female: 0, other: 0 };
      const ageBreakdown = {
        under18: 0, age18to24: 0, age25to34: 0,
        age35to44: 0, age45to54: 0, age55to64: 0, age65Plus: 0
      };
      const locationBreakdown: { [key: string]: number } = {};
      const ethnicityBreakdown: { [key: string]: number } = {};

      results.forEach((result: any) => {
        // Gender
        const gender = result.demographics?.gender;
        if (gender && gender in genderBreakdown) {
          genderBreakdown[gender as keyof typeof genderBreakdown]++;
        }

        // Age
        const age = result.demographics?.age;
        if (age) {
          if (age < 18) ageBreakdown.under18++;
          else if (age >= 18 && age <= 24) ageBreakdown.age18to24++;
          else if (age >= 25 && age <= 34) ageBreakdown.age25to34++;
          else if (age >= 35 && age <= 44) ageBreakdown.age35to44++;
          else if (age >= 45 && age <= 54) ageBreakdown.age45to54++;
          else if (age >= 55 && age <= 64) ageBreakdown.age55to64++;
        else if (age >= 65) ageBreakdown.age65Plus++;
        }

        // Location
        const country = result.location?.country || 'Unknown';
        locationBreakdown[country] = (locationBreakdown[country] || 0) + 1;

        // Ethnicity
        const ethnicity = result.demographics?.ethnicity || 'Unknown';
        const displayName = this.getEthnicityDisplayName(ethnicity);
        ethnicityBreakdown[displayName] = (ethnicityBreakdown[displayName] || 0) + 1;
      });

      return {
        genderBreakdown,
        ageBreakdown,
        locationBreakdown,
        ethnicityBreakdown,
        totalVotes: results.length
      };
    } catch (error) {
      console.error('Error getting poll demographics:', error);
      throw error;
    }
  }

  /**
   * Application-level age grouping for DynamoDB compatibility
   */
  private groupByAgeRanges(results: any[]): DemographicBreakdown[] {
    const ageGroups = {
      'Under 18': 0,
      '18-24': 0,
      '25-34': 0,
      '35-44': 0,
      '45-54': 0,
      '55-64': 0,
      '65+': 0
    };

    results.forEach((result: any) => {
      const age = result.demographics?.age;
      if (age) {
        if (age < 18) ageGroups['Under 18']++;
        else if (age >= 18 && age <= 24) ageGroups['18-24']++;
        else if (age >= 25 && age <= 34) ageGroups['25-34']++;
        else if (age >= 35 && age <= 44) ageGroups['35-44']++;
        else if (age >= 45 && age <= 54) ageGroups['45-54']++;
        else if (age >= 55 && age <= 64) ageGroups['55-64']++;
        else if (age >= 65) ageGroups['65+']++;
      }
    });

    const total = results.length;
    return Object.entries(ageGroups)
      .filter(([_, count]) => count > 0)
      .map(([label, count]) => ({
        label,
        count,
        percentage: total > 0 ? ((count / total) * 100) : 0
      }));
  }

  /**
   * Build optimized aggregation pipeline for age breakdown (MongoDB only)
   */
  private buildAgeAggregationPipeline(options: DemographicQueryOptions): any[] {
    const matchStage: any = {
      pollNumber: options.pollNumber,
      isLatestVote: true
    };

    // Filter by the specific option
    if (options.optionId) {
      matchStage.optionId = options.optionId;
    }

    // Apply date cutoff if specified
    if (options.date) {
      const cutoffDate = new Date(options.date);
      matchStage.createdAt = { $lte: cutoffDate };
    }

    // Apply gender filter if specified
    if (options.genderFilter && options.genderFilter !== 'Total') {
      matchStage['demographics.gender'] = options.genderFilter.toLowerCase();
    }

    const pipeline = [
      { $match: matchStage },
      {
        $addFields: {
          ageGroup: {
            $switch: {
              branches: [
                { case: { $lt: ['$demographics.age', 18] }, then: 'Under 18' },
                { case: { $and: [{ $gte: ['$demographics.age', 18] }, { $lte: ['$demographics.age', 24] }] }, then: '18-24' },
                { case: { $and: [{ $gte: ['$demographics.age', 25] }, { $lte: ['$demographics.age', 34] }] }, then: '25-34' },
                { case: { $and: [{ $gte: ['$demographics.age', 35] }, { $lte: ['$demographics.age', 44] }] }, then: '35-44' },
                { case: { $and: [{ $gte: ['$demographics.age', 45] }, { $lte: ['$demographics.age', 54] }] }, then: '45-54' },
                { case: { $and: [{ $gte: ['$demographics.age', 55] }, { $lte: ['$demographics.age', 64] }] }, then: '55-64' },
                { case: { $gte: ['$demographics.age', 65] }, then: '65+' }
              ],
              default: 'Unknown'
            }
          }
        }
      },
      { $match: { ageGroup: { $ne: 'Unknown' } } },
      {
        $group: {
          _id: '$ageGroup',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ];

    return pipeline;
  }

  /**
   * Get proper English display name for ethnicity
   */
  private getEthnicityDisplayName(ethnicityValue: string): string {
    // Map common database values to proper English names
    const ethnicityMapping: Record<string, string> = {
      'nigerian': 'Nigerian',
      'american': 'American',
      'british': 'British',
      'ghanaian': 'Ghanaian',
      'south_african': 'South African',
      'canadian': 'Canadian',
      'australian': 'Australian',
      'indian': 'Indian',
      'chinese': 'Chinese',
      'brazilian': 'Brazilian',
      'mixed': 'Mixed Race',
      'prefer_not_to_say': 'Prefer not to say',
      'unknown': 'Unknown',
      'african_black': 'Black African',
      'white_caucasian': 'White/Caucasian',
      'hispanic_latino': 'Hispanic/Latino',
      'middle_eastern': 'Middle Eastern',
      'east_asian': 'East Asian',
      'southeast_asian': 'Southeast Asian',
      'south_asian': 'South Asian',
      'pacific_islander': 'Pacific Islander',
      'native_american': 'Native American',
      'mixed_race': 'Mixed Race',
      'other': 'Other'
    };
    
    // Try to get from the ethnicity config first
    const configLabel = getEthnicityLabel(ethnicityValue);
    if (configLabel && configLabel !== ethnicityValue) {
      return configLabel;
    }
    
    // Fall back to the mapping
    return ethnicityMapping[ethnicityValue.toLowerCase()] || ethnicityValue;
  }

  /**
   * Build database-agnostic query to get voter demographics for specific votes
   */
  private buildDemographicQuery(options: DemographicQueryOptions, type: string): any {
    const query: any = {
      pollNumber: options.pollNumber,
      isLatestVote: true
    };

    // Filter by the specific option to get those voters
    if (options.optionId) {
      query.optionId = options.optionId;
    }
    // If optionText is provided, we need to join with options collection
    else if (options.optionText) {
      // Store the optionText for later filtering
      query._optionTextFilter = options.optionText;
    }

    // Apply date cutoff if specified (votes up to that date)
    if (options.date) {
      const cutoffDate = new Date(options.date);
      query.createdAt = {
        $lte: cutoffDate
      };
    }

    // Apply gender filter if specified (filter by voter gender)
    if (options.genderFilter && options.genderFilter !== 'Total') {
      query['demographics.gender'] = options.genderFilter.toLowerCase();
    }

    return query;
  }
} 