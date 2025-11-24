import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, CircularProgress, Button } from '@mui/material';
import { useUserLevel } from '../contexts/UserLevelContext';

interface PollPredictionsProps {
  pollNumber: string;
}

interface PredictionData {
  predictedOutcome: string;
  confidence: number;
  factors: string[];
  timeframe: string;
}

export default function PollPredictions({ pollNumber }: PollPredictionsProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<PredictionData | null>(null);
  const { userLevel } = useUserLevel();

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/ai/predictions?pollNumber=${pollNumber}`);
        const data = await response.json();
        
        if (response.status === 403) {
          setError('Advanced poll predictions are only available for Gold tier users. Please upgrade your subscription to access this feature.');
          return;
        }
        
        if (response.ok) {
          setPrediction(data);
        } else {
          setError(data.message || 'Failed to load prediction');
        }
      } catch (err) {
        setError('An error occurred while fetching prediction');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchPrediction();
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

  if (!prediction) {
    return null;
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Poll Prediction
        </Typography>
        
        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            Predicted Outcome
          </Typography>
          <Typography variant="body2">
            {prediction.predictedOutcome}
          </Typography>
        </Box>

        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            Confidence Level
          </Typography>
          <Typography variant="body2">
            {(prediction.confidence * 100).toFixed(1)}%
          </Typography>
        </Box>

        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            Timeframe
          </Typography>
          <Typography variant="body2">
            {prediction.timeframe}
          </Typography>
        </Box>

        <Box mb={2}>
          <Typography variant="subtitle1" gutterBottom>
            Key Factors
          </Typography>
          {prediction.factors.map((factor, index) => (
            <Typography key={index} variant="body2">
              • {factor}
            </Typography>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
} 