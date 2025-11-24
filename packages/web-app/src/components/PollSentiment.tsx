import React, { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PollSentiment as PollSentimentType, getPollSentiment, updatePollSentiment } from '@/api/polls';

interface PollSentimentProps {
  pollNumber: string;
}

export function PollSentiment({ pollNumber }: PollSentimentProps) {
  const [sentiment, setSentiment] = useState<PollSentimentType | null>(null);
  const [counts, setCounts] = useState({ LIKE: 0, DISLIKE: 0, NEUTRAL: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSentiment = async () => {
      try {
        const data = await getPollSentiment(pollNumber);
        setSentiment(data.userSentiment);
        setCounts(data.counts);
      } catch (error) {
        console.error('Error fetching sentiment:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSentiment();
  }, [pollNumber]);

  const handleSentimentClick = async (newSentiment: PollSentimentType) => {
    try {
      // If clicking the same sentiment, set to neutral
      const sentimentToSet = sentiment === newSentiment ? 'NEUTRAL' : newSentiment;
      await updatePollSentiment(pollNumber, sentimentToSet);
      setSentiment(sentimentToSet);
      // Update counts optimistically
      setCounts(prev => ({
        ...prev,
        [newSentiment]: sentiment === newSentiment ? prev[newSentiment] - 1 : prev[newSentiment] + 1,
        NEUTRAL: sentiment === newSentiment ? prev.NEUTRAL + 1 : prev.NEUTRAL - 1,
      }));
    } catch (error) {
      console.error('Error updating sentiment:', error);
    }
  };

  if (loading) {
    return <div className="flex justify-center space-x-2">Loading...</div>;
  }

  return (
    <div className="flex flex-col items-center space-y-2">
      <div className="flex space-x-2">
        <Button
          variant={sentiment === 'LIKE' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleSentimentClick('LIKE')}
          className="flex items-center space-x-1"
        >
          <ThumbsUp className="w-4 h-4" />
          <span>{counts.LIKE}</span>
        </Button>
        <Button
          variant={sentiment === 'DISLIKE' ? 'default' : 'outline'}
          size="sm"
          onClick={() => handleSentimentClick('DISLIKE')}
          className="flex items-center space-x-1"
        >
          <ThumbsDown className="w-4 h-4" />
          <span>{counts.DISLIKE}</span>
        </Button>
      </div>
    </div>
  );
} 