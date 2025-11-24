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
import { useTheme } from '@/contexts/ThemeContext';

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
  country: string;
  count: number;
}

interface GeographicDistributionPieChartProps {
  data: LocationData[];
  className?: string;
}

/**
 * Geographic Distribution Pie Chart
 * 
 * Shows cumulative total to date of all unfiltered votes and sentiments by location.
 * Each pie chart section depicts the cumulative total for that location.
 */
export default function GeographicDistributionPieChart({
  data = [],
  className = ""
}: GeographicDistributionPieChartProps) {
  const { colors } = useTheme();
  const [isClient, setIsClient] = useState(false);

  // Ensure client-side rendering for Chart.js
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Process location data for pie chart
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

    // Sort data by count (descending)
    const sortedData = [...data].sort((a, b) => b.count - a.count);
    
    // Show all valid locations including "Others" for unknown GPS coordinates
    const validLocations = sortedData.filter(loc => 
      loc.country && 
      loc.country.trim() !== '' &&
      loc.country.toLowerCase() !== 'null' &&
      loc.country.toLowerCase() !== 'undefined'
    );
    
    // Calculate Others percentage for admin monitoring
    const othersLocation = validLocations.find(loc => loc.country === 'Others');
    const othersCount = othersLocation?.count || 0;
    const othersPercentage = totalVotes > 0 ? (othersCount / totalVotes) * 100 : 0;
    
    // Admin monitoring: Flag when Others exceeds 3% (no vote alteration)
    if (othersPercentage > 3) {
      console.log('🔍 ADMIN MONITORING: TPVRealtimeIndexer expansion needed:', {
        pollNumber: 'Current poll',
        othersCount: othersCount,
        othersPercentage: othersPercentage.toFixed(2),
        recommendation: 'Consider adding more country boundaries to TPVRealtimeIndexer',
        action: 'No votes altered - admin flag only'
      });
    }
    
    // Use all valid locations as-is (no vote redistribution)
    const processedLocations = [...validLocations];
    
    console.log('🔍 GeographicDistributionPieChart: Processing data:', {
      dataLength: data.length,
      validLocationsCount: validLocations.length,
      othersCount: othersCount,
      othersPercentage: othersPercentage.toFixed(2),
      totalVotes,
      sampleLocations: processedLocations.slice(0, 3).map(l => `${l.country}: ${l.count}`)
    });
    
    // Prepare chart data - show all processed locations
    const labels = processedLocations.map(loc => loc.country);
    const counts = processedLocations.map(loc => loc.count);
    
    // Color palette for locations
    const colorPalette = [
      { bg: 'rgba(59, 130, 246, 0.8)', border: 'rgba(59, 130, 246, 1)' },    // Blue
      { bg: 'rgba(16, 185, 129, 0.8)', border: 'rgba(16, 185, 129, 1)' },    // Green
      { bg: 'rgba(245, 158, 11, 0.8)', border: 'rgba(245, 158, 11, 1)' },    // Amber
      { bg: 'rgba(239, 68, 68, 0.8)', border: 'rgba(239, 68, 68, 1)' },      // Red
      { bg: 'rgba(139, 92, 246, 0.8)', border: 'rgba(139, 92, 246, 1)' },    // Purple
      { bg: 'rgba(236, 72, 153, 0.8)', border: 'rgba(236, 72, 153, 1)' },    // Pink
      { bg: 'rgba(6, 182, 212, 0.8)', border: 'rgba(6, 182, 212, 1)' },      // Cyan
      { bg: 'rgba(34, 197, 94, 0.8)', border: 'rgba(34, 197, 94, 1)' },      // Emerald
      { bg: 'rgba(251, 146, 60, 0.8)', border: 'rgba(251, 146, 60, 1)' }     // Orange
    ];
    
    const backgroundColors = labels.map((_, index) => colorPalette[index % colorPalette.length].bg);
    const borderColors = labels.map((_, index) => colorPalette[index % colorPalette.length].border);
    
    return {
      labels,
      datasets: [{
        data: counts,
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 2,
        hoverBackgroundColor: backgroundColors.map(color => color.replace('0.8', '1')),
        hoverBorderColor: borderColors,
        hoverBorderWidth: 3
      }],
      metadata: {
        totalVotes,
        knownLocations: validLocations.length,
        gpsIdentificationSystem: true
      }
    };
  }, [data]);

  // Chart options
  const options: ChartOptions<'pie'> = {
    responsive: true,
    maintainAspectRatio: false,
    layout: {
      padding: 0
    },
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: colors.background.card,
        titleColor: colors.text.primary,
        bodyColor: colors.text.secondary,
        borderColor: colors.ui.border,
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
    },
    cutout: 0,
    radius: '95%'
  };

  // Render loading or empty state
  if (!isClient) {
    return (
      <div className={`rounded-lg p-4 ${className}`} style={{ backgroundColor: colors.background.secondary }}>
        <div className="h-48 flex items-center justify-center">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            <div className="w-12 h-12 border-2 rounded-full mx-auto mb-2 animate-spin" style={{ borderColor: colors.brand.primary, borderTopColor: 'transparent' }}></div>
            <p className="text-sm">Loading chart...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!chartData) {
    return (
      <div className={`rounded-lg p-4 ${className}`} style={{ backgroundColor: colors.background.secondary }}>
        <div className="h-48 flex items-center justify-center">
          <div className="text-center" style={{ color: colors.text.secondary }}>
            <div className="w-12 h-12 border-2 rounded-full mx-auto mb-2 animate-spin" style={{ borderColor: colors.ui.border, borderTopColor: 'transparent' }}></div>
            <p className="text-sm">Loading chart...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {/* Pie Chart */}
      <div className="relative rounded-lg flex items-center justify-center" style={{ backgroundColor: colors.background.secondary, overflow: 'visible', height: 'clamp(200px, 17.125rem, 274px)' }}>
        <div style={{ height: 'clamp(180px, 15.625rem, 250px)', padding: '0' }} className="relative">
          <Pie data={chartData} options={options} />
        </div>
      </div>
    </div>
  );
}
