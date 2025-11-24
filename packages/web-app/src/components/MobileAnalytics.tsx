'use client';

import React, { useState, useEffect } from 'react';
import { FiSmartphone, FiUsers, FiTrendingUp, FiActivity } from 'react-icons/fi';

interface MobileAnalyticsProps {
  pollNumber: string;
  selectedDate?: Date | null;
}

interface MobileData {
  mobileUsers: number;
  mobilePercentage: number;
  topDevices: Array<{
    device: string;
    count: number;
    percentage: number;
  }>;
  mobileEngagement: {
    averageSessionTime: number;
    bounceRate: number;
    returnRate: number;
  };
}

export default function MobileAnalytics({ pollNumber, selectedDate }: MobileAnalyticsProps) {
  const [data, setData] = useState<MobileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMobileData = async () => {
      if (!pollNumber || pollNumber === 'all') return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const dateToUse = selectedDate || new Date();
        const response = await fetch(`/api/polls/${pollNumber}/unique-votes?date=${dateToUse.toISOString()}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch mobile data');
        }
        
        const responseData = await response.json();
        
        // Mobile analytics data - will be empty since we're removing mock data
        // In a real implementation, this would come from user agent analysis and session tracking
        const mobileData: MobileData = {
          mobileUsers: 0,
          mobilePercentage: 0,
          topDevices: [],
          mobileEngagement: {
            averageSessionTime: 0,
            bounceRate: 0,
            returnRate: 0,
          },
        };
        
        setData(mobileData);
      } catch (error) {
        console.error('Error fetching mobile data:', error);
        setError('Failed to load mobile analytics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchMobileData();
  }, [pollNumber, selectedDate]);

  if (isLoading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiSmartphone className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">Mobile Analytics</h3>
        </div>
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiSmartphone className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">Mobile Analytics</h3>
        </div>
        <div className="text-red-400 text-center py-8">
          {error || 'No data available'}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FiSmartphone className="w-5 h-5 text-white" />
        <h3 className="text-lg font-semibold text-white">Mobile Analytics</h3>
      </div>

      {/* Mobile Usage Overview */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center p-4 bg-white/5 rounded-lg">
          <div className="flex items-center justify-center gap-1 mb-2">
            <FiUsers className="w-4 h-4 text-blue-400" />
            <span className="text-sm text-gray-400">Mobile Users</span>
          </div>
          <div className="text-2xl font-bold text-white">{data.mobileUsers.toLocaleString()}</div>
          <div className="text-sm text-gray-400">{data.mobilePercentage}% of total</div>
        </div>
        <div className="text-center p-4 bg-white/5 rounded-lg">
          <div className="flex items-center justify-center gap-1 mb-2">
            <FiActivity className="w-4 h-4 text-green-400" />
            <span className="text-sm text-gray-400">Avg Session</span>
          </div>
          <div className="text-2xl font-bold text-white">{data.mobileEngagement.averageSessionTime}m</div>
          <div className="text-sm text-gray-400">per user</div>
        </div>
      </div>

      {/* Device Distribution */}
      <div className="mb-6">
        <h4 className="text-white font-medium mb-3">Device Distribution</h4>
        <div className="space-y-2">
          {data.topDevices.map((device, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                <span className="text-white">{device.device}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-gray-400">{device.count} users</span>
                <span className="text-sm text-gray-500">{device.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Engagement Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center p-3 bg-white/5 rounded-lg">
          <div className="text-sm text-gray-400 mb-1">Bounce Rate</div>
          <div className="text-xl font-bold text-white">{data.mobileEngagement.bounceRate}%</div>
        </div>
        <div className="text-center p-3 bg-white/5 rounded-lg">
          <div className="text-sm text-gray-400 mb-1">Return Rate</div>
          <div className="text-xl font-bold text-white">{data.mobileEngagement.returnRate}%</div>
        </div>
      </div>

      {/* Mobile Optimization Tips */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <h4 className="text-blue-400 font-medium mb-2">Mobile Optimization Tips</h4>
        <ul className="text-sm text-gray-300 space-y-1">
          <li>• {data.mobilePercentage > 50 ? 'High mobile usage - consider mobile-first design' : 'Consider mobile optimization for better engagement'}</li>
          <li>• {data.mobileEngagement.bounceRate > 30 ? 'High bounce rate - simplify mobile interface' : 'Good mobile engagement - maintain current design'}</li>
          <li>• {data.mobileEngagement.returnRate > 40 ? 'Strong return rate - users find value' : 'Consider improving mobile experience to increase returns'}</li>
        </ul>
      </div>
    </div>
  );
} 