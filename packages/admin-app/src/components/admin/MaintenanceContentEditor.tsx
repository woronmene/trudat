'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
// import { useToast } from '@/hooks/use-toast';

interface MaintenanceContent {
  title: string;
  message: string;
  estimatedTime?: string;
}

export default function MaintenanceContentEditor() {
  const [content, setContent] = useState<MaintenanceContent>({
    title: 'We\'ll be back soon!',
    message: 'We are currently performing scheduled maintenance. We\'ll be back online shortly.',
    estimatedTime: '30 minutes'
  });
  const [loading, setLoading] = useState(false);
  // const { toast } = useToast();

  useEffect(() => {
    fetchMaintenanceContent();
  }, []);

  const fetchMaintenanceContent = async () => {
    try {
      const response = await fetch('/api/admin/maintenance/content');
      if (response.ok) {
        const data = await response.json();
        setContent(data);
      }
    } catch (error) {
      console.error('Error fetching maintenance content:', error);
    }
  };

  const saveMaintenanceContent = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/maintenance/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(content),
      });

      if (response.ok) {
        console.log('Maintenance page content has been updated successfully');
        alert('Content Updated Successfully');
      } else {
        throw new Error('Failed to update maintenance content');
      }
    } catch (error) {
      console.error('Error saving maintenance content:', error);
      alert('Failed to update maintenance content');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof MaintenanceContent, value: string) => {
    setContent(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Maintenance Page Content</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title
          </label>
          <Input
            value={content.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            placeholder="Enter maintenance page title"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Message
          </label>
          <Textarea
            value={content.message}
            onChange={(e) => handleInputChange('message', e.target.value)}
            placeholder="Enter maintenance message"
            rows={4}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estimated Time (Optional)
          </label>
          <Input
            value={content.estimatedTime || ''}
            onChange={(e) => handleInputChange('estimatedTime', e.target.value)}
            placeholder="e.g., 30 minutes, 2 hours"
          />
        </div>

        <Button 
          onClick={saveMaintenanceContent} 
          disabled={loading}
          className="w-full"
        >
          {loading ? 'Saving...' : 'Save Content'}
        </Button>

        {/* UI-only scheduling scaffold */}
        <div className="mt-6 space-y-3 border border-gray-300 rounded-md p-4">
          <div className="text-base font-semibold">Scheduling (UI only)</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-gray-700 mb-1">Mode</label>
              <select id="maint-mode" className="w-full border rounded-md p-2 bg-white text-gray-900" defaultValue="soft">
                <option value="soft">Soft (banner only)</option>
                <option value="hard">Hard (lock non-admin)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Timezone</label>
              <select id="maint-tz" className="w-full border rounded-md p-2 bg-white text-gray-900" defaultValue="UTC">
                <option value="UTC">UTC</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">Start</label>
              <input id="maint-start" type="datetime-local" className="w-full border rounded-md p-2 bg-white text-gray-900" />
            </div>
            <div>
              <label className="block text-sm text-gray-700 mb-1">End</label>
              <input id="maint-end" type="datetime-local" className="w-full border rounded-md p-2 bg-white text-gray-900" />
            </div>
          </div>
          <div>
            <label className="block text-sm text-gray-700 mb-1">Allowlist IPs (comma-separated)</label>
            <input id="maint-ips" className="w-full border rounded-md p-2 bg-white text-gray-900" placeholder="1.2.3.4, 5.6.7.8" />
          </div>
          <div className="flex gap-2">
            <Button
              variant="default"
              onClick={async () => {
                const mode = (document.getElementById('maint-mode') as HTMLSelectElement)?.value || 'soft';
                const timezone = (document.getElementById('maint-tz') as HTMLSelectElement)?.value || 'UTC';
                const startAt = (document.getElementById('maint-start') as HTMLInputElement)?.value || null;
                const endAt = (document.getElementById('maint-end') as HTMLInputElement)?.value || null;
                const ips = (document.getElementById('maint-ips') as HTMLInputElement)?.value || '';
                await fetch('/api/admin/maintenance/schedule', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ mode, timezone, startAt, endAt, allowlistIps: ips })
                });
                alert('Schedule saved');
              }}
            >
              Save Schedule
            </Button>
            <Button variant="secondary">Preview as User</Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
