import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, CircularProgress, List, ListItem, ListItemText, Button, Divider } from 'react-native-paper';
import { useRouter } from 'next/router';

interface Recommendation {
  id: string;
  title: string;
  relevanceScore: number;
  reason: string;
  pollNumber: string;
}

export default function Recommendations() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const router = useRouter();

  useEffect(() => {
    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/ai/recommendations');
        const data = await response.json();
        
        if (data.success) {
          setRecommendations(data.recommendations);
        } else {
          setError(data.message || 'Failed to load recommendations');
        }
      } catch (err) {
        setError('An error occurred while fetching recommendations');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, []);

  const handleViewPoll = (pollNumber: string) => {
    router.push(`/polls/${pollNumber}`);
  };

  if (loading) {
    return (
      <Box style={{ padding: 16, alignItems: 'center' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Card style={{ margin: 16 }}>
        <CardContent>
          <Typography style={{ color: 'red' }}>{error}</Typography>
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card style={{ margin: 16 }}>
        <CardContent>
          <Typography>No recommendations available at this time.</Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card style={{ margin: 16 }}>
      <CardContent>
        <Typography variant="h6" style={{ marginBottom: 16 }}>
          Recommended for You
        </Typography>
        
        <List>
          {recommendations.map((rec, index) => (
            <React.Fragment key={rec.id}>
              <ListItem>
                <ListItemText
                  title={rec.title}
                  description={`${rec.reason} (${(rec.relevanceScore * 100).toFixed(0)}% match)`}
                />
                <Button 
                  mode="contained" 
                  onPress={() => handleViewPoll(rec.pollNumber)}
                  style={{ marginLeft: 8 }}
                >
                  View
                </Button>
              </ListItem>
              {index < recommendations.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </List>
      </CardContent>
    </Card>
  );
} 