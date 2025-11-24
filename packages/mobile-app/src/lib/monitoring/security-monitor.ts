/**
 * Security Monitoring and Alerting System
 * Tracks security events, performance metrics, and potential threats
 */

import { NextRequest } from 'next/server';

export interface SecurityEvent {
  id: string;
  timestamp: Date;
  type: 'authentication' | 'authorization' | 'rate_limit' | 'suspicious_activity' | 'error' | 'performance';
  severity: 'low' | 'medium' | 'high' | 'critical';
  source: string;
  details: any;
  ipAddress?: string;
  userAgent?: string;
  userId?: string;
  sessionId?: string;
}

export interface AlertRule {
  id: string;
  name: string;
  description: string;
  condition: (events: SecurityEvent[]) => boolean;
  severity: 'low' | 'medium' | 'high' | 'critical';
  action: 'log' | 'email' | 'slack' | 'webhook';
  enabled: boolean;
}

export interface PerformanceMetric {
  timestamp: Date;
  endpoint: string;
  responseTime: number;
  statusCode: number;
  userId?: string;
  ipAddress?: string;
}

class SecurityMonitor {
  private static instance: SecurityMonitor;
  private events: SecurityEvent[] = [];
  private metrics: PerformanceMetric[] = [];
  private alertRules: AlertRule[] = [];
  private isInitialized = false;

  private constructor() {
    this.initializeAlertRules();
  }

  public static getInstance(): SecurityMonitor {
    if (!SecurityMonitor.instance) {
      SecurityMonitor.instance = new SecurityMonitor();
    }
    return SecurityMonitor.instance;
  }

  // Initialize alert rules
  private initializeAlertRules() {
    this.alertRules = [
      // Rate limiting alerts
      {
        id: 'rate_limit_exceeded',
        name: 'Rate Limit Exceeded',
        description: 'Multiple rate limit violations from same IP',
        condition: (events) => {
          const rateLimitEvents = events.filter(e => 
            e.type === 'rate_limit' && 
            e.timestamp > new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
          );
          return rateLimitEvents.length >= 10;
        },
        severity: 'medium',
        action: 'slack',
        enabled: true
      },

      // Authentication failures
      {
        id: 'auth_failures',
        name: 'Authentication Failures',
        description: 'Multiple authentication failures from same IP',
        condition: (events) => {
          const authEvents = events.filter(e => 
            e.type === 'authentication' && 
            e.details?.success === false &&
            e.timestamp > new Date(Date.now() - 10 * 60 * 1000) // Last 10 minutes
          );
          return authEvents.length >= 5;
        },
        severity: 'high',
        action: 'email',
        enabled: true
      },

      // Suspicious activity
      {
        id: 'suspicious_activity',
        name: 'Suspicious Activity Detected',
        description: 'Unusual patterns detected',
        condition: (events) => {
          const suspiciousEvents = events.filter(e => 
            e.type === 'suspicious_activity' &&
            e.timestamp > new Date(Date.now() - 15 * 60 * 1000) // Last 15 minutes
          );
          return suspiciousEvents.length >= 3;
        },
        severity: 'high',
        action: 'slack',
        enabled: true
      },

      // Performance degradation
      {
        id: 'performance_degradation',
        name: 'Performance Degradation',
        description: 'Response times significantly increased',
        condition: (events) => {
          const performanceEvents = events.filter(e => 
            e.type === 'performance' &&
            e.timestamp > new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
          );
          const avgResponseTime = performanceEvents.reduce((sum, e) => 
            sum + (e.details?.responseTime || 0), 0
          ) / performanceEvents.length;
          return avgResponseTime > 5000; // 5 seconds
        },
        severity: 'medium',
        action: 'log',
        enabled: true
      },

      // Critical errors
      {
        id: 'critical_errors',
        name: 'Critical Errors',
        description: 'Multiple critical errors detected',
        condition: (events) => {
          const criticalEvents = events.filter(e => 
            e.type === 'error' && 
            e.severity === 'critical' &&
            e.timestamp > new Date(Date.now() - 5 * 60 * 1000) // Last 5 minutes
          );
          return criticalEvents.length >= 3;
        },
        severity: 'critical',
        action: 'webhook',
        enabled: true
      }
    ];
  }

  // Log security event
  public logEvent(event: Omit<SecurityEvent, 'id' | 'timestamp'>): void {
    const securityEvent: SecurityEvent = {
      ...event,
      id: this.generateId(),
      timestamp: new Date()
    };

    this.events.push(securityEvent);
    
    // Keep only last 1000 events
    if (this.events.length > 1000) {
      this.events = this.events.slice(-1000);
    }

    // Check alert rules
    this.checkAlertRules();

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log('🔒 Security Event:', securityEvent);
    }
  }

  // Log performance metric
  public logPerformanceMetric(metric: Omit<PerformanceMetric, 'timestamp'>): void {
    const performanceMetric: PerformanceMetric = {
      ...metric,
      timestamp: new Date()
    };

    this.metrics.push(performanceMetric);
    
    // Keep only last 1000 metrics
    if (this.metrics.length > 1000) {
      this.metrics = this.metrics.slice(-1000);
    }

    // Check for performance issues
    if (metric.responseTime > 3000) { // 3 seconds
      this.logEvent({
        type: 'performance',
        severity: 'medium',
        source: 'performance_monitor',
        details: {
          endpoint: metric.endpoint,
          responseTime: metric.responseTime,
          statusCode: metric.statusCode
        },
        ipAddress: metric.ipAddress,
        userId: metric.userId
      });
    }
  }

  // Check alert rules
  private checkAlertRules(): void {
    for (const rule of this.alertRules) {
      if (!rule.enabled) continue;

      if (rule.condition(this.events)) {
        this.triggerAlert(rule);
      }
    }
  }

  // Trigger alert
  private async triggerAlert(rule: AlertRule): Promise<void> {
    const alert = {
      rule,
      timestamp: new Date(),
      events: this.events.filter(e => 
        e.timestamp > new Date(Date.now() - 15 * 60 * 1000) // Last 15 minutes
      )
    };

    switch (rule.action) {
      case 'log':
        console.error(`🚨 SECURITY ALERT: ${rule.name}`, alert);
        break;
      
      case 'email':
        await this.sendEmailAlert(alert);
        break;
      
      case 'slack':
        await this.sendSlackAlert(alert);
        break;
      
      case 'webhook':
        await this.sendWebhookAlert(alert);
        break;
    }
  }

  // Send email alert
  private async sendEmailAlert(alert: any): Promise<void> {
    // Implementation depends on your email service
    console.log('📧 Email alert would be sent:', alert.rule.name);
  }

  // Send Slack alert
  private async sendSlackAlert(alert: any): Promise<void> {
    // Implementation depends on your Slack integration
    console.log('💬 Slack alert would be sent:', alert.rule.name);
  }

  // Send webhook alert
  private async sendWebhookAlert(alert: any): Promise<void> {
    // Implementation depends on your webhook configuration
    console.log('🔗 Webhook alert would be sent:', alert.rule.name);
  }

  // Generate unique ID
  private generateId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }

  // Get security events
  public getEvents(filter?: Partial<SecurityEvent>): SecurityEvent[] {
    let events = this.events;

    if (filter) {
      events = events.filter(event => {
        return Object.entries(filter).every(([key, value]) => 
          event[key as keyof SecurityEvent] === value
        );
      });
    }

    return events;
  }

  // Get performance metrics
  public getMetrics(filter?: Partial<PerformanceMetric>): PerformanceMetric[] {
    let metrics = this.metrics;

    if (filter) {
      metrics = metrics.filter(metric => {
        return Object.entries(filter).every(([key, value]) => 
          metric[key as keyof PerformanceMetric] === value
        );
      });
    }

    return metrics;
  }

  // Get security statistics
  public getSecurityStats(): any {
    const now = new Date();
    const lastHour = new Date(now.getTime() - 60 * 60 * 1000);
    const lastDay = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const recentEvents = this.events.filter(e => e.timestamp > lastHour);
    const dailyEvents = this.events.filter(e => e.timestamp > lastDay);

    return {
      totalEvents: this.events.length,
      eventsLastHour: recentEvents.length,
      eventsLastDay: dailyEvents.length,
      eventsByType: this.groupBy(recentEvents, 'type'),
      eventsBySeverity: this.groupBy(recentEvents, 'severity'),
      topSources: this.getTopSources(recentEvents),
      averageResponseTime: this.calculateAverageResponseTime()
    };
  }

  // Group events by property
  private groupBy(events: SecurityEvent[], property: keyof SecurityEvent): Record<string, number> {
    return events.reduce((acc, event) => {
      const value = event[property] as string;
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }

  // Get top sources
  private getTopSources(events: SecurityEvent[]): string[] {
    const sourceCounts = this.groupBy(events, 'source');
    return Object.entries(sourceCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([source]) => source);
  }

  // Calculate average response time
  private calculateAverageResponseTime(): number {
    const recentMetrics = this.metrics.filter(m => 
      m.timestamp > new Date(Date.now() - 60 * 60 * 1000) // Last hour
    );
    
    if (recentMetrics.length === 0) return 0;
    
    const totalTime = recentMetrics.reduce((sum, m) => sum + m.responseTime, 0);
    return totalTime / recentMetrics.length;
  }

  // Clear old events
  public clearOldEvents(olderThanHours: number = 24): void {
    const cutoff = new Date(Date.now() - olderThanHours * 60 * 60 * 1000);
    this.events = this.events.filter(e => e.timestamp > cutoff);
    this.metrics = this.metrics.filter(m => m.timestamp > cutoff);
  }
}

// Export singleton instance
export const securityMonitor = SecurityMonitor.getInstance();

// Middleware helper functions
export function logSecurityEvent(
  type: SecurityEvent['type'],
  severity: SecurityEvent['severity'],
  source: string,
  details: any,
  request?: NextRequest
): void {
  securityMonitor.logEvent({
    type,
    severity,
    source,
    details,
    ipAddress: request?.headers.get('x-forwarded-for') || 
               request?.headers.get('x-real-ip') || 
               'unknown',
    userAgent: request?.headers.get('user-agent'),
    sessionId: request?.headers.get('x-session-id')
  });
}

export function logPerformanceMetric(
  endpoint: string,
  responseTime: number,
  statusCode: number,
  request?: NextRequest
): void {
  securityMonitor.logPerformanceMetric({
    endpoint,
    responseTime,
    statusCode,
    ipAddress: request?.headers.get('x-forwarded-for') || 
               request?.headers.get('x-real-ip') || 
               'unknown',
    userId: request?.headers.get('x-user-id')
  });
}
