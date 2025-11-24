'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Crown, Settings, HelpCircle, CreditCard, Palette, Bell } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import Link from 'next/link';
import SubscriptionUpgrade from '@/components/SubscriptionUpgrade';
// We will navigate to /settings/notifications via tab; keep content centralized there
import NotificationPreferencesPanel from '@/components/settings/NotificationPreferencesPanel';
import { useTranslation } from '@/contexts/TranslationContext';

export default function SettingsPage() {
  const { data: session } = useSession();
  const { currentTheme, setTheme, colors } = useTheme();
  const { t } = useTranslation();
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [showThemeDialog, setShowThemeDialog] = useState(false);
  const [pendingTheme, setPendingTheme] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);


  const userLevel = session?.user?.userLevel || 'bronze';
  const subscriptionStatus = {
    bronze: { label: 'Free', color: 'bg-gray-500' },
    silver: { label: 'Silver', color: 'bg-gray-400' },
    gold: { label: 'Gold', color: 'bg-yellow-500' },
    platinum: { label: 'Platinum', color: 'bg-blue-500' }
  };

  const currentStatus = subscriptionStatus[userLevel as keyof typeof subscriptionStatus] || subscriptionStatus.bronze;

  const themes = [
    { id: 'dark', name: 'Dark', description: t('settings.themeDarkDescription') },
    { id: 'light', name: 'Light', description: t('settings.themeLightDescription') },
    { id: 'rainbow', name: 'Rainbow', description: t('settings.themeRainbowDescription') }
  ];

  const handleThemeChange = (themeId: string) => {
    if (themeId === currentTheme) return; // Don't show dialog if same theme
    
    setPendingTheme(themeId);
    setShowThemeDialog(true);
  };

  const confirmThemeChange = async () => {
    if (pendingTheme) {
      await setTheme(pendingTheme as any);
      setShowThemeDialog(false);
      setPendingTheme(null);
    }
  };

  const cancelThemeChange = () => {
    setShowThemeDialog(false);
    setPendingTheme(null);
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl" style={{ backgroundColor: colors.background.primary }}>
      <h1 className="text-3xl font-bold mb-8" style={{ color: colors.text.primary }}>{t('pages.settings.title')}</h1>
      
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList style={{ backgroundColor: colors.background.secondary, borderColor: colors.ui.border }}>
          <TabsTrigger 
            value="general" 
            style={{ color: colors.text.secondary, backgroundColor: 'transparent' }}
            className="rounded-md hover:text-white data-[state=active]:text-white data-[state=active]:bg-primary/20 data-[state=active]:border data-[state=active]:border-primary/40"
          >
            {mounted && <Settings className="w-4 h-4 mr-2" />}
            {t('settings.general')}
          </TabsTrigger>
          <TabsTrigger 
            value="subscription" 
            className="rounded-md hover:text-white data-[state=active]:text-white data-[state=active]:bg-primary/20 data-[state=active]:border data-[state=active]:border-primary/40"
            style={{ color: colors.text.secondary, backgroundColor: 'transparent' }}
          >
            {mounted && <Crown className="w-4 h-4 mr-2" />}
            {t('settings.subscription')}
          </TabsTrigger>
          <TabsTrigger 
            value="notifications" 
            className="rounded-md hover:text-white data-[state=active]:text-white data-[state=active]:bg-primary/20 data-[state=active]:border data-[state=active]:border-primary/40"
            style={{ color: colors.text.secondary, backgroundColor: 'transparent' }}
          >
            {mounted && <Bell className="w-4 h-4 mr-2" />}
            {t('settings.notifications')}
          </TabsTrigger>
          <TabsTrigger 
            value="help" 
            className="rounded-md hover:text-white data-[state=active]:text-white data-[state=active]:bg-primary/20 data-[state=active]:border data-[state=active]:border-primary/40"
            style={{ color: colors.text.secondary, backgroundColor: 'transparent' }}
          >
            {mounted && <HelpCircle className="w-4 h-4 mr-2" />}
            {t('settings.help')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
            <CardHeader>
              <CardTitle style={{ color: colors.text.primary }}>{t('settings.appearance')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <Label style={{ color: colors.text.primary }}>{t('settings.theme')}</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {themes.map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => handleThemeChange(theme.id)}
                      className={`p-6 rounded-xl border-2 transition-all duration-200 ${
                        currentTheme === theme.id
                          ? 'ring-2 ring-offset-2'
                          : 'hover:scale-105'
                      }`}
                      style={{
                        borderColor: currentTheme === theme.id ? colors.brand.primary : colors.ui.border,
                        backgroundColor: currentTheme === theme.id ? `${colors.brand.primary}15` : colors.background.card,
                        ringColor: currentTheme === theme.id ? colors.brand.primary : 'transparent',
                        ringOffsetColor: colors.background.primary
                      }}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div 
                            className="w-6 h-6 rounded-full border-2"
                            style={{ 
                              backgroundColor: theme.id === 'dark' ? '#1A1C23' : 
                                            theme.id === 'light' ? '#FFFFFF' : 
                                            theme.id === 'rainbow' ? '#8B5CF6' : colors.brand.primary,
                              borderColor: colors.ui.border
                            }}
                          />
                          <span className="font-semibold text-lg" style={{ color: colors.text.primary }}>{theme.name}</span>
                        </div>
                        {currentTheme === theme.id && (
                          <div 
                            className="w-6 h-6 rounded-full flex items-center justify-center"
                            style={{ backgroundColor: colors.brand.primary }}
                          >
                            <svg className="w-4 h-4" style={{ color: colors.text.inverse }} fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <p className="text-sm leading-relaxed" style={{ color: colors.text.secondary }}>{theme.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
            <CardHeader>
              <CardTitle style={{ color: colors.text.primary }}>{t('settings.preferences') || 'Preferences'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-3 justify-between items-center">
                <p className="text-sm" style={{ color: colors.text.secondary }}>{t('settings.manageYourPreferences') || 'Manage your preferences'}</p>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="border-primary text-primary"
                    style={{ borderColor: colors.brand.primary, color: colors.brand.primary, backgroundColor: 'transparent' }}
                    asChild
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.brand.primary; e.currentTarget.style.color = colors.text.inverse; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = colors.brand.primary; }}
                  >
                    <Link href="/settings/cookies">{t('settings.manageCookies') || 'Manage Cookies'}</Link>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="border-primary text-primary"
                    style={{ borderColor: colors.brand.primary, color: colors.brand.primary, backgroundColor: 'transparent' }}
                    asChild
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.brand.primary; e.currentTarget.style.color = colors.text.inverse; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = colors.brand.primary; }}
                  >
                    <Link href="/settings/language">{t('settings.selectLanguage') || 'Select Language'}</Link>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Language card removed per request */}
        </TabsContent>

        {/* Notifications Tab routes to dedicated preferences page for full controls */}
        <TabsContent value="notifications" className="space-y-6">
          <NotificationPreferencesPanel embedded />
        </TabsContent>

        <TabsContent value="subscription" className="space-y-6">
          <Card style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
            <CardHeader>
              <CardTitle style={{ color: colors.text.primary }}>{t('settings.currentPlan')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <Badge className={`${currentStatus.color} text-white`}>
                    {currentStatus.label}
                  </Badge>
                  <p className="mt-2" style={{ color: colors.text.secondary }}>
                    {userLevel === 'bronze' ? t('settings.freeTierDescription') : t('settings.premiumFeaturesDescription')}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    className="border-primary text-primary"
                    style={{ borderColor: colors.brand.primary, color: colors.brand.primary, backgroundColor: 'transparent' }}
                    asChild
                    onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.brand.primary; e.currentTarget.style.color = colors.text.inverse; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = colors.brand.primary; }}
                  >
                    <Link href="/subscription/compare">
                      {t('settings.comparePlans')}
                    </Link>
                  </Button>
                  <SubscriptionUpgrade 
                    currentTier={userLevel}
                    onUpgradeSuccess={() => {
                      // Refresh the page to show updated subscription
                      window.location.reload();
                    }}
                    trigger={
                      <Button 
                        variant="outline"
                        className="border-primary text-primary"
                        style={{ borderColor: colors.brand.primary, color: colors.brand.primary, backgroundColor: 'transparent' }}
                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.brand.primary; e.currentTarget.style.color = colors.text.inverse; }}
                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = colors.brand.primary; }}
                      >
                        {t('settings.upgradePlan')}
                      </Button>
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="help" className="space-y-6">
          <Card style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
            <CardHeader>
              <CardTitle style={{ color: colors.text.primary }}>{t('settings.helpSupport')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium" style={{ color: colors.text.primary }}>{t('settings.needHelp')}</h3>
                  <p style={{ color: colors.text.secondary }}>{t('settings.contactSupport')}</p>
                </div>
                <Button 
                  variant="outline" 
                  className="border-primary text-primary"
                  style={{ borderColor: colors.brand.primary, color: colors.brand.primary, backgroundColor: 'transparent' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = colors.brand.primary; e.currentTarget.style.color = colors.text.inverse; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = colors.brand.primary; }}
                >
                  {t('settings.contactSupport')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Theme Change Confirmation Dialog */}
      <Dialog open={showThemeDialog} onOpenChange={setShowThemeDialog}>
        <DialogContent style={{ backgroundColor: colors.background.card, borderColor: colors.ui.border }}>
          <DialogHeader>
            <DialogTitle style={{ color: colors.text.primary }}>{t('settings.changeTheme')}</DialogTitle>
            <DialogDescription style={{ color: colors.text.secondary }}>
              {t('settings.changeThemeConfirm', { themeName: themes.find(t => t.id === pendingTheme)?.name })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={cancelThemeChange}
              style={{ 
                borderColor: colors.ui.border, 
                color: colors.text.primary,
                backgroundColor: 'transparent'
              }}
            >
              {t('common.cancel')}
            </Button>
            <Button 
              onClick={confirmThemeChange}
              style={{ 
                backgroundColor: colors.brand.primary,
                color: colors.text.inverse
              }}
            >
              {t('settings.changeThemeButton')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
} 