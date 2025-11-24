'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { getChartDataWith5PercentRule, FilterTypeInfo } from '@/lib/utils/locationChartUtils';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface LocationData {
  index?: number;        // Index from poll's location filter array
  country: string;
  count: number;
}

interface IntelligentLocationPieChartProps {
  data: LocationData[];
  className?: string;
  onLocationSelect?: (location: string, index?: number) => void; // Pass index for bar chart correlation
  filterTypeInfo?: FilterTypeInfo; // New prop for filter type information
  isAdmin?: boolean; // New prop to control admin-only warnings
}

/**
 * Intelligent Location Pie Chart
 * 
 * Dynamically adjusts the number of locations shown to ensure "Others" 
 * category is always less than the specified percentage (default 10%).
 * 
 * NEW: Supports dynamic filtering based on default filter type:
 * - Country filters: Shows countries
 * - Continent filters: Shows continents  
 * - State filters: Shows states for target country, countries for others
 */
export default function IntelligentLocationPieChart({
  data = [],
  className = "",
  onLocationSelect,
  filterTypeInfo,
  isAdmin
}: IntelligentLocationPieChartProps) {
  const [isClient, setIsClient] = useState(false);

  // Ensure client-side rendering for Chart.js
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Get dynamic title based on filter type
  const getChartTitle = () => {
    if (!filterTypeInfo) {
      return 'Geographic Distribution';
    }

    switch (filterTypeInfo.type) {
      case 'country':
        return `Geographic Distribution by Country`;
      case 'continent':
        return `Geographic Distribution by Continent`;
      case 'state':
        return `Geographic Distribution by State/Country`;
      default:
        return 'Geographic Distribution';
    }
  };

  // Process and optimize location data with strict 5% rule enforcement
  const chartData = useMemo(() => {
    if (!data || data.length === 0) {
      return null;
    }
    
    // Calculate total votes
    const totalVotes = data.reduce((sum, loc) => sum + loc.count, 0);
    
    // If no votes, return null
    if (totalVotes === 0) {
      return null;
    }

    console.log('🔍 IntelligentLocationPieChart: Processing data:', {
      dataLength: data.length,
      totalVotes,
      filterType: filterTypeInfo?.type || 'default',
      sampleLocations: data.slice(0, 3).map(l => `${l.country}: ${l.count}`)
    });
    
    // Color palette for locations
    const colors = [
      { bg: 'rgba(59, 130, 246, 0.8)', border: 'rgba(59, 130, 246, 1)' },    // Blue
      { bg: 'rgba(16, 185, 129, 0.8)', border: 'rgba(16, 185, 129, 1)' },    // Green
      { bg: 'rgba(245, 158, 11, 0.8)', border: 'rgba(245, 158, 11, 1)' },    // Amber
      { bg: 'rgba(239, 68, 68, 0.8)', border: 'rgba(239, 68, 68, 1)' },      // Red
      { bg: 'rgba(139, 92, 246, 0.8)', border: 'rgba(139, 92, 246, 1)' },    // Purple
      { bg: 'rgba(236, 72, 153, 0.8)', border: 'rgba(236, 72, 153, 1)' },    // Pink
      { bg: 'rgba(6, 182, 212, 0.8)', border: 'rgba(6, 182, 212, 1)' },      // Cyan
      { bg: 'rgba(34, 197, 94, 0.8)', border: 'rgba(34, 197, 94, 1)' },      // Emerald
      { bg: 'rgba(251, 146, 60, 0.8)', border: 'rgba(251, 146, 60, 1)' },    // Orange
      { bg: 'rgba(168, 85, 247, 0.8)', border: 'rgba(168, 85, 247, 1)' },    // Violet
      { bg: 'rgba(14, 165, 233, 0.8)', border: 'rgba(14, 165, 233, 1)' },    // Sky
      { bg: 'rgba(132, 204, 22, 0.8)', border: 'rgba(132, 204, 22, 1)' },    // Lime
      { bg: 'rgba(244, 63, 94, 0.8)', border: 'rgba(244, 63, 94, 1)' },      // Rose
      { bg: 'rgba(20, 184, 166, 0.8)', border: 'rgba(20, 184, 166, 1)' },    // Teal
      { bg: 'rgba(99, 102, 241, 0.8)', border: 'rgba(99, 102, 241, 1)' }     // Indigo
    ];
    
    // Use the utility function to ensure strict 5% rule compliance
    return getChartDataWith5PercentRule(data, totalVotes, colors);
  }, [data, filterTypeInfo]);

  // Chart options
  const options: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // Hide the legend
        position: 'bottom' as const,
        labels: {
          color: '#E5E7EB',
          font: {
            size: 12
          },
          padding: 15,
          usePointStyle: true,
          pointStyle: 'circle'
        }
      },
      tooltip: {
        backgroundColor: 'rgba(17, 24, 39, 0.95)',
        titleColor: '#F9FAFB',
        bodyColor: '#E5E7EB',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function(context) {
            const label = context.label || '';
            const value = context.parsed || 0;
            const total = chartData?.metadata.totalVotes || 0;
            const percentage = total > 0 ? Math.round((value / total) * 10000) / 100 : 0;
            
            return `${label}: ${value.toLocaleString()} votes (${percentage}%)`;
          }
        }
      }
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000
    },
    elements: {
      arc: {
        borderAlign: 'center'
      }
    }
  };

  // Render loading or empty state
  if (!isClient) {
    return (
      <div className={`bg-black/30 border border-gray-500/20 rounded p-4 ${className}`}>
        <div className="h-48 flex items-center justify-center">
          <div className="text-gray-400 text-center">
            <div className="w-12 h-12 border-2 border-gray-600 rounded-full mx-auto mb-2"></div>
            <p className="text-sm">Loading chart...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!chartData) {
    return (
      <div className={`bg-black/30 border border-gray-500/20 rounded p-4 ${className}`}>
        <div className="h-48 flex items-center justify-center">
          <div className="text-gray-400 text-center">
            <div className="w-12 h-12 border-2 border-gray-600 rounded-full mx-auto mb-2"></div>
            <p className="text-sm">... updating locations ...</p>
          </div>
        </div>
      </div>
    );
  }

  // Warnings for 'Others' category
  const othersPercent = chartData.metadata.othersPercentage;
  const hasOthers = chartData.metadata.hasOthers;
  const enforcedAllLocations = chartData.metadata.enforcedAllLocations;

  return (
    <div className={`bg-black/30 border border-gray-500/20 rounded p-4 ${className} relative`}>
      {/* Pie Chart */}
      <div className="h-48 relative">
        <Pie data={chartData} options={options} />
        {hasOthers && isAdmin && (
          <div className="absolute top-2 left-2 right-2 z-10">
            <div className={`text-xs font-semibold px-2 py-1 rounded shadow-lg ${othersPercent > 5 ? 'bg-red-700 text-white' : 'bg-yellow-400 text-black'}`}
                 title={othersPercent > 5 ? 'Critical: Others > 5%. Data quality issue.' : 'Others present. Lower is better for accuracy.'}>
              {othersPercent > 5
                ? `CRITICAL: "Others" is ${othersPercent.toFixed(2)}% of votes! Data quality issue. Please review location mapping.`
                : `Warning: "Others" is ${othersPercent.toFixed(2)}% of votes. Lower is better for accuracy.`}
            </div>
          </div>
        )}
        {othersPercent > 5 && isAdmin && (
          <div className="absolute inset-0 bg-red-900/60 flex items-center justify-center z-20 rounded">
            <span className="text-white font-bold text-lg">Data Quality Issue: "Others" exceeds 5%!</span>
          </div>
        )}
      </div>
    </div>
  );
} 