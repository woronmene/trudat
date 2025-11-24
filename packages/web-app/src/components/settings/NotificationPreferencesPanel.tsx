'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTheme } from '@/contexts/ThemeContext';
import { toast } from 'react-hot-toast';
import { useTranslation } from '@/contexts/TranslationContext';
import { Bell, Mail, MessageSquare, Share2, TrendingUp, ThumbsUp } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

interface NotificationPreferences {
  pollReactions: boolean;
  pollComments: boolean;
  pollShares: boolean;
  pollUpdates: boolean;
  pollTrends: boolean;
  adApprovals: boolean;
  adRejections: boolean;
  subscriptionUpdates: boolean;
  marketplaceNotifications: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
}

export default function NotificationPreferencesPanel({ embedded = false }: { embedded?: boolean }) {
  const { data: session } = useSession();
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPreferences();
  }, []);

  const fetchPreferences = async () => {
    try {
      const response = await fetch('/api/notifications/preferences');
      if (!response.ok) throw new Error(t('notifications.error.loadFailed') || 'Failed to fetch preferences');
      const data = await response.json();
      setPreferences(data);
    } catch (error) {
      toast.error(t('notifications.error.loadFailed') || 'Failed to load notification preferences');
    } finally {
      setIsLoading(false);
    }
  };

  const updatePreference = async (key: keyof NotificationPreferences, value: boolean) => {
    try {
      const response = await fetch('/api/notifications/preferences', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value }),
      });

      if (!response.ok) {
        let errorMsg = t('settings.preferenceUpdated') || 'Failed to update preference';
        try {
          const err = await response.json();
          if (err?.error) errorMsg = err.error;
        } catch {}
        throw new Error(errorMsg);
      }

      setPreferences(prev => (prev ? { ...prev, [key]: value } : null));
      toast.success(t('settings.preferenceUpdated'));
    } catch (error) {
      const msg = error instanceof Error ? error.message : (t('settings.preferenceUpdated') || 'Failed to update preference');
      toast.error(msg);
    }
  };

  if (isLoading) {
    return (
      <div className={embedded ? '' : 'min-h-screen bg-gray-900 p-8'}>
        <div className="max-w-4xl mx-auto">
          <div className="text-white">Loading preferences...</div>
        </div>
      </div>
    );
  }

  if (!preferences) {
    return (
      <div className={embedded ? '' : 'min-h-screen bg-gray-900 p-8'}>
        <div className="max-w-4xl mx-auto">
          <div className="text-white">Failed to load preferences</div>
        </div>
      </div>
    );
  }

  return (
    <div className={embedded ? '' : 'space-y-8'}>
      {/* Poll Notifications */}
      <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.card, border: `1px solid ${colors.ui.border}` }}>
        <h2 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('settings.pollNotificationsTitle')}</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <ThumbsUp className="w-5 h-5" style={{ color: colors.brand.primary }} />
              <span style={{ color: colors.text.primary }}>{t('settings.pollReactions')}</span>
            </div>
            <Switch checked={preferences.pollReactions} onCheckedChange={(v) => updatePreference('pollReactions', !!v)} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <MessageSquare className="w-5 h-5" style={{ color: colors.success }} />
              <span style={{ color: colors.text.primary }}>{t('settings.pollComments')}</span>
            </div>
            <Switch checked={preferences.pollComments} onCheckedChange={(v) => updatePreference('pollComments', !!v)} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Share2 className="w-5 h-5" style={{ color: colors.text.secondary }} />
              <span style={{ color: colors.text.primary }}>{t('settings.pollShares')}</span>
            </div>
            <Switch checked={preferences.pollShares} onCheckedChange={(v) => updatePreference('pollShares', !!v)} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bell className="w-5 h-5" style={{ color: colors.warning }} />
              <span style={{ color: colors.text.primary }}>{t('settings.pollUpdates')}</span>
            </div>
            <Switch checked={preferences.pollUpdates} onCheckedChange={(v) => updatePreference('pollUpdates', !!v)} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <TrendingUp className="w-5 h-5" style={{ color: colors.status.error }} />
              <span style={{ color: colors.text.primary }}>{t('settings.pollTrends')}</span>
            </div>
            <Switch checked={preferences.pollTrends} onCheckedChange={(v) => updatePreference('pollTrends', !!v)} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bell className="w-5 h-5" style={{ color: colors.brand.primary }} />
              <span style={{ color: colors.text.primary }}>{t('settings.marketplaceNotifications')}</span>
            </div>
            <Switch checked={preferences.marketplaceNotifications} onCheckedChange={(v) => updatePreference('marketplaceNotifications', !!v)} />
          </div>
        </div>
      </div>

      {/* Delivery Methods */}
      <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.card, border: `1px solid ${colors.ui.border}` }}>
        <h2 className="text-xl font-semibold mb-4" style={{ color: colors.text.primary }}>{t('settings.deliveryMethodsTitle')}</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Mail className="w-5 h-5" style={{ color: colors.info }} />
              <span style={{ color: colors.text.primary }}>{t('settings.emailNotificationsTitle') || t('settings.emailUpdates')}</span>
            </div>
            <Switch checked={preferences.emailNotifications} onCheckedChange={(v) => updatePreference('emailNotifications', !!v)} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bell className="w-5 h-5" style={{ color: colors.success }} />
              <span style={{ color: colors.text.primary }}>{t('settings.pushNotifications')}</span>
            </div>
            <Switch checked={preferences.pushNotifications} onCheckedChange={(v) => updatePreference('pushNotifications', !!v)} />
          </div>
        </div>
      </div>
    </div>
  );
}


