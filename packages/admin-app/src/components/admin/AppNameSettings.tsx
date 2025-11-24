'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useAppName, DEFAULT_APP_NAME } from '@/config/app-name';

export default function AppNameSettings() {
  const currentAppName = useAppName();
  const [appName, setAppName] = useState(currentAppName);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (!appName.trim()) {
        toast({
          title: "Error",
          description: "App name cannot be empty",
          variant: "destructive",
        });
        return;
      }

      localStorage.setItem('appName', appName);
      setIsEditing(false);
      toast({
        title: "Success",
        description: "App name updated successfully. The changes will be reflected across the application.",
      });
    } catch (error) {
      console.error('Error saving app name:', error);
      toast({
        title: "Error",
        description: "An error occurred while saving the app name. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <h2 className="text-2xl font-bold mb-4">App Name Settings</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Current App Name</label>
          <Input
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            disabled={!isEditing}
            className="max-w-xs"
          />
        </div>
        <div className="flex space-x-2">
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)}>Edit</Button>
          ) : (
            <>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setAppName(currentAppName);
                  setIsEditing(false);
                }}
              >
                Cancel
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
} 
