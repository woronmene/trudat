import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Switch, FormControlLabel, Divider, Alert, CircularProgress } from '@mui/material';
import { useSession } from 'next-auth/react';

export default function UserSettings() {
  const { data: session } = useSession();
  const [aiSuggestionsEnabled, setAiSuggestionsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user?.email) {
      fetchUserPreferences();
    }
  }, [session]);

  const fetchUserPreferences = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/user/preferences');
      const data = await response.json();
      
      if (data.success) {
        setAiSuggestionsEnabled(data.preferences.aiSuggestionsEnabled);
      } else {
        setError('Failed to load preferences');
      }
    } catch (err) {
      setError('An error occurred while fetching preferences');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAiSuggestions = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      const response = await fetch('/api/user/preferences', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          aiSuggestionsEnabled: !aiSuggestionsEnabled,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setAiSuggestionsEnabled(!aiSuggestionsEnabled);
        setSuccess('Preferences updated successfully');
      } else {
        setError(data.message || 'Failed to update preferences');
      }
    } catch (err) {
      setError('An error occurred while updating preferences');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          User Settings
        </Typography>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}
        
        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            AI Features
          </Typography>
          
          <FormControlLabel
            control={
              <Switch
                checked={aiSuggestionsEnabled}
                onChange={handleToggleAiSuggestions}
                disabled={saving}
              />
            }
            label="Enable AI Poll Question Suggestions"
          />
          
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            When enabled, you'll receive AI-powered suggestions to improve your poll questions.
          </Typography>
        </Box>
        
        <Divider sx={{ my: 2 }} />
        
        <Box>
          <Typography variant="subtitle1" gutterBottom>
            Account Settings
          </Typography>
          <Typography variant="body2" color="text.secondary">
            More account settings will be available soon.
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
} 