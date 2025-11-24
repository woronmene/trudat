'use client';

import React, { useState, useEffect } from 'react';
import { Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { FiMapPin, FiUsers, FiGlobe } from 'react-icons/fi';

// Register ChartJS components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend
);

interface DemographicsChartProps {
  pollNumber: string;
  selectedDate?: Date;
  timeBarAnalytics?: any; // TimeBar analytics data for the selected date
}

interface DemographicsData {
  ageGroups: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
  topLocations: Array<{
    location: string;
    count: number;
    percentage: number;
  }>;
  genderDistribution: Array<{
    gender: string;
    count: number;
    percentage: number;
  }>;
}

export default function DemographicsChart({ pollNumber, selectedDate, timeBarAnalytics }: DemographicsChartProps) {
  const [data, setData] = useState<DemographicsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'age' | 'location' | 'gender'>('age');

  useEffect(() => {
    const fetchDemographicsData = async () => {
      if (!pollNumber || pollNumber === 'all') return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        // First, try to use TimeBar analytics data if available
        if (timeBarAnalytics) {
          // Transform TimeBar data to demographics format
          const demographicsData: DemographicsData = {
            ageGroups: timeBarAnalytics.ageGroupBreakdown ? 
              Object.entries(timeBarAnalytics.ageGroupBreakdown).map(([range, count]: [string, any]) => ({
                range: range === 'unknown' ? 'Not Specified' : range,
                count: count || 0,
                percentage: 0 // Will be calculated below
              })) : [],
            topLocations: timeBarAnalytics.topCountries ? 
              timeBarAnalytics.topCountries.map((location: any) => ({
                location: location.country || 'Not Specified',
                count: location.count || 0,
                percentage: 0 // Will be calculated below
              })) : [],
            genderDistribution: timeBarAnalytics.genderBreakdown ? 
              Object.entries(timeBarAnalytics.genderBreakdown).map(([gender, count]: [string, any]) => ({
                gender: gender === 'unknown' ? 'Not Specified' : 
                       gender === 'male' ? 'Male' : 
                       gender === 'female' ? 'Female' : 
                       gender.charAt(0).toUpperCase() + gender.slice(1),
                count: count || 0,
                percentage: 0 // Will be calculated below
              })) : []
          };

          // Calculate percentages
          const totalAgeUsers = demographicsData.ageGroups.reduce((sum, item) => sum + item.count, 0);
          const totalLocationUsers = demographicsData.topLocations.reduce((sum, item) => sum + item.count, 0);
          const totalGenderUsers = demographicsData.genderDistribution.reduce((sum, item) => sum + item.count, 0);

          demographicsData.ageGroups.forEach(item => {
            item.percentage = totalAgeUsers > 0 ? parseFloat(((item.count / totalAgeUsers) * 100).toFixed(1)) : 0;
          });
          demographicsData.topLocations.forEach(item => {
            item.percentage = totalLocationUsers > 0 ? parseFloat(((item.count / totalLocationUsers) * 100).toFixed(1)) : 0;
          });
          demographicsData.genderDistribution.forEach(item => {
            item.percentage = totalGenderUsers > 0 ? parseFloat(((item.count / totalGenderUsers) * 100).toFixed(1)) : 0;
          });

          setData(demographicsData);
          setIsLoading(false);
          return; // Exit early - no API calls needed
        }

        // Only make API calls if no TimeBar data is available
        // Fetch gender data
        const genderResponse = await fetch('/api/analytics/query', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            pollNumber,
            query: {
              filters: {
                ...(selectedDate && {
                  dateRange: {
                    start: new Date(0).toISOString(), // From poll creation
                    end: selectedDate.toISOString()
                  }
                })
              },
              groupBy: ['gender'],
              sortBy: {
                field: 'count',
                order: 'desc'
              }
            }
          })
        });
        
        if (!genderResponse.ok) {
          throw new Error('Failed to fetch gender data');
        }
        
        const genderData = await genderResponse.json();
        const genderResults = genderData.results || [];
        const totalGenderUsers = genderResults.reduce((sum: number, item: any) => sum + item.count, 0);
        
        const genderDistribution = genderResults.map((item: any) => ({
          gender: item.gender === 'unknown' ? 'Not Specified' : 
                 item.gender === 'male' ? 'Male' : 
                 item.gender === 'female' ? 'Female' : 
                 item.gender.charAt(0).toUpperCase() + item.gender.slice(1),
          count: item.count,
          percentage: totalGenderUsers > 0 ? parseFloat(((item.count / totalGenderUsers) * 100).toFixed(1)) : 0
        }));

        // Fetch age data
        const ageResponse = await fetch('/api/analytics/query', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            pollNumber,
            query: {
              filters: {
                ...(selectedDate && {
                  dateRange: {
                    start: new Date(0).toISOString(), // From poll creation
                    end: selectedDate.toISOString()
                  }
                })
              },
              groupBy: ['ageRange'],
              sortBy: {
                field: 'count',
                order: 'desc'
              }
            }
          })
        });
        
        if (!ageResponse.ok) {
          throw new Error('Failed to fetch age data');
        }
        
        const ageData = await ageResponse.json();
        const ageResults = ageData.results || [];
        const totalAgeUsers = ageResults.reduce((sum: number, item: any) => sum + item.count, 0);
        
        const ageGroups = ageResults.map((item: any) => ({
          range: item.ageRange === 'unknown' ? 'Not Specified' : item.ageRange,
          count: item.count,
          percentage: totalAgeUsers > 0 ? parseFloat(((item.count / totalAgeUsers) * 100).toFixed(1)) : 0
        }));

        // Fetch location data
        const locationResponse = await fetch('/api/analytics/query', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            pollNumber,
            query: {
              filters: {
                ...(selectedDate && {
                  dateRange: {
                    start: new Date(0).toISOString(), // From poll creation
                    end: selectedDate.toISOString()
                  }
                })
              },
              groupBy: ['location'],
              sortBy: {
                field: 'count',
                order: 'desc'
              }
            }
          })
        });
        
        if (!locationResponse.ok) {
          throw new Error('Failed to fetch location data');
        }
        
        const locationData = await locationResponse.json();
        const locationResults = locationData.results || [];
        const totalLocationUsers = locationResults.reduce((sum: number, item: any) => sum + item.count, 0);
        
        const topLocations = locationResults.map((item: any) => ({
          location: item.location === 'Unknown' ? 'Others' : item.location,
          count: item.count,
          percentage: totalLocationUsers > 0 ? parseFloat(((item.count / totalLocationUsers) * 100).toFixed(1)) : 0
        }));
        
        const demographicsData: DemographicsData = {
          ageGroups,
          topLocations,
          genderDistribution,
        };
        
        setData(demographicsData);
      } catch (err) {
        console.error('Error fetching demographics:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch demographics data');
        
        // Show empty data instead of mock data
        const emptyData: DemographicsData = {
          ageGroups: [],
          topLocations: [],
          genderDistribution: [],
        };
        setData(emptyData);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDemographicsData();
  }, [pollNumber, selectedDate, timeBarAnalytics]);

  if (isLoading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiUsers className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">User Demographics</h3>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">Loading demographics...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiUsers className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">User Demographics</h3>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-red-400">Error: {error}</div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
        <div className="flex items-center gap-2 mb-4">
          <FiUsers className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">User Demographics</h3>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400">No demographics data available</div>
        </div>
      </div>
    );
  }

  const getChartData = () => {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];
    
    switch (activeTab) {
      case 'age':
        return {
          labels: data.ageGroups.map(group => group.range),
          datasets: [{
            data: data.ageGroups.map(group => group.count),
            backgroundColor: colors.slice(0, data.ageGroups.length),
            borderColor: colors.slice(0, data.ageGroups.length),
            borderWidth: 2,
          }],
        };
      case 'location':
        return {
          labels: data.topLocations.map(loc => loc.location),
          datasets: [{
            data: data.topLocations.map(loc => loc.count),
            backgroundColor: colors.slice(0, data.topLocations.length),
            borderColor: colors.slice(0, data.topLocations.length),
            borderWidth: 2,
          }],
        };
      case 'gender':
        return {
          labels: data.genderDistribution.map(gender => gender.gender),
          datasets: [{
            data: data.genderDistribution.map(gender => gender.count),
            backgroundColor: colors.slice(0, data.genderDistribution.length),
            borderColor: colors.slice(0, data.genderDistribution.length),
            borderWidth: 2,
          }],
        };
    }
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          color: 'white',
          padding: 20,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
      tooltip: {
        callbacks: {
          label: function(context: any) {
            const label = context.label || '';
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = ((value / total) * 100).toFixed(1);
            return `${label}: ${value} users (${percentage}%)`;
          },
        },
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: '#333333',
        borderWidth: 1,
      },
    },
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'age':
        return data.ageGroups;
      case 'location':
        return data.topLocations;
      case 'gender':
        return data.genderDistribution;
    }
  };

  const getTotalUsers = () => {
    switch (activeTab) {
      case 'age':
        return data.ageGroups.reduce((sum, group) => sum + group.count, 0);
      case 'location':
        return data.topLocations.reduce((sum, loc) => sum + loc.count, 0);
      case 'gender':
        return data.genderDistribution.reduce((sum, gender) => sum + gender.count, 0);
    }
  };

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FiUsers className="w-5 h-5 text-white" />
        <h3 className="text-lg font-semibold text-white">User Demographics</h3>
        {timeBarAnalytics && (
          <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full">
            TimeBar Data
          </span>
        )}
      </div>

      {/* Summary Stats */}
      <div className="mb-6 p-4 bg-white/5 rounded-lg">
        <div className="text-sm text-gray-400 mb-2">Total Users Analyzed</div>
        <div className="text-2xl font-bold text-white">{getTotalUsers()}</div>
        <div className="text-xs text-gray-500 mt-1">
          Users without data are classified as "Not Specified"
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-white/5 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('age')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'age'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Age Groups
        </button>
        <button
          onClick={() => setActiveTab('location')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'location'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          <FiMapPin className="inline w-4 h-4 mr-1" />
          Locations
        </button>
        <button
          onClick={() => setActiveTab('gender')}
          className={`flex-1 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'gender'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Gender
        </button>
      </div>

      {/* Chart */}
      <div className="h-64 mb-6">
        <Doughnut data={getChartData()} options={chartOptions} />
      </div>

      {/* Data Table */}
      <div className="space-y-2">
        {getCurrentData()?.map((item, index) => (
          <div key={index} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
            <div className="flex items-center gap-3">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ 
                  backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'][index % 8]
                }}
              />
              <span className="text-white font-medium">
                {item.range || item.location || item.gender}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-gray-400 font-medium">{item.count} users</span>
              <span className="text-sm text-gray-500 bg-white/10 px-2 py-1 rounded">
                {item.percentage}%
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Info Note */}
      <div className="mt-6 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
        <div className="text-sm text-blue-300">
          <strong>Note:</strong> Users who haven't provided their information are counted as "Not Specified" to ensure complete data representation.
        </div>
      </div>
    </div>
  );
} 