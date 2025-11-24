'use client';

import React, { useState, useEffect } from 'react';
import { Zap, Users, MapPin, TrendingUp, Calendar } from 'lucide-react';
import { AnalyticsQuery } from '@/types/analytics';
import { safeFetchPublicPoll, hasData, hasError } from '@/lib/safe-fetch';

interface PresetQueriesProps {
  pollNumber: string;
  onQuerySelect: (query: AnalyticsQuery) => void;
}

interface PollData {
  totalVotes: number;
  options: Array<{ text: string; count: number }>;
  geographicDistribution?: {
    continents: Array<{ name: string; count: number }>;
    countries: Array<{ name: string; count: number }>;
  };
}

export default function PresetQueries({ pollNumber, onQuerySelect }: PresetQueriesProps) {
  const [pollData, setPollData] = useState<PollData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPollData = async () => {
      if (!pollNumber) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const response = await safeFetchPublicPoll<PollData>(pollNumber);
        
        if (hasError(response)) {
          console.error('Error fetching poll data:', response.error);
          setError(response.error);
        } else if (hasData(response)) {
          setPollData(response.data);
        }
      } catch (error) {
        console.error('Error fetching poll data:', error);
        setError(error instanceof Error ? error.message : 'Failed to fetch poll data');
      } finally {
        setLoading(false);
      }
    };

    fetchPollData();
  }, [pollNumber]);

  // Dynamic presets based on poll data
  const getDynamicPresets = () => {
    const basePresets = [
      {
        id: 'top-locations',
        name: 'Top Locations',
        description: 'See where most votes are coming from',
        icon: MapPin,
        query: {
          filters: {},
          groupBy: ['location'],
          sortBy: { field: 'count', order: 'desc' }
        }
      },
      {
        id: 'demographics-overview',
        name: 'Demographics Overview',
        description: 'Age and gender distribution of voters',
        icon: Users,
        query: {
          filters: {},
          groupBy: ['gender', 'ageRange'],
          sortBy: { field: 'count', order: 'desc' }
        }
      },
      {
        id: 'option-performance',
        name: 'Option Performance',
        description: 'How each poll option is performing',
        icon: TrendingUp,
        query: {
          filters: {},
          groupBy: ['option'],
          sortBy: { field: 'count', order: 'desc' }
        }
      },
      {
        id: 'daily-trends',
        name: 'Daily Trends',
        description: 'Vote patterns over time',
        icon: Calendar,
        query: {
          filters: {},
          groupBy: ['date'],
          sortBy: { field: 'date', order: 'asc' }
        }
      },
      {
        id: 'young-voters',
        name: 'Young Voters',
        description: 'Votes from users under 25',
        icon: Users,
        query: {
          filters: {
            ageRanges: ['Under 18', '18-24']
          },
          groupBy: ['option'],
          sortBy: { field: 'count', order: 'desc' }
        }
      }
    ];

    // Add dynamic geographic preset based on actual voting data
    if (pollData?.geographicDistribution?.countries?.length) {
      // Find the country with the highest vote count
      const topCountry = pollData.geographicDistribution.countries.reduce((prev, current) => 
        (current.count > prev.count) ? current : prev
      );
      
      basePresets.push({
        id: 'top-country-votes',
        name: `${topCountry.name} Votes`,
        description: `Votes from ${topCountry.name} (${topCountry.count} votes)`,
        icon: MapPin,
        query: {
          filters: {
            geographicFilters: {
              countries: [topCountry.name.toLowerCase()]
            }
          },
          groupBy: ['city'],
          sortBy: { field: 'count', order: 'desc' }
        }
      });
    } else if (pollData?.geographicDistribution?.continents?.length) {
      // Fallback to top continent if country data isn't available
      const topContinent = pollData.geographicDistribution.continents[0];
      basePresets.push({
        id: 'top-continent-votes',
        name: `${topContinent.name} Votes`,
        description: `Votes from ${topContinent.name} (${topContinent.count} votes)`,
        icon: MapPin,
        query: {
          filters: {
            geographicFilters: {
              continents: [topContinent.name.toLowerCase()]
            }
          },
          groupBy: ['country'],
          sortBy: { field: 'count', order: 'desc' }
        }
      });
    } else {
      // Fallback to a general geographic preset
      basePresets.push({
        id: 'geographic-distribution',
        name: 'Geographic Distribution',
        description: 'Votes by continent and country',
        icon: MapPin,
        query: {
          filters: {},
          groupBy: ['location'],
          sortBy: { field: 'count', order: 'desc' }
        }
      });
    }

    return basePresets;
  };

  const presets = getDynamicPresets();

  if (loading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-yellow-400" />
          <h3 className="text-lg font-semibold text-white">Quick Insights</h3>
        </div>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Zap className="w-5 h-5 text-yellow-400" />
        <h3 className="text-lg font-semibold text-white">Quick Insights</h3>
      </div>
      
      <p className="text-sm text-gray-400 mb-6">
        Click any preset below to instantly see common analytics insights
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {presets.map((preset) => {
          const IconComponent = preset.icon;
          return (
            <button
              key={preset.id}
              onClick={() => onQuerySelect(preset.query)}
              className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg hover:bg-gray-700/50 hover:border-gray-600 transition-colors text-left group"
            >
              <div className="flex items-center gap-3 mb-2">
                <IconComponent className="w-5 h-5 text-blue-400 group-hover:text-blue-300" />
                <h4 className="font-medium text-white group-hover:text-blue-300">
                  {preset.name}
                </h4>
              </div>
              <p className="text-sm text-gray-400 group-hover:text-gray-300">
                {preset.description}
              </p>
            </button>
          );
        })}
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-700">
        <p className="text-xs text-gray-400 text-center">
          These presets use pre-prepared filters for faster results. 
          Customize them in the Advanced Query tab.
        </p>
      </div>
    </div>
  );
} 