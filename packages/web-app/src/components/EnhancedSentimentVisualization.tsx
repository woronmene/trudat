import React, { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { MapPin, Clock, TrendingUp, Users, Map, BarChart2, PieChart, Globe } from 'lucide-react';
import { useUserLevel } from '@/contexts/UserLevelContext';
import {
  getSentimentEvolution,
  getSentimentHotspots,
  getSentimentTrends,
  generateSentimentInsights,
  type SentimentHotspot,
  type SentimentTrend,
  type SentimentInsight,
  type SentimentEvolution
} from '@/lib/utils/sentiment';
import { hasAccessToFeature, getFeatureGroups } from '@/lib/utils/access-control';
import dynamic from 'next/dynamic';
import { UserLevel } from '@prisma/client';

// Dynamically import chart components to avoid SSR issues
const TimelineChart = dynamic(() => import('@/components/charts/TimelineChart'), { ssr: false });
const MapComponent = dynamic(() => import('@/components/charts/Map'), { ssr: false });
const BarChart = dynamic(() => import('@/components/charts/BarChart'), { ssr: false });

interface EnhancedSentimentVisualizationProps {
  pollNumber: string;
  startDate: Date;
  endDate: Date;
  userLevel?: UserLevel;
}

interface ChartData {
  name: string;
  value: number;
}

interface TimelineData {
  date: string;
  value: number;
}

interface MapData {
  location: string;
  latitude: number;
  longitude: number;
  value: number;
}

export default function EnhancedSentimentVisualization({ 
  pollNumber, 
  startDate, 
  endDate,
  userLevel = 'bronze'
}: EnhancedSentimentVisualizationProps) {
  const { userLevel: contextUserLevel } = useUserLevel();
  const [evolutionData, setEvolutionData] = useState<TimelineData[]>([]);
  const [hotspots, setHotspots] = useState<MapData[]>([]);
  const [trends, setTrends] = useState<ChartData[]>([]);
  const [insights, setInsights] = useState<SentimentInsight | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'evolution' | 'hotspots' | 'trends' | 'insights'>('evolution');

  const featureGroups = getFeatureGroups(contextUserLevel);
  const canViewHotspots = userLevel === UserLevel.PLATINUM;
  const canViewClusters = hasAccessToFeature(contextUserLevel, 'sentimentClusters');
  const canViewCorrelations = hasAccessToFeature(contextUserLevel, 'sentimentCorrelations');
  const canViewPredictions = userLevel === UserLevel.PLATINUM;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [evolution, hotspotsData, trendsData, insightsData] = await Promise.all([
          getSentimentEvolution(pollNumber, { startDate, endDate }),
          canViewHotspots ? getSentimentHotspots(pollNumber, { startDate, endDate }) : Promise.resolve([]),
          getSentimentTrends(pollNumber, { startDate, endDate }),
          canViewPredictions ? generateSentimentInsights(pollNumber, { startDate, endDate }) : Promise.resolve(null)
        ]);

        setEvolutionData(evolution.map(item => ({
          date: item.timestamp.toISOString(),
          value: item.value
        })));
        setHotspots(hotspotsData.map(item => ({
          location: item.location,
          latitude: item.latitude,
          longitude: item.longitude,
          value: item.value
        })));
        setTrends(trendsData.map(item => ({
          name: item.name,
          value: item.value
        })));
        setInsights(insightsData);
      } catch (error) {
        console.error('Error fetching sentiment data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [pollNumber, startDate, endDate, canViewHotspots, canViewPredictions]);

  if (loading) {
    return <div className="flex justify-center">Loading sentiment data...</div>;
  }

  const renderEvolution = () => (
    <div className="space-y-6">
      {hasAccessToFeature(contextUserLevel, 'basicSentimentTracking') && (
        <TimelineChart
          data={evolutionData}
          height={400}
          platform={userLevel === UserLevel.PLATINUM ? 'web' : 'app'}
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {evolutionData.map((data, index) => (
          <div
            key={`${data.date}-${data.value}`}
            className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  {data.date}
                </span>
              </div>
              {hasAccessToFeature(contextUserLevel, 'basicLocationView') && (
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-600">{data.value}</span>
                </div>
              )}
            </div>
            <div className="mt-2">
              <span className="font-medium">Sentiment</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderHotspots = () => (
    <div className="space-y-6">
      {canViewHotspots && (
        <MapComponent
          data={hotspots}
          height={400}
          platform={userLevel === UserLevel.PLATINUM ? 'web' : 'app'}
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {hotspots.map((hotspot, index) => (
          <div key={hotspot.location} className="border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Map className="w-4 h-4 text-gray-500" />
                <span className="font-medium">{hotspot.location}</span>
              </div>
              <span className="text-sm text-gray-600">
                {hotspot.value} votes
              </span>
            </div>
            <div className="mt-2">
              {hasAccessToFeature(contextUserLevel, 'sentimentClusters') && (
                <PieChart
                  data={Object.entries(hotspot.sentimentCounts).map(([optionId, count]) => ({
                    name: `Option ${optionId}`,
                    value: count
                  }))}
                  height={200}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderTrends = () => (
    <div className="space-y-6">
      {hasAccessToFeature(contextUserLevel, 'advancedTrends') && (
        <BarChart
          data={trends.map(trend => ({
            date: trend.name,
            ...Object.entries(trend.sentimentCounts).reduce((acc, [optionId, count]) => ({
              ...acc,
              [`Option ${optionId}`]: count
            }), {})
          }))}
          height={400}
          platform={userLevel === UserLevel.PLATINUM ? 'web' : 'app'}
        />
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {trends.map((trend, index) => (
          <div key={trend.name} className="border rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-gray-500" />
                <span className="font-medium">
                  {trend.name}
                </span>
              </div>
              <span className="text-sm text-gray-600">
                {Object.values(trend.sentimentCounts).reduce((sum, count) => sum + count, 0)} votes
              </span>
            </div>
            <div className="mt-2">
              {hasAccessToFeature(contextUserLevel, 'basicTrends') && (
                <BarChart
                  data={[{
                    name: trend.name,
                    ...Object.entries(trend.sentimentCounts).reduce((acc, [optionId, count]) => ({
                      ...acc,
                      [`Option ${optionId}`]: count
                    }), {})
                  }]}
                  height={200}
                  platform={userLevel === UserLevel.PLATINUM ? 'web' : 'app'}
                />
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderInsights = () => (
    <div className="space-y-6">
      {insights && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hasAccessToFeature(contextUserLevel, 'basicLocationView') && (
              <div className="space-y-4 p-4 border rounded-lg">
                <h4 className="font-semibold flex items-center">
                  <Map className="w-4 h-4 mr-2" />
                  Geographic Patterns
                </h4>
                {insights.geographicPatterns.map((pattern, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span>{pattern}</span>
                  </div>
                ))}
              </div>
            )}

            {hasAccessToFeature(contextUserLevel, 'advancedTimeFilter') && (
              <div className="space-y-4 p-4 border rounded-lg">
                <h4 className="font-semibold flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Temporal Patterns
                </h4>
                {insights.temporalPatterns.map((pattern, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span>{pattern}</span>
                  </div>
                ))}
              </div>
            )}

            {hasAccessToFeature(contextUserLevel, 'userBehaviorAnalysis') && (
              <div className="space-y-4 p-4 border rounded-lg">
                <h4 className="font-semibold flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  User Behavior
                </h4>
                {insights.userBehavior.map((behavior, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <span>{behavior}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hasAccessToFeature(contextUserLevel, 'sentimentCorrelations') && (
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-4">Sentiment Distribution</h4>
                <PieChart
                  data={Object.entries(
                    evolutionData.reduce((acc, data) => {
                      acc[data.date] = (acc[data.date] || 0) + 1;
                      return acc;
                    }, {} as Record<string, number>)
                  ).map(([date, count]) => ({
                    name: date,
                    value: count
                  }))}
                  height={300}
                />
              </div>
            )}

            {hasAccessToFeature(contextUserLevel, 'advancedTrends') && (
              <div className="p-4 border rounded-lg">
                <h4 className="font-semibold mb-4">Voting Activity</h4>
                <BarChart
                  data={trends.map(trend => ({
                    date: trend.name,
                    votes: Object.values(trend.sentimentCounts).reduce((sum, count) => sum + count, 0)
                  }))}
                  height={300}
                  platform={userLevel === UserLevel.PLATINUM ? 'web' : 'app'}
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex space-x-4 border-b">
        <button
          className={`pb-2 px-4 ${activeTab === 'evolution' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('evolution')}
        >
          Evolution
        </button>
        {canViewHotspots && (
          <button
            className={`pb-2 px-4 ${activeTab === 'hotspots' ? 'border-b-2 border-blue-500' : ''}`}
            onClick={() => setActiveTab('hotspots')}
          >
            Hotspots
          </button>
        )}
        <button
          className={`pb-2 px-4 ${activeTab === 'trends' ? 'border-b-2 border-blue-500' : ''}`}
          onClick={() => setActiveTab('trends')}
        >
          Trends
        </button>
        {canViewPredictions && (
          <button
            className={`pb-2 px-4 ${activeTab === 'insights' ? 'border-b-2 border-blue-500' : ''}`}
            onClick={() => setActiveTab('insights')}
          >
            Insights
          </button>
        )}
      </div>

      <div className="mt-4">
        {activeTab === 'evolution' && renderEvolution()}
        {activeTab === 'hotspots' && renderHotspots()}
        {activeTab === 'trends' && renderTrends()}
        {activeTab === 'insights' && renderInsights()}
      </div>
    </div>
  );
} 