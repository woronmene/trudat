import { CloudWatchClient, PutDashboardCommand, PutMetricAlarmCommand } from "@aws-sdk/client-cloudwatch";

export class TruDatCloudWatchDashboard {
  private client: CloudWatchClient;
  private distributionId: string;

  constructor(distributionId: string) {
    this.distributionId = distributionId;
    this.client = new CloudWatchClient({ region: 'us-east-1' });
  }

  async createTruDatDashboard() {
    const dashboardBody = {
      widgets: [
        {
          type: "metric",
          x: 0, y: 0, width: 12, height: 6,
          properties: {
            metrics: [
              ["AWS/CloudFront", "Requests", "DistributionId", this.distributionId],
              [".", "BytesDownloaded", ".", "."],
              [".", "BytesUploaded", ".", "."]
            ],
            view: "timeSeries",
            stacked: false,
            region: "us-east-1",
            title: "TruDat CDN - Traffic Overview",
            period: 300
          }
        },
        {
          type: "metric",
          x: 12, y: 0, width: 12, height: 6,
          properties: {
            metrics: [
              ["AWS/CloudFront", "CacheHitRate", "DistributionId", this.distributionId],
              [".", "ErrorRate", ".", "."]
            ],
            view: "timeSeries",
            stacked: false,
            region: "us-east-1",
            title: "TruDat CDN - Performance Metrics",
            period: 300,
            yAxis: {
              left: { min: 0, max: 100 }
            }
          }
        },
        {
          type: "metric",
          x: 0, y: 6, width: 8, height: 6,
          properties: {
            metrics: [
              ["AWS/CloudFront", "4xxErrorRate", "DistributionId", this.distributionId],
              [".", "5xxErrorRate", ".", "."]
            ],
            view: "timeSeries",
            stacked: false,
            region: "us-east-1",
            title: "TruDat CDN - Error Rates",
            period: 300
          }
        }
      ]
    };

    const command = new PutDashboardCommand({
      DashboardName: `TruDat-CloudFront-${this.distributionId}`,
      DashboardBody: JSON.stringify(dashboardBody)
    });

    await this.client.send(command);
    console.log('✅ CloudWatch dashboard created');
  }
}

export class TruDatCloudWatchAlarms {
  private client: CloudWatchClient;
  private distributionId: string;

  constructor(distributionId: string) {
    this.distributionId = distributionId;
    this.client = new CloudWatchClient({ region: 'us-east-1' });
  }

  async createTruDatAlarms() {
    // High error rate alarm
    await this.createAlarm({
      AlarmName: `TruDat-HighErrorRate-${this.distributionId}`,
      AlarmDescription: 'TruDat CloudFront high error rate',
      MetricName: '4xxErrorRate',
      Threshold: 5.0, // 5% error rate
      ComparisonOperator: 'GreaterThanThreshold',
      EvaluationPeriods: 2,
      Period: 300
    });

    // Low cache hit rate alarm
    await this.createAlarm({
      AlarmName: `TruDat-LowCacheHitRate-${this.distributionId}`,
      AlarmDescription: 'TruDat CloudFront low cache hit rate',
      MetricName: 'CacheHitRate',
      Threshold: 80.0, // 80% cache hit rate
      ComparisonOperator: 'LessThanThreshold',
      EvaluationPeriods: 3,
      Period: 600
    });

    console.log('✅ CloudWatch alarms created');
  }

  private async createAlarm(config: any) {
    const command = new PutMetricAlarmCommand({
      ...config,
      Namespace: 'AWS/CloudFront',
      Dimensions: [{
        Name: 'DistributionId',
        Value: this.distributionId
      }],
      Statistic: config.Statistic || 'Average',
      ActionsEnabled: true
    });

    await this.client.send(command);
  }
} 