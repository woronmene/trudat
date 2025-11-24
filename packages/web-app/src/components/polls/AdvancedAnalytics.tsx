import React, { useState, useEffect } from 'react';
import { Box, Typography, Grid, Paper, CircularProgress } from '@mui/material';
import { useAuth } from '@/hooks/useAuth';
import { format, differenceInHours, differenceInDays } from 'date-fns';
import { useTranslation } from '@/contexts/TranslationContext';

interface Vote {
  id: string;
  optionId: string;
  createdAt: Date;
  latitude: number;
  longitude: number;
}

interface Option {
  id: string;
  text: string;
  color: string;
}

interface AdvancedAnalyticsProps {
  votes: Vote[];
  options: Option[];
  startDate: Date;
  endDate: Date;
}

const AdvancedAnalytics: React.FC<AdvancedAnalyticsProps> = ({
  votes,
  options,
  startDate,
  endDate
}) => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [loading, setLoading] = useState(true);
  const [insights, setInsights] = useState<{
    peakHours: { hour: number; count: number }[];
    votingPatterns: { pattern: string; description: string }[];
    geographicTrends: { trend: string; description: string }[];
  }>({
    peakHours: [],
    votingPatterns: [],
    geographicTrends: []
  });

  useEffect(() => {
    const analyzeData = () => {
      setLoading(true);
      
      // Analyze peak voting hours
      const hourlyVotes = new Array(24).fill(0);
      votes.forEach(vote => {
        const hour = new Date(vote.createdAt).getHours();
        hourlyVotes[hour]++;
      });
      
      const peakHours = hourlyVotes
        .map((count, hour) => ({ hour, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 3);

      // Analyze voting patterns
      const patterns = [] as { pattern: string; description: string }[];
      const totalVotes = votes.length;
      const duration = differenceInDays(endDate, startDate);
      
      if (duration > 0) {
        const avgVotesPerDay = totalVotes / duration;
        if (avgVotesPerDay > 100) {
          patterns.push({
            pattern: t('analytics.votingPatterns'),
            description: `${t('common.votes')}: ${Math.round(avgVotesPerDay)} / ${t('aboutUs.tiers.headers.price').includes('Price') ? 'day' : 'day'}`
          });
        }
      }

      // Analyze geographic trends
      const trends = [] as { trend: string; description: string }[];
      const uniqueLocations = new Set(
        votes.map(vote => `${vote.latitude.toFixed(2)},${vote.longitude.toFixed(2)}`)
      );
      
      if (uniqueLocations.size > 10) {
        trends.push({
          trend: t('analytics.geographicTrends'),
          description: `${t('common.votes')}: ${uniqueLocations.size}`
        });
      }

      setInsights({
        peakHours,
        votingPatterns: patterns,
        geographicTrends: trends
      });
      
      setLoading(false);
    };

    analyzeData();
  }, [votes, options, startDate, endDate, t]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h5" gutterBottom>
        {t('analytics.votingInsights')}
      </Typography>

      <Grid container spacing={3}>
        {/* Peak Hours */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              {t('analytics.peakVotingHours')}
            </Typography>
            {insights.peakHours.map(({ hour, count }) => (
              <Typography key={hour} variant="body2">
                {format(new Date().setHours(hour, 0, 0, 0), 'h a')}: {count} {t('common.votes')}
              </Typography>
            ))}
          </Paper>
        </Grid>

        {/* Voting Patterns */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              {t('analytics.votingPatterns')}
            </Typography>
            {insights.votingPatterns.map(({ pattern, description }) => (
              <Typography key={pattern} variant="body2">
                {pattern}: {description}
              </Typography>
            ))}
          </Paper>
        </Grid>

        {/* Geographic Trends */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              {t('analytics.geographicTrends')}
            </Typography>
            {insights.geographicTrends.map(({ trend, description }) => (
              <Typography key={trend} variant="body2">
                {trend}: {description}
              </Typography>
            ))}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AdvancedAnalytics; 