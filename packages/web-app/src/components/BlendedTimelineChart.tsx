'use client';

import React from 'react';
import { format } from 'date-fns';

interface TimelineDataPoint {
  date: Date;
  volatilityPercentage: number;
  uniqueVoters: number;
  totalVotes: number;
  eventTitle: string;
}

interface BlendedTimelineChartProps {
  data: TimelineDataPoint[];
  title?: string;
}

export default function BlendedTimelineChart({ data, title = "Vote Timeline Analysis" }: BlendedTimelineChartProps) {
  console.log('🔍 BlendedTimelineChart received data:', {
    hasData: !!data,
    dataLength: data?.length || 0,
    sampleData: data?.slice(0, 2) || []
  });
  
  // Early return if no data
  if (!data || data.length === 0) {
    return (
      <div className="relative h-64 bg-black/30 border border-gray-500/20 rounded p-4 flex items-center justify-center">
        <div className="text-gray-400 text-center">
          <div className="text-sm">No timeline data available</div>
          <div className="text-xs mt-1">Timeline data will appear here when available</div>
        </div>
      </div>
    );
  }

  // Sort data by date
  const sortedData = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Calculate min/max values for scaling
  const volatilityValues = sortedData.map(d => d.volatilityPercentage);
  const uniqueVotersValues = sortedData.map(d => d.uniqueVoters);
  
  const minVolatility = Math.min(...volatilityValues);
  const maxVolatility = Math.max(...volatilityValues);
  const minUniqueVoters = Math.min(...uniqueVotersValues);
  const maxUniqueVoters = Math.max(...uniqueVotersValues);
  
  const volatilityRange = maxVolatility - minVolatility;
  const uniqueVotersRange = maxUniqueVoters - minUniqueVoters;
  
  const chartHeight = 200;
  const chartWidth = 600;
  const padding = 10;
  const usableHeight = chartHeight - (padding * 2);
  const usableWidth = chartWidth - (padding * 2);

  // Safe function to calculate x position
  const getXPosition = (index: number): number => {
    if (sortedData.length <= 1) {
      // If only one data point, center it
      return padding + usableWidth / 2;
    }
    // Normal calculation for multiple points
    return padding + (index / (sortedData.length - 1)) * usableWidth;
  };

  // Generate SVG paths for both lines
  const volatilityPoints = sortedData.map((point, index) => {
    const x = getXPosition(index);
    const normalizedVolatility = volatilityRange > 0 
      ? (point.volatilityPercentage - minVolatility) / volatilityRange 
      : 0.5;
    const y = chartHeight - padding - (normalizedVolatility * usableHeight);
    
    // Ensure no NaN values
    const safeX = isNaN(x) ? padding : x;
    const safeY = isNaN(y) ? chartHeight / 2 : y;
    
    return `${safeX},${safeY}`;
  }).join(' ');

  const uniqueVotersPoints = sortedData.map((point, index) => {
    const x = getXPosition(index);
    const normalizedUniqueVoters = uniqueVotersRange > 0 
      ? (point.uniqueVoters - minUniqueVoters) / uniqueVotersRange 
      : 0.5;
    const y = chartHeight - padding - (normalizedUniqueVoters * usableHeight);
    
    // Ensure no NaN values
    const safeX = isNaN(x) ? padding : x;
    const safeY = isNaN(y) ? chartHeight / 2 : y;
    
    return `${safeX},${safeY}`;
  }).join(' ');

  return (
    <div className="relative">
      {/* Chart Container */}
      <div className="relative h-64 bg-black/30 border border-gray-500/20 rounded p-0 w-full min-w-full">
        <svg 
          width="100%" 
          height="100%" 
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="absolute inset-0"
          preserveAspectRatio="xMidYMid meet"
          style={{ minWidth: '100%' }}
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <line
              key={i}
              x1={padding}
              y1={chartHeight - padding - (ratio * usableHeight)}
              x2={chartWidth - padding}
              y2={chartHeight - padding - (ratio * usableHeight)}
              stroke="rgba(156, 163, 175, 0.1)"
              strokeWidth="0.5"
            />
          ))}

          {/* Only render lines if we have more than one data point */}
          {sortedData.length > 1 && (
            <>
              {/* Volatility line (Blue) */}
              <polyline
                points={volatilityPoints}
                fill="none"
                stroke="rgb(59, 130, 246)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.8"
              />

              {/* Unique Voters line (Green) */}
              <polyline
                points={uniqueVotersPoints}
                fill="none"
                stroke="rgb(34, 197, 94)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.8"
              />
            </>
          )}

          {/* Data points with tooltips */}
          {sortedData.map((point, index) => {
            const x = getXPosition(index);
            
            // Volatility point
            const normalizedVolatility = volatilityRange > 0 
              ? (point.volatilityPercentage - minVolatility) / volatilityRange 
              : 0.5;
            const volatilityY = chartHeight - padding - (normalizedVolatility * usableHeight);
            
            // Unique Voters point
            const normalizedUniqueVoters = uniqueVotersRange > 0 
              ? (point.uniqueVoters - minUniqueVoters) / uniqueVotersRange 
              : 0.5;
            const uniqueVotersY = chartHeight - padding - (normalizedUniqueVoters * usableHeight);
            
            // Ensure no NaN values for coordinates
            const safeX = isNaN(x) ? padding + usableWidth / 2 : x;
            const safeVolatilityY = isNaN(volatilityY) ? chartHeight / 2 : volatilityY;
            const safeUniqueVotersY = isNaN(uniqueVotersY) ? chartHeight / 2 : uniqueVotersY;
            
            return (
              <g key={index}>
                {/* Volatility point */}
                <circle
                  cx={safeX}
                  cy={safeVolatilityY}
                  r="3"
                  fill="rgb(59, 130, 246)"
                  className="cursor-pointer hover:r-4 transition-all duration-200"
                />
                {/* Unique Voters point */}
                <circle
                  cx={safeX}
                  cy={safeUniqueVotersY}
                  r="3"
                  fill="rgb(34, 197, 94)"
                  className="cursor-pointer hover:r-4 transition-all duration-200"
                />
                <title>
                  {`${point.eventTitle}\nDate: ${format(point.date, 'MMM dd, yyyy')}\nVolatility: ${(Number(point.volatilityPercentage) || 0).toFixed(1)}%\nUnique Voters: ${(Number(point.uniqueVoters) || 0).toLocaleString()}\nTotal Votes: ${(Number(point.totalVotes) || 0).toLocaleString()}`}
                </title>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-3 flex justify-center space-x-6">
        <div className="flex items-center text-xs text-gray-400">
          <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
          <span>Volatility %</span>
        </div>
        <div className="flex items-center text-xs text-gray-400">
          <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
          <span>Unique Voters</span>
        </div>
      </div>
    </div>
  );
} 