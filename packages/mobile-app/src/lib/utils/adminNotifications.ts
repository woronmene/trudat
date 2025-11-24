/**
 * Admin Notification Utilities
 * 
 * This module handles sending notifications to admins about data quality issues
 * and other system events that require admin attention.
 */

export interface AdminNotificationData {
  type: 'data_quality' | 'system_alert' | 'poll_issue';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  pollNumber?: string;
  pollTitle?: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface DataQualityIssue {
  pollNumber: string;
  pollTitle: string;
  issueType: 'others_percentage' | 'missing_locations' | 'geocoding_failure';
  percentage?: number;
  threshold?: number;
  affectedVotes?: number;
  totalVotes?: number;
}

/**
 * Send admin notification about data quality issues
 */
export async function sendAdminNotification(notification: AdminNotificationData): Promise<void> {
  try {
    // TODO: Implement actual notification system
    // This could be:
    // - Email notifications
    // - Slack/Discord webhooks
    // - Database logging for admin dashboard
    // - SMS notifications for critical issues
    
    console.log('🔔 ADMIN NOTIFICATION:', {
      type: notification.type,
      severity: notification.severity,
      title: notification.title,
      message: notification.message,
      pollNumber: notification.pollNumber,
      timestamp: notification.timestamp.toISOString()
    });

    // For now, we'll just log to console
    // In production, this would send to your notification system
    if (notification.severity === 'critical') {
      console.error('🚨 CRITICAL ADMIN ALERT:', notification);
    } else if (notification.severity === 'high') {
      console.warn('⚠️ HIGH PRIORITY ADMIN ALERT:', notification);
    } else {
      console.info('ℹ️ ADMIN NOTIFICATION:', notification);
    }

  } catch (error) {
    console.error('Failed to send admin notification:', error);
  }
}

/**
 * Check for data quality issues and send notifications
 */
export async function checkDataQualityAndNotify(
  pollNumber: string,
  pollTitle: string,
  locationData: Array<{ country: string; count: number }>
): Promise<void> {
  const totalVotes = locationData.reduce((sum, loc) => sum + loc.count, 0);
  const othersData = locationData.find(loc => 
    loc.country.toLowerCase() === 'others' || 
    loc.country.toLowerCase() === 'unknown'
  );
  
  if (othersData) {
    const othersPercentage = (othersData.count / totalVotes) * 100;
    
    let severity: 'low' | 'medium' | 'high' | 'critical' = 'low';
    let title = '';
    let message = '';
    
    if (othersPercentage > 10) {
      severity = 'critical';
      title = 'Critical Data Quality Issue';
      message = `Poll "${pollTitle}" has ${othersPercentage.toFixed(2)}% votes in "Others" category. This indicates a serious geocoding or location mapping problem.`;
    } else if (othersPercentage > 5) {
      severity = 'high';
      title = 'High Priority Data Quality Issue';
      message = `Poll "${pollTitle}" has ${othersPercentage.toFixed(2)}% votes in "Others" category. Review location mapping.`;
    } else if (othersPercentage > 2) {
      severity = 'medium';
      title = 'Data Quality Warning';
      message = `Poll "${pollTitle}" has ${othersPercentage.toFixed(2)}% votes in "Others" category. Monitor for trends.`;
    } else {
      severity = 'low';
      title = 'Data Quality Notice';
      message = `Poll "${pollTitle}" has ${othersPercentage.toFixed(2)}% votes in "Others" category.`;
    }
    
    await sendAdminNotification({
      type: 'data_quality',
      severity,
      title,
      message,
      pollNumber,
      pollTitle,
      metadata: {
        othersPercentage,
        totalVotes,
        othersCount: othersData.count,
        issueType: 'others_percentage'
      },
      timestamp: new Date()
    });
  }
}

/**
 * Send system alert to admins
 */
export async function sendSystemAlert(
  title: string,
  message: string,
  severity: 'low' | 'medium' | 'high' | 'critical' = 'medium'
): Promise<void> {
  await sendAdminNotification({
    type: 'system_alert',
    severity,
    title,
    message,
    timestamp: new Date()
  });
}

/**
 * Send poll-specific issue notification
 */
export async function sendPollIssueNotification(
  pollNumber: string,
  pollTitle: string,
  issue: string,
  severity: 'low' | 'medium' | 'high' | 'critical' = 'medium'
): Promise<void> {
  await sendAdminNotification({
    type: 'poll_issue',
    severity,
    title: `Poll Issue: ${pollTitle}`,
    message: issue,
    pollNumber,
    pollTitle,
    timestamp: new Date()
  });
} 