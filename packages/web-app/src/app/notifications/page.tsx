'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Bell, Trash2, Check, AlertTriangle, Info, Mail, Save, Filter } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { translateNotification } from '@/lib/notificationTranslations';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Notification {
  id: string;
  type: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  saved: boolean;
  actionUrl?: string;
}

export default function NotificationsPage() {
  const { data: session } = useSession();
  const { colors } = useTheme();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedNotifications, setSelectedNotifications] = useState<string[]>([]);
  const [filter, setFilter] = useState<'all' | 'unread' | 'saved'>('all');
  const { language, t } = useTranslation();

  useEffect(() => {
    if (session?.user) {
      fetchNotifications();
    }
  }, [session]);

  const fetchNotifications = async () => {
    try {
      const response = await fetch('/api/notifications');
      const data = await response.json();
      
      if (data.success) {
        setNotifications(data.notifications);
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      toast.error(t('notifications.error.loadFailed'));
    } finally {
      setIsLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: true }),
      });
      
      setNotifications(notifications.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
      ));
      toast.success(t('notifications.markAsRead'));
    } catch (error) {
      toast.error(t('notifications.error.markAsReadFailed'));
    }
  };

  const handleNotificationClick = async (notification: Notification) => {
    // Mark as read if not already read
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }

    // Navigate to the action URL if it exists
    if (notification.actionUrl) {
      router.push(notification.actionUrl);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch('/api/notifications/read-all', { method: 'POST' });
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
      toast.success(t('notifications.markAllAsRead'));
    } catch (error) {
      toast.error(t('notifications.error.markAllAsReadFailed'));
    }
  };

  const deleteNotifications = async () => {
    if (selectedNotifications.length === 0) return;
    
    try {
      const response = await fetch('/api/notifications/delete-multiple', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedNotifications }),
      });
      
      const data = await response.json();
      
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete notifications');
      }
      
      // Only update UI if deletion was successful
      setNotifications(notifications.filter(n => !selectedNotifications.includes(n.id)));
      setSelectedNotifications([]);
      toast.success(t('notifications.success.deleted'));
    } catch (error) {
      console.error('Error deleting notifications:', error);
      toast.error(t('notifications.error.deleteFailed'));
    }
  };

  const toggleSaved = async (notificationId: string) => {
    try {
      const notification = notifications.find(n => n.id === notificationId);
      if (!notification) return;
      
      await fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ saved: !notification.saved }),
      });
      
      setNotifications(notifications.map(n => 
        n.id === notificationId ? { ...n, saved: !n.saved } : n
      ));
      
      toast.success(notification.saved ? t('notifications.unsave') : t('notifications.save'));
    } catch (error) {
      toast.error(t('notifications.error.updateFailed'));
    }
  };

  const getTranslatedMessage = (notification: Notification) => {
    // If the notification has a custom message, use it
    if (notification.message && notification.message !== '') {
      return notification.message;
    }
    
    // Otherwise, translate based on type
    const translation = translateNotification(notification.type, language);
    return translation.message;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'POLL_UPDATE':
        return <Bell className="w-5 h-5 text-blue-500" />;
      case 'AD_APPROVAL':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'SUBSCRIPTION':
        return <Mail className="w-5 h-5 text-green-500" />;
      default:
        return <Info className="w-5 h-5 text-gray-500" />;
    }
  };

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'unread') return !notification.isRead;
    if (filter === 'saved') return notification.saved;
    return true;
  });

  if (isLoading) {
    return (
      <div className="page-container p-8">
        <div className="max-w-4xl mx-auto">
          <div style={{ color: colors.text.primary }}>{t('notifications.loading')}</div>
        </div>
      </div>
    );
  }

  if (!session?.user) {
    return (
      <div className="page-container p-8">
        <div className="max-w-4xl mx-auto">
          <div style={{ color: colors.text.primary }}>{t('notifications.pleaseLogin')}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container p-8">
      <div className="max-w-4xl mx-auto">
        {/* Back to Dashboard Link */}
        <div className="mb-4">
          <Link 
            href="/dashboard"
            className="inline-flex items-center text-sm transition-colors"
            style={{ color: colors.text.secondary }}
            onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
            onMouseLeave={(e) => e.currentTarget.style.color = colors.text.secondary}
          >
            ← {t('navigation.backToDashboard')}
          </Link>
        </div>
        
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold" style={{ color: colors.text.primary }}>{t('notifications.title')}</h1>
          <div className="flex items-center space-x-4">
            <Link
              href="/settings/notifications"
              className="px-3 py-2 rounded border text-sm transition-colors"
              style={{ borderColor: colors.ui.border, color: colors.text.secondary }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = colors.background.secondary;
                e.currentTarget.style.color = colors.text.primary;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = colors.text.secondary;
              }}
            >
              {t('notifications.openPreferences') || 'Notification Preferences'}
            </Link>
            {selectedNotifications.length > 0 && (
              <button
                onClick={deleteNotifications}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors"
                style={{ backgroundColor: colors.status.error, color: colors.text.inverse }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.status.error + 'DD'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.status.error}
              >
                <Trash2 className="w-4 h-4" />
                <span>{t('notifications.deleteSelected')}</span>
              </button>
            )}
            <button
              onClick={markAllAsRead}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: colors.brand.primary, color: colors.text.inverse }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary + 'DD'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = colors.brand.primary}
            >
              <Check className="w-4 h-4" />
              <span>{t('notifications.markAllAsRead')}</span>
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-4 mb-6">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4" style={{ color: colors.text.tertiary }} />
            <span style={{ color: colors.text.tertiary }}>{t('notifications.filter')}</span>
          </div>
          <button
            onClick={() => setFilter('all')}
            className="px-3 py-1 rounded transition-colors"
            style={{ 
              backgroundColor: filter === 'all' ? colors.brand.primary : colors.background.secondary,
              color: filter === 'all' ? colors.text.inverse : colors.text.secondary
            }}
            onMouseEnter={(e) => {
              if (filter !== 'all') {
                e.currentTarget.style.backgroundColor = colors.background.tertiary;
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== 'all') {
                e.currentTarget.style.backgroundColor = colors.background.secondary;
              }
            }}
          >
            {t('notifications.filterAll')}
          </button>
          <button
            onClick={() => setFilter('unread')}
            className="px-3 py-1 rounded transition-colors"
            style={{ 
              backgroundColor: filter === 'unread' ? colors.brand.primary : colors.background.secondary,
              color: filter === 'unread' ? colors.text.inverse : colors.text.secondary
            }}
            onMouseEnter={(e) => {
              if (filter !== 'unread') {
                e.currentTarget.style.backgroundColor = colors.background.tertiary;
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== 'unread') {
                e.currentTarget.style.backgroundColor = colors.background.secondary;
              }
            }}
          >
            {t('notifications.filterUnread')}
          </button>
          <button
            onClick={() => setFilter('saved')}
            className="px-3 py-1 rounded transition-colors"
            style={{ 
              backgroundColor: filter === 'saved' ? colors.brand.primary : colors.background.secondary,
              color: filter === 'saved' ? colors.text.inverse : colors.text.secondary
            }}
            onMouseEnter={(e) => {
              if (filter !== 'saved') {
                e.currentTarget.style.backgroundColor = colors.background.tertiary;
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== 'saved') {
                e.currentTarget.style.backgroundColor = colors.background.secondary;
              }
            }}
          >
            {t('notifications.filterSaved')}
          </button>
        </div>

        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-8" style={{ color: colors.text.tertiary }}>
              {t('notifications.noNotifications')}
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                  notification.saved ? 'border-l-4' : ''
                }`}
                style={{ 
                  backgroundColor: notification.isRead ? colors.background.card : colors.background.secondary,
                  borderColor: notification.saved ? colors.status.warning : colors.ui.border
                }}
                onClick={() => handleNotificationClick(notification)}
              >
                <div className="flex items-start space-x-4">
                  <input
                    type="checkbox"
                    checked={selectedNotifications.includes(notification.id)}
                    onClick={(e) => {
                      e.stopPropagation();
                    }}
                    onChange={(e) => {
                      e.stopPropagation();
                      if (e.target.checked) {
                        setSelectedNotifications([...selectedNotifications, notification.id]);
                      } else {
                        setSelectedNotifications(selectedNotifications.filter(id => id !== notification.id));
                      }
                    }}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      {getNotificationIcon(notification.type)}
                      <p style={{ color: colors.text.primary }}>{getTranslatedMessage(notification)}</p>
                    </div>
                    <p className="text-sm mt-1" style={{ color: colors.text.tertiary }}>
                      {new Date(notification.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {!notification.isRead && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notification.id);
                        }}
                        className="p-2 transition-colors"
                        style={{ color: colors.text.tertiary }}
                        onMouseEnter={(e) => e.currentTarget.style.color = colors.text.primary}
                        onMouseLeave={(e) => e.currentTarget.style.color = colors.text.tertiary}
                        title={t('notifications.markAsRead')}
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaved(notification.id);
                      }}
                      className="p-2 transition-colors"
                      style={{ 
                        color: notification.saved ? colors.status.warning : colors.text.tertiary
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.color = colors.status.warning}
                      onMouseLeave={(e) => e.currentTarget.style.color = notification.saved ? colors.status.warning : colors.text.tertiary}
                      title={notification.saved ? t('notifications.unsave') : t('notifications.save')}
                    >
                      <Save className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
} 