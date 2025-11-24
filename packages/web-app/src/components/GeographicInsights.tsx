'use client';

import React, { useState, useEffect } from 'react';
import { Globe, MapPin, TrendingUp, Users } from 'lucide-react';

interface GeographicInsightsProps {
  pollNumber: string;
  selectedDate: Date;
}

interface QuickInsight {
  type: 'continent' | 'country' | 'city';
  name: string;
  votes: number;
  percentage: number;
  trend: 'up' | 'down' | 'stable';
}

export default function GeographicInsights({ pollNumber, selectedDate }: GeographicInsightsProps) {
  const [insights, setInsights] = useState<QuickInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchGeographicInsights = async () => {
      if (!pollNumber) return;
      setLoading(true);
      setError(null);
      
      try {
        // Use the analytics query API with geographic grouping
        const requestBody = {
          pollNumber,
          query: {
            filters: {
              dateRange: {
                start: new Date(selectedDate.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days before selected date
                end: selectedDate // Up to the selected date
              }
            },
            groupBy: ['location'],
            sortBy: { field: 'count', order: 'desc' }
          }
        };
        const response = await fetch('/api/analytics/query', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody),
        });
        if (!response.ok) {
          const errorText = await response.text();
          console.error('GeographicInsights: API error response:', errorText);
          throw new Error(`Failed to fetch geographic insights: ${response.status} ${errorText}`);
        }
        
        const data = await response.json();
        
        // Process the results into quick insights
        const processedInsights: QuickInsight[] = data.results
          .slice(0, 5) // Top 5 locations
          .map((result: any, index: number) => ({
            type: 'city' as const,
            name: result.location || 'Others',
            votes: result.count,
            percentage: parseFloat(result.percentage),
            trend: index === 0 ? 'up' : index === 1 ? 'up' : 'stable' as const
          }));
        
        setInsights(processedInsights);
      } catch (error) {
        console.error('GeographicInsights: Error fetching geographic insights:', error);
        setError('Failed to load geographic insights');
      } finally {
        setLoading(false);
      }
    };

    fetchGeographicInsights();
  }, [pollNumber, selectedDate]);

  if (loading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Geographic Insights</h3>
        </div>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Geographic Insights</h3>
        </div>
        <div className="text-red-400 text-center py-8">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Globe className="w-5 h-5 text-blue-400" />
        <h3 className="text-lg font-semibold text-white">Geographic Insights</h3>
        <span className="text-sm text-gray-400">(7 days to selected date)</span>
      </div>
      
      {insights.length === 0 ? (
        <div className="text-center py-8">
          <MapPin className="w-12 h-12 text-gray-500 mx-auto mb-4" />
          <p className="text-gray-400">No geographic data available for this time period</p>
        </div>
      ) : (
        <div className="space-y-4">
          {insights.map((insight, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  <span className="text-white font-medium">{insight.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Users className="w-3 h-3 text-gray-400" />
                  <span className="text-sm text-gray-300">{insight.votes} votes</span>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <div className="text-sm font-medium text-white">{insight.percentage}%</div>
                  <div className="text-xs text-gray-400">of total</div>
                </div>
                
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                  insight.trend === 'up' 
                    ? 'bg-green-500/20 text-green-400' 
                    : insight.trend === 'down'
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-gray-500/20 text-gray-400'
                }`}>
                  <TrendingUp className={`w-3 h-3 ${
                    insight.trend === 'down' ? 'rotate-180' : ''
                  }`} />
                  {insight.trend === 'up' ? 'Rising' : insight.trend === 'down' ? 'Declining' : 'Stable'}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="mt-6 pt-4 border-t border-gray-700">
        <p className="text-xs text-gray-400 text-center">
          Geographic data is based on location data from user votes. 
          Use the Advanced Query tab for detailed geographic filtering.
        </p>
      </div>
    </div>
  );
} 