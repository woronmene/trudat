'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { FiAlertCircle, FiMap, FiShare2, FiLock } from 'react-icons/fi';
import ShareAnalyticsModal from '@/components/ShareAnalyticsModal';
import { useTheme } from '@/contexts/ThemeContext';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

interface AnalyticsData {
  pollActivity: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      backgroundColor: string;
    }[];
  };
  categoryDistribution: {
    labels: string[];
    datasets: {
      data: number[];
      backgroundColor: string[];
    }[];
  };
  engagementTrend: {
    labels: string[];
    datasets: {
      label: string;
      data: number[];
      borderColor: string;
      tension: number;
    }[];
  };
  stats: {
    totalPolls: number;
    totalVotes: number;
    activeUsers: number;
    pollsCreated: number;
    votesCast: number;
  };
  geoData?: any;
  subscriptionInfo: {
    level: string;
    showAds: boolean;
    canShare: boolean;
    timeRangeLimit: string;
    geoDataAccess: 'full' | 'view' | 'none';
  };
  polls?: any[];
}

export default function AnalyticsPage() {
  const { data: session, status } = useSession();
  const { colors } = useTheme();
  const router = useRouter();
  const [timeRange, setTimeRange] = useState('week');
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showGeoMap, setShowGeoMap] = useState(false);
  const [upgradeMessage, setUpgradeMessage] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [currentPollNumber, setCurrentPollNumber] = useState<string | null>(null);
  const [currentPollTitle, setCurrentPollTitle] = useState<string>('');
  const [currentPoll, setCurrentPoll] = useState<any>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedPollNumber, setSelectedPollNumber] = useState<string | null>(null);
  const [selectedPollTitle, setSelectedPollTitle] = useState<string | null>(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/');
    }
  }, [status, router]);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setUpgradeMessage(null);
        
        const response = await fetch(`/api/analytics?timeRange=${timeRange}&includeGeoData=${showGeoMap}`);
        
        if (response.status === 403) {
          const data = await response.json();
          setUpgradeMessage(data.message);
          return;
        }
        
        if (!response.ok) {
          throw new Error('Failed to fetch analytics data');
        }
        
        const data = await response.json();
        setAnalyticsData(data);
      } catch (error) {
        console.error('Error fetching analytics:', error);
        setError('An error occurred while fetching analytics');
      } finally {
        setIsLoading(false);
      }
    };

    if (session?.user) {
      fetchAnalytics();
    }
  }, [session, timeRange, showGeoMap]);

  useEffect(() => {
    if (currentPollNumber && analyticsData?.polls) {
      const poll = analyticsData.polls.find(p => p.userPollNumber === currentPollNumber);
      if (poll) {
        setCurrentPoll(poll);
      }
    }
  }, [currentPollNumber, analyticsData?.polls]);

  const handleTimeRangeChange = (range: string) => {
    if (analyticsData?.subscriptionInfo.level === 'AP1' && (range === 'month' || range === 'year')) {
      setUpgradeMessage('Please upgrade to at least Bronze tier to view analytics beyond one week.');
      return;
    }
    setTimeRange(range);
  };

  const handleToggleGeoMap = () => {
    if (analyticsData?.subscriptionInfo.level === 'BRONZE') {
      setUpgradeMessage('Please upgrade to at least SILVER tier to view geo-mapped analytics.');
      return;
    }
    
    if (analyticsData?.subscriptionInfo.level === 'SILVER') {
      setUpgradeMessage('Please upgrade to GOLD tier to view geo-mapped analytics.');
      return;
    }
    
    setShowGeoMap(!showGeoMap);
  };

  const handleShare = (pollNumber: string, pollTitle: string) => {
    setSelectedPollNumber(pollNumber);
    setSelectedPollTitle(pollTitle);
    setIsShareModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: colors.background.primary }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: colors.brand.primary }}></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-6" style={{ backgroundColor: colors.background.primary }}>
        <div className="max-w-7xl mx-auto">
          <div className="p-4 rounded-lg" style={{ backgroundColor: colors.status.error + '20', borderColor: colors.status.error + '30', borderWidth: '1px' }}>
            <h3 className="font-semibold mb-2" style={{ color: colors.status.error }}>Error</h3>
            <p style={{ color: colors.text.primary }}>{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: colors.background.primary }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Analytics</h1>
          <div className="flex items-center space-x-4">
            <select
              value={timeRange}
              onChange={(e) => handleTimeRangeChange(e.target.value)}
              className="px-4 py-2 bg-[#1F1F1F] border border-[#272727] rounded-lg text-white"
            >
              <option value="week">Last Week</option>
              <option value="month">Last Month</option>
              <option value="year">Last Year</option>
            </select>
            
            <button
              onClick={handleToggleGeoMap}
              className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
                showGeoMap 
                  ? 'bg-[#8FAADC] text-white' 
                  : 'bg-[#1F1F1F] border border-[#272727] text-white'
              }`}
            >
              <FiMap className="w-5 h-5" />
              <span>Geo Map</span>
              {analyticsData?.subscriptionInfo.geoDataAccess !== 'full' && (
                <FiAlertCircle className="w-4 h-4 ml-1" />
              )}
            </button>
            
            <button
              onClick={() => handleShare(currentPoll?.userPollNumber || '', currentPoll?.title || '')}
              className={`px-4 py-2 rounded-lg flex items-center space-x-2 ${
                analyticsData?.subscriptionInfo.canShare
                  ? 'bg-[#8FAADC] text-white' 
                  : 'bg-[#1F1F1F] border border-[#272727] text-white'
              }`}
            >
              <FiShare2 className="w-5 h-5" />
              <span>Share</span>
              {!analyticsData?.subscriptionInfo.canShare && (
                <FiAlertCircle className="w-4 h-4 ml-1" />
              )}
            </button>
          </div>
        </div>

        {upgradeMessage && (
          <div className="bg-yellow-900/30 border border-yellow-700 text-yellow-200 p-4 rounded-lg mb-6 flex items-start">
            <FiAlertCircle className="w-6 h-6 mr-3 mt-0.5" />
            <div>
              <h3 className="font-semibold mb-1">Upgrade Required</h3>
              <p>{upgradeMessage}</p>
              <button 
                className="mt-2 px-4 py-2 bg-yellow-700 hover:bg-yellow-600 rounded-lg text-white transition-colors"
                onClick={() => router.push('/subscription')}
              >
                View Subscription Plans
              </button>
            </div>
          </div>
        )}

        {analyticsData?.subscriptionInfo.showAds && (
          <div className="bg-[#1F1F1F] p-4 rounded-lg mb-6 text-center">
            <p className="text-gray-400">Advertisement</p>
            <div className="h-32 bg-[#272727] rounded-lg mt-2 flex items-center justify-center">
              <p className="text-gray-500">Ad Space</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#1F1F1F] p-6 rounded-lg">
            <h3 className="text-lg font-medium text-gray-300 mb-2">Total Polls</h3>
            <p className="text-3xl font-bold text-white">{analyticsData?.stats.totalPolls}</p>
            <p className="text-sm text-gray-400">+12% from last period</p>
          </div>
          <div className="bg-[#1F1F1F] p-6 rounded-lg">
            <h3 className="text-lg font-medium text-gray-300 mb-2">Total Votes</h3>
            <p className="text-3xl font-bold text-white">{analyticsData?.stats.totalVotes}</p>
            <p className="text-sm text-gray-400">+8% from last period</p>
          </div>
          <div className="bg-[#1F1F1F] p-6 rounded-lg">
            <h3 className="text-lg font-medium text-gray-300 mb-2">Active Users</h3>
            <p className="text-3xl font-bold text-white">{analyticsData?.stats.activeUsers}</p>
            <p className="text-sm text-gray-400">+15% from last period</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#1F1F1F] p-6 rounded-lg">
            <h3 className="text-lg font-medium text-gray-300 mb-4">Poll Activity</h3>
            {analyticsData?.pollActivity && (
              <Bar
                data={analyticsData.pollActivity}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      labels: {
                        color: 'white',
                      },
                    },
                  },
                  scales: {
                    y: {
                      ticks: {
                        color: 'white',
                      },
                      grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                      },
                    },
                    x: {
                      ticks: {
                        color: 'white',
                      },
                      grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                      },
                    },
                  },
                }}
              />
            )}
          </div>
          <div className="bg-[#1F1F1F] p-6 rounded-lg">
            <h3 className="text-lg font-medium text-gray-300 mb-4">Category Distribution</h3>
            {analyticsData?.categoryDistribution && (
              <Doughnut
                data={analyticsData.categoryDistribution}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      labels: {
                        color: 'white',
                      },
                    },
                  },
                }}
              />
            )}
          </div>
          <div className="bg-[#1F1F1F] p-6 rounded-lg lg:col-span-2">
            <h3 className="text-lg font-medium text-gray-300 mb-4">Engagement Trend</h3>
            {analyticsData?.engagementTrend && (
              <Line
                data={analyticsData.engagementTrend}
                options={{
                  responsive: true,
                  plugins: {
                    legend: {
                      labels: {
                        color: 'white',
                      },
                    },
                  },
                  scales: {
                    y: {
                      ticks: {
                        color: 'white',
                      },
                      grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                      },
                    },
                    x: {
                      ticks: {
                        color: 'white',
                      },
                      grid: {
                        color: 'rgba(255, 255, 255, 0.1)',
                      },
                    },
                  },
                }}
              />
            )}
          </div>
          
          {showGeoMap && analyticsData?.geoData && (
            <div className="bg-[#1F1F1F] p-6 rounded-lg lg:col-span-2">
              <h3 className="text-lg font-medium text-gray-300 mb-4">Geographic Distribution</h3>
              <div className="h-96 bg-[#272727] rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Map visualization would be implemented here</p>
              </div>
            </div>
          )}
        </div>
        
        {analyticsData?.subscriptionInfo.showAds && (
          <div className="mt-6 bg-[#1F1F1F] p-4 rounded-lg text-center">
            <p className="text-gray-400">Advertisement</p>
            <div className="h-32 bg-[#272727] rounded-lg mt-2 flex items-center justify-center">
              <p className="text-gray-500">Ad Space</p>
            </div>
          </div>
        )}
      </div>

      {/* Add Share Analytics Modal */}
      <ShareAnalyticsModal
        open={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        pollNumber={selectedPollNumber || ''}
        pollTitle={selectedPollTitle || ''}
      />
    </div>
  );
} 