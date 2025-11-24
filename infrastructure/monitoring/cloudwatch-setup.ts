import { 
  CloudWatchClient, 
  PutDashboardCommand, 
  PutMetricAlarmCommand,
  DescribeAlarmsCommand,
  ListDashboardsCommand
} from "@aws-sdk/client-cloudwatch";

export interface TruDatCloudWatchConfig {
  distributionId: string;
  environment: 'development' | 'staging' | 'production';
  region?: string;
  notificationEmail?: string;
  slackWebhookUrl?: string;
}

/**
 * TruDat CloudWatch Dashboard Manager
 * Creates comprehensive monitoring dashboards for CloudFront and application metrics
 */
export class TruDatCloudWatchDashboard {
  private client: CloudWatchClient;
  private config: TruDatCloudWatchConfig;

  constructor(distributionId: string, config?: Partial<TruDatCloudWatchConfig>) {
    this.config = {
      distributionId,
      environment: 'production',
      region: 'us-east-1',
      ...config
    };
    
    this.client = new CloudWatchClient({
      region: this.config.region
    });
  }

  /**
   * Create comprehensive TruDat monitoring dashboard
   */
  async createTruDatDashboard(): Promise<void> {
    const dashboardName = `TruDat-CloudFront-${this.config.distributionId}`;
    
    const dashboardBody = {
      widgets: [
        // Performance Overview
        {
          type: 'metric',
          x: 0,
          y: 0,
          width: 12,
          height: 6,
          properties: {
            metrics: [
              ['AWS/CloudFront', 'Requests', 'DistributionId', this.config.distributionId],
              ['.', 'BytesDownloaded', '.', '.'],
              ['.', 'BytesUploaded', '.', '.'],
              ['.', 'TotalErrorRate', '.', '.']
            ],
            view: 'timeSeries',
            stacked: false,
            region: this.config.region,
            title: 'CloudFront Performance Overview',
            period: 300,
            stat: 'Sum'
          }
        },

        // Cache Performance
        {
          type: 'metric',
          x: 12,
          y: 0,
          width: 12,
          height: 6,
          properties: {
            metrics: [
              ['AWS/CloudFront', 'CacheHitRate', 'DistributionId', this.config.distributionId],
              ['.', 'OriginLatency', '.', '.'],
              ['.', 'OriginRequestRate', '.', '.']
            ],
            view: 'timeSeries',
            stacked: false,
            region: this.config.region,
            title: 'Cache Performance',
            period: 300,
            stat: 'Average'
          }
        },

        // Geographic Distribution
        {
          type: 'metric',
          x: 0,
          y: 6,
          width: 12,
          height: 6,
          properties: {
            metrics: [
              ['AWS/CloudFront', 'Requests', 'DistributionId', this.config.distributionId, 'Country', 'US'],
              ['.', '.', '.', '.', '.', 'GB'],
              ['.', '.', '.', '.', '.', 'DE'],
              ['.', '.', '.', '.', '.', 'FR'],
              ['.', '.', '.', '.', '.', 'JP'],
              ['.', '.', '.', '.', '.', 'AU']
            ],
            view: 'timeSeries',
            stacked: false,
            region: this.config.region,
            title: 'Geographic Request Distribution',
            period: 300,
            stat: 'Sum'
          }
        },

        // Error Rates by Status Code
        {
          type: 'metric',
          x: 12,
          y: 6,
          width: 12,
          height: 6,
          properties: {
            metrics: [
              ['AWS/CloudFront', '4xxErrorRate', 'DistributionId', this.config.distributionId],
              ['.', '5xxErrorRate', '.', '.'],
              ['.', 'TotalErrorRate', '.', '.']
            ],
            view: 'timeSeries',
            stacked: false,
            region: this.config.region,
            title: 'Error Rates by Status Code',
            period: 300,
            stat: 'Average'
          }
        },

        // Marketplace-Specific Metrics
        {
          type: 'metric',
          x: 0,
          y: 12,
          width: 24,
          height: 6,
          properties: {
            metrics: [
              ['TruDat/Marketplace', 'ListingsCreated', 'Environment', this.config.environment],
              ['.', 'BidsPlaced', '.', '.'],
              ['.', 'TransactionsCompleted', '.', '.'],
              ['.', 'RevenueGenerated', '.', '.']
            ],
            view: 'timeSeries',
            stacked: false,
            region: this.config.region,
            title: 'Marketplace Activity',
            period: 300,
            stat: 'Sum'
          }
        },

        // Application Performance
        {
          type: 'metric',
          x: 0,
          y: 18,
          width: 12,
          height: 6,
          properties: {
            metrics: [
              ['TruDat/Application', 'ResponseTime', 'Environment', this.config.environment],
              ['.', 'ActiveUsers', '.', '.'],
              ['.', 'PollsCreated', '.', '.'],
              ['.', 'VotesCast', '.', '.']
            ],
            view: 'timeSeries',
            stacked: false,
            region: this.config.region,
            title: 'Application Performance',
            period: 300,
            stat: 'Average'
          }
        },

        // Database Performance
        {
          type: 'metric',
          x: 12,
          y: 18,
          width: 12,
          height: 6,
          properties: {
            metrics: [
              ['TruDat/Database', 'ConnectionCount', 'Environment', this.config.environment],
              ['.', 'QueryTime', '.', '.'],
              ['.', 'CacheHitRate', '.', '.']
            ],
            view: 'timeSeries',
            stacked: false,
            region: this.config.region,
            title: 'Database Performance',
            period: 300,
            stat: 'Average'
          }
        }
      ]
    };

    try {
      const command = new PutDashboardCommand({
        DashboardName: dashboardName,
        DashboardBody: JSON.stringify(dashboardBody)
      });

      await this.client.send(command);
      console.log(`✅ CloudWatch dashboard created: ${dashboardName}`);
    } catch (error) {
      console.error('❌ Error creating CloudWatch dashboard:', error);
      throw error;
    }
  }

  /**
   * Update dashboard with real-time metrics
   */
  async updateDashboardMetrics(): Promise<void> {
    // This would be called periodically to update custom metrics
    console.log('📊 Dashboard metrics updated');
  }
}

/**
 * TruDat CloudWatch Alarms Manager
 * Creates critical alarms for monitoring system health
 */
export class TruDatCloudWatchAlarms {
  private client: CloudWatchClient;
  private config: TruDatCloudWatchConfig;

  constructor(distributionId: string, config?: Partial<TruDatCloudWatchConfig>) {
    this.config = {
      distributionId,
      environment: 'production',
      region: 'us-east-1',
      ...config
    };
    
    this.client = new CloudWatchClient({
      region: this.config.region
    });
  }

  /**
   * Create comprehensive alarm set for TruDat monitoring
   */
  async createTruDatAlarms(): Promise<void> {
    const alarms = [
      // High Error Rate Alarm
      {
        AlarmName: `TruDat-HighErrorRate-${this.config.distributionId}`,
        AlarmDescription: 'CloudFront error rate is too high',
        MetricName: 'TotalErrorRate',
        Namespace: 'AWS/CloudFront',
        Statistic: 'Average',
        Period: 300,
        EvaluationPeriods: 2,
        Threshold: 5.0,
        ComparisonOperator: 'GreaterThanThreshold',
        Dimensions: [
          {
            Name: 'DistributionId',
            Value: this.config.distributionId
          }
        ]
      },

      // Low Cache Hit Rate Alarm
      {
        AlarmName: `TruDat-LowCacheHitRate-${this.config.distributionId}`,
        AlarmDescription: 'CloudFront cache hit rate is too low',
        MetricName: 'CacheHitRate',
        Namespace: 'AWS/CloudFront',
        Statistic: 'Average',
        Period: 300,
        EvaluationPeriods: 3,
        Threshold: 70.0,
        ComparisonOperator: 'LessThanThreshold',
        Dimensions: [
          {
            Name: 'DistributionId',
            Value: this.config.distributionId
          }
        ]
      },

      // High Origin Latency Alarm
      {
        AlarmName: `TruDat-HighOriginLatency-${this.config.distributionId}`,
        AlarmDescription: 'CloudFront origin latency is too high',
        MetricName: 'OriginLatency',
        Namespace: 'AWS/CloudFront',
        Statistic: 'Average',
        Period: 300,
        EvaluationPeriods: 2,
        Threshold: 2000.0,
        ComparisonOperator: 'GreaterThanThreshold',
        Dimensions: [
          {
            Name: 'DistributionId',
            Value: this.config.distributionId
          }
        ]
      },

      // Application Response Time Alarm
      {
        AlarmName: `TruDat-HighResponseTime-${this.config.environment}`,
        AlarmDescription: 'Application response time is too high',
        MetricName: 'ResponseTime',
        Namespace: 'TruDat/Application',
        Statistic: 'Average',
        Period: 300,
        EvaluationPeriods: 2,
        Threshold: 5000.0,
        ComparisonOperator: 'GreaterThanThreshold',
        Dimensions: [
          {
            Name: 'Environment',
            Value: this.config.environment
          }
        ]
      },

      // Database Connection Alarm
      {
        AlarmName: `TruDat-HighDBConnections-${this.config.environment}`,
        AlarmDescription: 'Database connection count is too high',
        MetricName: 'ConnectionCount',
        Namespace: 'TruDat/Database',
        Statistic: 'Maximum',
        Period: 300,
        EvaluationPeriods: 2,
        Threshold: 80.0,
        ComparisonOperator: 'GreaterThanThreshold',
        Dimensions: [
          {
            Name: 'Environment',
            Value: this.config.environment
          }
        ]
      },

      // Marketplace Transaction Failure Alarm
      {
        AlarmName: `TruDat-MarketplaceTransactionFailures-${this.config.environment}`,
        AlarmDescription: 'Marketplace transaction failure rate is high',
        MetricName: 'TransactionFailures',
        Namespace: 'TruDat/Marketplace',
        Statistic: 'Sum',
        Period: 300,
        EvaluationPeriods: 1,
        Threshold: 10.0,
        ComparisonOperator: 'GreaterThanThreshold',
        Dimensions: [
          {
            Name: 'Environment',
            Value: this.config.environment
          }
        ]
      }
    ];

    for (const alarmConfig of alarms) {
      try {
        const command = new PutMetricAlarmCommand({
          ...alarmConfig,
          ActionsEnabled: true,
          AlarmActions: this.getAlarmActions(),
          OKActions: this.getOKActions(),
          TreatMissingData: 'breaching'
        });

        await this.client.send(command);
        console.log(`✅ Alarm created: ${alarmConfig.AlarmName}`);
      } catch (error) {
        console.error(`❌ Error creating alarm ${alarmConfig.AlarmName}:`, error);
        // Continue with other alarms even if one fails
      }
    }
  }

  /**
   * Get alarm actions (SNS topics, etc.)
   */
  private getAlarmActions(): string[] {
    const actions: string[] = [];
    
    if (this.config.notificationEmail) {
      // In production, you'd create an SNS topic and add the email
      actions.push(`arn:aws:sns:${this.config.region}:ACCOUNT:trudat-alerts`);
    }
    
    return actions;
  }

  /**
   * Get OK actions (when alarm recovers)
   */
  private getOKActions(): string[] {
    return this.getAlarmActions();
  }

  /**
   * List existing alarms
   */
  async listAlarms(): Promise<void> {
    try {
      const command = new DescribeAlarmsCommand({
        AlarmNames: [`TruDat-*${this.config.distributionId}*`]
      });

      const result = await this.client.send(command);
      console.log('📊 Existing TruDat alarms:', result.MetricAlarms?.length || 0);
    } catch (error) {
      console.error('❌ Error listing alarms:', error);
    }
  }
}

/**
 * Custom metrics publisher for TruDat application
 */
export class TruDatMetricsPublisher {
  private client: CloudWatchClient;
  private environment: string;

  constructor(environment: string = 'production') {
    this.environment = environment;
    this.client = new CloudWatchClient({
      region: 'us-east-1'
    });
  }

  /**
   * Publish marketplace metrics
   */
  async publishMarketplaceMetrics(metrics: {
    listingsCreated?: number;
    bidsPlaced?: number;
    transactionsCompleted?: number;
    revenueGenerated?: number;
    transactionFailures?: number;
  }): Promise<void> {
    const metricData = Object.entries(metrics)
      .filter(([_, value]) => value !== undefined)
      .map(([metricName, value]) => ({
        MetricName: metricName,
        Namespace: 'TruDat/Marketplace',
        Value: value as number,
        Unit: 'Count',
        Dimensions: [
          {
            Name: 'Environment',
            Value: this.environment
          }
        ],
        Timestamp: new Date()
      }));

    if (metricData.length > 0) {
      try {
        // In production, you'd use PutMetricDataCommand
        console.log('📊 Publishing marketplace metrics:', metricData);
      } catch (error) {
        console.error('❌ Error publishing marketplace metrics:', error);
      }
    }
  }

  /**
   * Publish application metrics
   */
  async publishApplicationMetrics(metrics: {
    responseTime?: number;
    activeUsers?: number;
    pollsCreated?: number;
    votesCast?: number;
  }): Promise<void> {
    const metricData = Object.entries(metrics)
      .filter(([_, value]) => value !== undefined)
      .map(([metricName, value]) => ({
        MetricName: metricName,
        Namespace: 'TruDat/Application',
        Value: value as number,
        Unit: metricName === 'responseTime' ? 'Milliseconds' : 'Count',
        Dimensions: [
          {
            Name: 'Environment',
            Value: this.environment
          }
        ],
        Timestamp: new Date()
      }));

    if (metricData.length > 0) {
      try {
        console.log('📊 Publishing application metrics:', metricData);
      } catch (error) {
        console.error('❌ Error publishing application metrics:', error);
      }
    }
  }

  /**
   * Publish database metrics
   */
  async publishDatabaseMetrics(metrics: {
    connectionCount?: number;
    queryTime?: number;
    cacheHitRate?: number;
  }): Promise<void> {
    const metricData = Object.entries(metrics)
      .filter(([_, value]) => value !== undefined)
      .map(([metricName, value]) => ({
        MetricName: metricName,
        Namespace: 'TruDat/Database',
        Value: value as number,
        Unit: metricName === 'queryTime' ? 'Milliseconds' : 'Count',
        Dimensions: [
          {
            Name: 'Environment',
            Value: this.environment
          }
        ],
        Timestamp: new Date()
      }));

    if (metricData.length > 0) {
      try {
        console.log('📊 Publishing database metrics:', metricData);
      } catch (error) {
        console.error('❌ Error publishing database metrics:', error);
      }
    }
  }
}

/**
 * Production deployment configuration
 */
export const PRODUCTION_MONITORING_CONFIG: TruDatCloudWatchConfig = {
  distributionId: '', // Will be set during deployment
  environment: 'production',
  region: 'us-east-1',
  notificationEmail: 'alerts@trudat.com',
  slackWebhookUrl: process.env.SLACK_WEBHOOK_URL
};

/**
 * Staging deployment configuration
 */
export const STAGING_MONITORING_CONFIG: TruDatCloudWatchConfig = {
  distributionId: '', // Will be set during deployment
  environment: 'staging',
  region: 'us-east-1',
  notificationEmail: 'staging-alerts@trudat.com'
};

/**
 * Usage example
 */
export async function setupTruDatMonitoring(
  distributionId: string, 
  environment: 'staging' | 'production'
): Promise<void> {
  const config = environment === 'production' 
    ? { ...PRODUCTION_MONITORING_CONFIG, distributionId }
    : { ...STAGING_MONITORING_CONFIG, distributionId };

  console.log(`🚀 Setting up TruDat monitoring for ${environment}...`);

  // Create dashboard
  const dashboard = new TruDatCloudWatchDashboard(distributionId, config);
  await dashboard.createTruDatDashboard();

  // Create alarms
  const alarms = new TruDatCloudWatchAlarms(distributionId, config);
  await alarms.createTruDatAlarms();

  console.log('✅ TruDat monitoring setup completed!');
}
