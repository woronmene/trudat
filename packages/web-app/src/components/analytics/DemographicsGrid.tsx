'use client';

import React, { useState, useEffect } from 'react';
import { Users, MapPin, TrendingUp } from 'lucide-react';

interface DemographicsData {
  genderBreakdown: {
    male: number;
    female: number;
    other: number;
  };
  ageBreakdown: {
    under18: number;
    age18to24: number;
    age25to34: number;
    age35to44: number;
    age45to54: number;
    age55plus: number;
  };
  countryDemographics?: Array<{
    country: string;
    region: string;
    genderBreakdown: {
      male: number;
      female: number;
      other: number;
    };
    ageBreakdown: {
      under18: number;
      age18to24: number;
      age25to34: number;
      age35to44: number;
      age45to54: number;
      age55plus: number;
    };
  }>;
}

interface DemographicsGridProps {
  pollNumber: string;
  isTimeBarFiltered?: boolean;
  selectedDate?: Date;
}

export default function DemographicsGrid({ 
  pollNumber, 
  isTimeBarFiltered = false,
  selectedDate 
}: DemographicsGridProps) {
  const [demographics, setDemographics] = useState<DemographicsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  useEffect(() => {
    fetchDemographics();
  }, [pollNumber, isTimeBarFiltered, selectedDate]);

  const fetchDemographics = async () => {
    try {
      setLoading(true);
      setError(null);

      let url = `/api/analytics/poll/${pollNumber}`;
      
      // If TimeBar is filtered, use the timebar-analytics endpoint with date
      if (isTimeBarFiltered && selectedDate) {
        const dateString = selectedDate.toISOString().split('.')[0] + 'Z';
        url = `/api/polls/${pollNumber}/timebar-analytics?date=${dateString}`;
      }

      console.log('🔍 DemographicsGrid fetching from:', url, {
        isTimeBarFiltered,
        selectedDate: selectedDate?.toISOString()
      });

      const response = await fetch(url);
      
      if (!response.ok) {
        return;
      }

      const data = await response.json();
      
      console.log('🔍 DemographicsGrid received data:', {
        hasData: !!data,
        hasGenderBreakdown: !!data?.genderBreakdown,
        hasAgeBreakdown: !!data?.ageBreakdown,
        genderBreakdown: data?.genderBreakdown,
        ageBreakdown: data?.ageBreakdown
      });
      
      // Check if we have analytics data
      if (!data) {
        throw new Error('No data received from API');
      }
      
      // Use fallback data if breakdowns are missing
      const genderBreakdown = data.genderBreakdown || { male: 0, female: 0, other: 0 };
      const ageBreakdown = data.ageBreakdown || {
        under18: 0, age18to24: 0, age25to34: 0,
        age35to44: 0, age45to54: 0, age55plus: 0
      };
      
      setDemographics({
        genderBreakdown,
        ageBreakdown,
        countryDemographics: data.countries || []
      });
    } catch (error) {
      console.error('Error fetching demographics:', error);
      setError(error instanceof Error ? error.message : 'Failed to load demographics data');
    } finally {
      setLoading(false);
    }
  };

  const getTotalVoters = (breakdown: any) => {
    return Object.values(breakdown).reduce((sum: number, count: any) => sum + (count || 0), 0);
  };

  const getPercentage = (count: number, total: number) => {
    return total > 0 ? ((count / total) * 100).toFixed(1) : '0.0';
  };

  const getAgeGroupLabel = (key: string) => {
    const labels: { [key: string]: string } = {
      under18: 'Under 18',
      age18to24: '18-24',
      age25to34: '25-34',
      age35to44: '35-44',
      age45to54: '45-54',
      age55plus: '55+'
    };
    return labels[key] || key;
  };

  const getGenderLabel = (key: string) => {
    const labels: { [key: string]: string } = {
      male: 'Male',
      female: 'Female',
      other: 'Other'
    };
    return labels[key] || key;
  };

  if (loading) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-500 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
        <div className="text-red-400 text-center">{error}</div>
      </div>
    );
  }

  if (!demographics) {
    return (
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
        <div className="text-gray-400 text-center">No demographics data available</div>
      </div>
    );
  }

  const currentData = selectedCountry && demographics.countryDemographics
    ? demographics.countryDemographics.find(c => c.country === selectedCountry)
    : null;

  const genderData = currentData?.genderBreakdown || demographics.genderBreakdown;
  const ageData = currentData?.ageBreakdown || demographics.ageBreakdown;
  const totalGenderVoters = getTotalVoters(genderData);
  const totalAgeVoters = getTotalVoters(ageData);

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-semibold text-white">
            Demographics Breakdown
            {selectedCountry && (
              <span className="text-sm text-gray-400 ml-2">
                ({selectedCountry})
              </span>
            )}
          </h3>
        </div>
        
        {isTimeBarFiltered && (
          <div className="flex items-center gap-1 text-xs text-yellow-400">
            <TrendingUp className="w-3 h-3" />
            <span>Time Filtered</span>
          </div>
        )}
      </div>

      {/* Country Selector */}
      {demographics.countryDemographics && demographics.countryDemographics.length > 0 && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            <MapPin className="w-4 h-4 inline mr-1" />
            Filter by Country
          </label>
          <select
            value={selectedCountry || ''}
            onChange={(e) => setSelectedCountry(e.target.value || null)}
            className="w-full bg-[#2A2A2A] border border-[#444444] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="">Global Overview</option>
            {demographics.countryDemographics.map((country) => (
              <option key={country.country} value={country.country}>
                {country.country} ({country.region})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Gender Breakdown */}
      <div className="mb-6">
        <h4 className="text-md font-medium text-gray-300 mb-3">Gender Distribution</h4>
        <div className="space-y-2">
          {Object.entries(genderData).map(([gender, count]) => (
            <div key={gender} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${
                  gender === 'male' ? 'bg-blue-500' : 
                  gender === 'female' ? 'bg-pink-500' : 'bg-purple-500'
                }`}></div>
                <span className="text-sm text-gray-300">
                  {getGenderLabel(gender)}
                </span>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-white">{count}</div>
                <div className="text-xs text-gray-400">
                  {getPercentage(count as number, totalGenderVoters)}%
                </div>
              </div>
            </div>
          ))}
          <div className="pt-2 border-t border-[#333333]">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Total:</span>
              <span className="text-white font-medium">{totalGenderVoters}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Age Breakdown */}
      <div>
        <h4 className="text-md font-medium text-gray-300 mb-3">Age Distribution</h4>
        <div className="space-y-2">
          {Object.entries(ageData).map(([ageGroup, count]) => (
            <div key={ageGroup} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-sm text-gray-300">
                  {getAgeGroupLabel(ageGroup)}
                </span>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-white">{count}</div>
                <div className="text-xs text-gray-400">
                  {getPercentage(count as number, totalAgeVoters)}%
                </div>
              </div>
            </div>
          ))}
          <div className="pt-2 border-t border-[#333333]">
            <div className="flex justify-between text-sm">
              <span className="text-gray-400">Total:</span>
              <span className="text-white font-medium">{totalAgeVoters}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Reset Button */}
      {selectedCountry && (
        <div className="mt-4 pt-4 border-t border-[#333333]">
          <button
            onClick={() => setSelectedCountry(null)}
            className="w-full bg-[#2A2A2A] hover:bg-[#3A3A3A] border border-[#444444] rounded-lg px-3 py-2 text-sm text-gray-300 hover:text-white transition-colors"
          >
            Reset to Global View
          </button>
        </div>
      )}
    </div>
  );
} 