import prisma from './prisma';
import { createAuditLog } from './admin-utils';
import { WebClient } from '@slack/web-api';
import nodemailer from 'nodemailer';

const slack = new WebClient(process.env.SLACK_BOT_TOKEN);
const emailTransporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

export interface NotificationChannel {
  type: 'email' | 'slack' | 'in_app';
  config: {
    email?: string;
    slackChannel?: string;
    userId?: string;
  };
}

export interface NotificationTemplate {
  id: string;
  subject: string;
  body: string;
  channels: NotificationChannel[];
  variables: string[];
}

export const sendNotification = async (
  templateId: string,
  variables: Record<string, string>,
  adminId: string,
  requestInfo: { ipAddress: string; userAgent: string }
) => {
  const template = await prisma.notificationTemplate.findUnique({
    where: { id: templateId }
  });

  if (!template) {
    throw new Error('Notification template not found');
  }

  // Replace variables in template
  let subject = template.subject;
  let body = template.body;
  
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, 'g');
    subject = subject.replace(regex, value);
    body = body.replace(regex, value);
  });

  // Send to each configured channel
  for (const channel of template.channels) {
    try {
      switch (channel.type) {
        case 'email':
          if (channel.config.email) {
            await emailTransporter.sendMail({
              to: channel.config.email,
              subject,
              html: body
            });
          }
          break;

        case 'slack':
          if (channel.config.slackChannel) {
            await slack.chat.postMessage({
              channel: channel.config.slackChannel,
              text: `*${subject}*\n${body}`
            });
          }
          break;

        case 'in_app':
          if (channel.config.userId) {
            await prisma.notification.create({
              data: {
                type: templateId,
                title: subject,
                message: body,
                userId: channel.config.userId
              }
            });
          }
          break;
      }
    } catch (error) {
      console.error(`Failed to send notification via ${channel.type}:`, error);
    }
  }

  await createAuditLog({
    adminId,
    action: 'NOTIFICATION_SENT',
    resource: 'notifications',
    details: { templateId, channels: template.channels.map(c => c.type) },
    ipAddress: requestInfo.ipAddress,
    userAgent: requestInfo.userAgent
  });
};

export const createNotificationTemplate = async (
  template: NotificationTemplate,
  adminId: string,
  requestInfo: { ipAddress: string; userAgent: string }
) => {
  const created = await prisma.notificationTemplate.create({
    data: {
      id: template.id,
      subject: template.subject,
      body: template.body,
      channels: template.channels,
      variables: template.variables
    }
  });

  await createAuditLog({
    adminId,
    action: 'TEMPLATE_CREATED',
    resource: 'notification_templates',
    details: { templateId: created.id },
    ipAddress: requestInfo.ipAddress,
    userAgent: requestInfo.userAgent
  });

  return created;
};

export const getNotificationPreferences = async (userId: string) => {
  return await prisma.notificationPreferences.findUnique({
    where: { userId }
  });
};

export const updateNotificationPreferences = async (
  userId: string,
  preferences: {
    emailNotifications?: boolean;
    pushNotifications?: boolean;
    inAppNotifications?: boolean;
    marketplaceNotifications?: boolean;
    pollReactions?: boolean;
    pollComments?: boolean;
    pollShares?: boolean;
    pollUpdates?: boolean;
    pollTrends?: boolean;
    adApprovals?: boolean;
    adRejections?: boolean;
    subscriptionUpdates?: boolean;
  }
) => {
  return await prisma.notificationPreferences.upsert({
    where: { userId },
    update: preferences,
    create: {
      userId,
      ...preferences,
      createdAt: new Date(),
      updatedAt: new Date()
    }
  });
};

export const markNotificationAsRead = async (notificationId: string) => {
  return await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true }
  });
};

export const getUnreadNotifications = async (userId: string) => {
  return await prisma.notification.findMany({
    where: {
      userId,
      isRead: false
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
}; 