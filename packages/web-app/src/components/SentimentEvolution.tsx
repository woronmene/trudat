import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { MapPin, Clock } from 'lucide-react';
import { useUserLevel } from '@/contexts/UserLevelContext';
import { getSentimentEvolution } from '@/lib/utils/sentiment';

interface SentimentEvolutionProps {
  pollNumber: string;
  startDate: Date;
  endDate: Date;
}

interface SentimentData {
  userId: string;
  optionId: string;
  timestamp: Date;
  location: string;
  latitude: number;
  longitude: number;
}

export default function SentimentEvolution({ pollNumber, startDate, endDate }: SentimentEvolutionProps) {
  const { userLevel, canViewAdvancedAnalytics } = useUserLevel();
  const [sentimentData, setSentimentData] = useState<SentimentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getSentimentEvolution(pollNumber, { startDate, endDate });
        setSentimentData(data);
      } catch (error) {
        console.error('Error fetching sentiment evolution:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [pollNumber, startDate, endDate]);

  if (loading) {
    return <div className="flex justify-center">Loading sentiment evolution...</div>;
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Sentiment Evolution</h3>
      <div className="space-y-4">
        {sentimentData.map((data, index) => (
          <div
            key={`${data.userId}-${data.timestamp.toISOString()}`}
            className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {format(data.timestamp, 'PPpp')}
                </span>
              </div>
              {userLevel === 'GOLD' && (
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{data.location}</span>
                </div>
              )}
            </div>
            <div className="mt-2">
              <span className="font-medium">Option {data.optionId}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
} 