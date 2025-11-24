'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

interface MarketplaceSettings {
  includeEndedPolls: boolean;
  includeArchivedPolls: boolean;
}

export default function MarketplaceSettingsPage() {
  const [settings, setSettings] = useState<MarketplaceSettings>({
    includeEndedPolls: false,
    includeArchivedPolls: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Fetch current settings
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await fetch('/api/admin/marketplace-settings');
        if (response.ok) {
          const data = await response.json();
          setSettings(data);
        } else {
          setMessage({ type: 'error', text: 'Failed to load marketplace settings' });
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
        setMessage({ type: 'error', text: 'Failed to load marketplace settings' });
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  // Save settings
  const handleSave = async () => {
    setSaving(true);
    setMessage(null);

    try {
      const response = await fetch('/api/admin/marketplace-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: 'Marketplace settings updated successfully!' });
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to update settings' });
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage({ type: 'error', text: 'Failed to update settings' });
    } finally {
      setSaving(false);
    }
  };

  const handleSettingChange = (key: keyof MarketplaceSettings, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 bg-slate-900">
        <div className="flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <span className="ml-2 text-white">Loading marketplace settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Marketplace Settings</h1>
          <p className="text-muted-foreground mt-2">
            Configure which types of polls are included in marketplace listings
          </p>
        </div>

        {message && (
          <Alert className={`mb-6 ${message.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            {message.type === 'success' ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription>
              {message.text}
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Poll Status Filters</CardTitle>
            <CardDescription>
              Control which poll statuses are included in marketplace listings. By default, only live polls are shown.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="include-ended-polls" className="text-base">
                  Include Ended Polls
                </Label>
                <p className="text-sm text-muted-foreground">
                  Allow polls that have ended to appear in marketplace listings
                </p>
              </div>
              <Switch
                id="include-ended-polls"
                checked={settings.includeEndedPolls}
                onCheckedChange={(checked) => handleSettingChange('includeEndedPolls', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="include-archived-polls" className="text-base">
                  Include Archived Polls
                </Label>
                <p className="text-sm text-muted-foreground">
                  Allow archived polls to appear in marketplace listings
                </p>
              </div>
              <Switch
                id="include-archived-polls"
                checked={settings.includeArchivedPolls}
                onCheckedChange={(checked) => handleSettingChange('includeArchivedPolls', checked)}
              />
            </div>

            <div className="pt-4 border-t">
              <Button 
                onClick={handleSave} 
                disabled={saving}
                className="w-full sm:w-auto"
              >
                {saving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Settings'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Current Configuration</CardTitle>
            <CardDescription>
              Summary of current marketplace poll filtering settings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Live Polls:</span>
                <span className="text-sm text-green-600">Always Included</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Ended Polls:</span>
                <span className={`text-sm ${settings.includeEndedPolls ? 'text-green-600' : 'text-gray-500'}`}>
                  {settings.includeEndedPolls ? 'Included' : 'Excluded'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Archived Polls:</span>
                <span className={`text-sm ${settings.includeArchivedPolls ? 'text-green-600' : 'text-gray-500'}`}>
                  {settings.includeArchivedPolls ? 'Included' : 'Excluded'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
