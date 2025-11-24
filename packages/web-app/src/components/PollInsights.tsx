import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, CircularProgress, Divider, List, ListItem, ListItemText, Chip, Button } from '@mui/material';
import { TrendingUp, TrendingDown, Lightbulb, Warning } from '@mui/icons-material';
import { useUserLevel } from '../contexts/UserLevelContext';

interface PollInsightsProps {
  pollNumber: string;
}

interface InsightData {
  trends: {
    rateOfChange: number;
    engagementScore: number;
    anomalies?: any[];
  };
  analysis: {
    demographics: any;
    engagement: any;
    trends: any;
    totalVotes: number;
  };
  suggestions: {
    suggestions: string;
    originalQuestion: string;
  };
}

export default function PollInsights({ pollNumber }: PollInsightsProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [insights, setInsights] = useState<InsightData | null>(null);
  const { userLevel } = useUserLevel();

  useEffect(() => {
    const fetchInsights = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/ai/insights?pollNumber=${pollNumber}`);
        const data = await response.json();
        
        if (response.status === 403) {
          setError('Advanced AI insights are only available for Gold tier users. Please upgrade your subscription to access this feature.');
          return;
        }
        
        if (data.success) {
          setInsights(data.insights);
        } else {
          setError(data.message || 'Failed to load insights');
        }
      } catch (err) {
        setError('An error occurred while fetching insights');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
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

  if (!insights) {
    return null;
  }

  const { trends, analysis, suggestions } = insights;

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          AI Insights
        </Typography>
        
        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            <TrendingUp fontSize="small" /> Engagement Trends
          </Typography>
          <Box display="flex" alignItems="center" mb={1}>
            <Typography variant="body2" mr={1}>
              Rate of Change:
            </Typography>
            <Chip 
              label={`${(trends.rateOfChange * 100).toFixed(1)}%`} 
              color={trends.rateOfChange > 0.5 ? "success" : "default"}
              size="small"
            />
          </Box>
          <Box display="flex" alignItems="center">
            <Typography variant="body2" mr={1}>
              Engagement Score:
            </Typography>
            <Chip 
              label={`${(trends.engagementScore * 100).toFixed(1)}%`} 
              color={trends.engagementScore > 0.7 ? "primary" : "default"}
              size="small"
            />
          </Box>
        </Box>

        {trends.anomalies && trends.anomalies.length > 0 && (
          <Box mb={2}>
            <Typography variant="subtitle1" gutterBottom>
              <Warning fontSize="small" color="warning" /> Anomalies Detected
            </Typography>
            <List dense>
              {trends.anomalies.map((anomaly, index) => (
                <ListItem key={index}>
                  <ListItemText primary={anomaly.description || 'Unusual activity detected'} />
                </ListItem>
              ))}
            </List>
          </Box>
        )}

        <Divider my={2} />

        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            <Lightbulb fontSize="small" /> Question Suggestions
          </Typography>
          <Typography variant="body2" component="div" sx={{ whiteSpace: 'pre-line' }}>
            {suggestions.suggestions}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
} 