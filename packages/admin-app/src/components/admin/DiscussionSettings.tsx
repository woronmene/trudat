import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'react-hot-toast';

export function DiscussionSettings() {
  const [inviteLimit, setInviteLimit] = useState(5);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (inviteLimit < 1 || inviteLimit > 100) {
      toast.error('Invite limit must be between 1 and 100');
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discussionInviteLimit: inviteLimit }),
      });

      if (!response.ok) {
        throw new Error('Failed to update settings');
      }

      toast.success('Settings updated successfully');
    } catch (error) {
      console.error('Error updating settings:', error);
      toast.error('Failed to update settings');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Discussion Settings</h2>
      
      <div className="space-y-2">
        <label className="block text-sm font-medium">
          Discussion Invite Limit
        </label>
        <div className="flex items-center space-x-2">
          <Input
            type="number"
            min={1}
            max={100}
            value={inviteLimit}
            onChange={(e) => setInviteLimit(Number(e.target.value))}
            className="w-24"
          />
          <span className="text-sm text-gray-500">users per discussion</span>
        </div>
        <p className="text-sm text-gray-500">
          Maximum number of users that can be invited to a discussion (1-100)
        </p>
      </div>

      <Button
        onClick={handleSave}
        disabled={isLoading}
      >
        {isLoading ? 'Saving...' : 'Save Settings'}
      </Button>
    </div>
  );
} 
