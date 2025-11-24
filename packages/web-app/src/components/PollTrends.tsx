'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, CircularProgress, Button } from '@mui/material';
import { useUserLevel } from '../contexts/UserLevelContext';

interface PollTrendsProps {
  pollNumber: string;
}

interface TrendData {
  trends: {
    rateOfChange: number;
    engagementScore: number;
  };
  anomalies: Array<{
    description: string;
    severity: string;
  }>;
  isSignificant: boolean;
}

export default function PollTrends({ pollNumber }: PollTrendsProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [trends, setTrends] = useState<TrendData | null>(null);
  const { userLevel } = useUserLevel();

  useEffect(() => {
    const fetchTrends = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/ai/trends?pollNumber=${pollNumber}`);
        const data = await response.json();
        
        if (response.status === 403) {
          setError('Advanced trend detection is only available for Gold tier users. Please upgrade your subscription to access this feature.');
          return;
        }
        
        if (response.ok) {
          setTrends(data);
        } else {
          setError(data.message || 'Failed to load trends');
        }
      } catch (err) {
        setError('An error occurred while fetching trends');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTrends();
  }, [pollNumber]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={3}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent>
          <Typography color="error">{error}</Typography>
          {error.includes('Gold tier users') && (
            <Button
              variant="contained"
              color="primary"
              onClick={() => window.location.href = '/subscriptions'}
              sx={{ mt: 2 }}
            >
              Upgrade to Gold
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (!trends) {
    return null;
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Trend Analysis
        </Typography>
        
        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            Rate of Change
          </Typography>
          <Typography variant="body2">
            {(trends.trends.rateOfChange * 100).toFixed(1)}%
          </Typography>
        </Box>

        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            Engagement Score
          </Typography>
          <Typography variant="body2">
            {(trends.trends.engagementScore * 100).toFixed(1)}%
          </Typography>
        </Box>

        {trends.anomalies.length > 0 && (
          <Box mb={2}>
            <Typography variant="subtitle1" gutterBottom>
              Detected Anomalies
            </Typography>
            {trends.anomalies.map((anomaly, index) => (
              <Typography key={index} variant="body2" color="error">
                • {anomaly.description}
              </Typography>
            ))}
          </Box>
        )}

        {trends.isSignificant && (
          <Box mt={2}>
            <Typography variant="body2" color="primary">
              Significant trend detected in poll activity
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
} 