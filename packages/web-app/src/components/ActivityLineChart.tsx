'use client';

import React, { useState } from 'react';

interface ActivityDataPoint {
  date: string;
  totalVotes: number;
  volatility: number;
}

interface TimeBarMarker {
  label: string;
  position: number;
  date: Date;
  tooltip?: string;
  eventType?: string;
  analytics?: any;
  filterType?: string;
  filterInfo?: string;
}

interface ActivityLineChartProps {
  data?: ActivityDataPoint[];
  markers?: TimeBarMarker[]; // TimeBar markers for date-based charting
}

export default function ActivityLineChart({ data, markers }: ActivityLineChartProps) {
  const [hoveredPoint, setHoveredPoint] = useState<{ x: number; y: number; data: ActivityDataPoint; type: 'votes' | 'volatility' } | null>(null);



  // If we have markers, use them to create a date-based chart
  // Otherwise, fall back to the original data-based chart
  const chartData = markers && markers.length > 0 ? 
    markers.map(marker => ({
      date: marker.date.toISOString().split('T')[0],
      totalVotes: isNaN(marker.analytics?.totalVotes) || marker.analytics?.totalVotes === null || marker.analytics?.totalVotes === undefined ? 0 : marker.analytics?.totalVotes,
      volatility: isNaN(marker.analytics?.volatility) || marker.analytics?.volatility === null || marker.analytics?.volatility === undefined ? 0 : marker.analytics?.volatility
    })) : 
    (data || []).map(d => ({
      ...d,
      totalVotes: isNaN(d.totalVotes) || d.totalVotes === null || d.totalVotes === undefined ? 0 : d.totalVotes,
      volatility: isNaN(d.volatility) || d.volatility === null || d.volatility === undefined ? 0 : d.volatility
    }));

  if (!chartData || chartData.length === 0) {
    return (
      <div className="h-64 bg-gray-900 border border-gray-600 rounded flex items-center justify-center">
        <div className="text-gray-400 text-center">
          <p className="text-sm">No activity data available</p>
          {markers && markers.length === 0 && (
            <p className="text-xs mt-1">No TimeBar markers found</p>
          )}
        </div>
      </div>
    );
  }

  // Calculate scales for the chart
  const maxVotesRaw = chartData.length > 0 ? Math.max(...chartData.map(d => d.totalVotes)) : 0;
  const maxVolatilityRaw = chartData.length > 0 ? Math.max(...chartData.map(d => d.volatility)) : 0;
  const maxVotes = Math.max(1, isNaN(maxVotesRaw) ? 0 : maxVotesRaw);
  const maxVolatility = Math.max(1, isNaN(maxVolatilityRaw) ? 0 : maxVolatilityRaw);
  const chartHeight = 160;
  const chartWidth = 400;

  // Create SVG path for Total Votes line
  const votesPath = chartData.map((point, index) => {
    const denom = Math.max(1, chartData.length - 1);
    const x = (index / denom) * chartWidth;
    const safeTotalVotes = isNaN(point.totalVotes) || point.totalVotes === null || point.totalVotes === undefined ? 0 : point.totalVotes;
    const y = chartHeight - (safeTotalVotes / maxVotes) * chartHeight;
    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  // Create SVG path for Volatility line
  const volatilityPath = chartData.map((point, index) => {
    const denom = Math.max(1, chartData.length - 1);
    const x = (index / denom) * chartWidth;
    const safeVolatility = isNaN(point.volatility) || point.volatility === null || point.volatility === undefined ? 0 : point.volatility;
    const y = chartHeight - (safeVolatility / maxVolatility) * chartHeight;
    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="h-64 bg-gray-900 border border-gray-600 rounded p-4 relative">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-blue-400"></div>
            <span className="text-xs text-blue-400">Total Votes</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-red-400"></div>
            <span className="text-xs text-red-400">Volatility</span>
          </div>
        </div>
        <div className="text-xs text-gray-400">
          {chartData.length} data points
          {markers && markers.length > 0 && (
            <span className="ml-1">(TimeBar-based)</span>
          )}
        </div>
      </div>
      
      <svg width="100%" height={chartHeight} className="overflow-visible border border-gray-500">
        {/* Grid lines */}
        <defs>
          <pattern id="grid" width="50" height="30" patternUnits="userSpaceOnUse">
            <path d="M 50 0 L 0 0 0 30" fill="none" stroke="#374151" strokeWidth="0.5" opacity="0.3"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="#1f2937" />
        <rect width="100%" height="100%" fill="url(#grid)" />
        
        {/* Total Votes line */}
        <path
          d={votesPath}
          stroke="#60A5FA"
          strokeWidth="3"
          fill="none"
          className="drop-shadow-sm"
        />
        
        {/* Volatility line */}
        <path
          d={volatilityPath}
          stroke="#F87171"
          strokeWidth="3"
          fill="none"
          className="drop-shadow-sm"
        />
        
        {/* Data points for Total Votes */}
        {chartData.map((point, index) => {
          const denom = Math.max(1, chartData.length - 1);
          const x = (index / denom) * chartWidth;
          const safeTotalVotes = isNaN(point.totalVotes) || point.totalVotes === null || point.totalVotes === undefined ? 0 : point.totalVotes;
          const y = chartHeight - (safeTotalVotes / maxVotes) * chartHeight;
          return (
            <circle
              key={`votes-${index}`}
              cx={x}
              cy={y}
              r="3"
              fill="#60A5FA"
              stroke="#ffffff"
              strokeWidth="1"
              className="hover:r-4 transition-all cursor-pointer"
              onMouseEnter={() => setHoveredPoint({ x, y, data: point, type: 'votes' })}
              onMouseLeave={() => setHoveredPoint(null)}
            />
          );
        })}
        
        {/* Data points for Volatility */}
        {chartData.map((point, index) => {
          const denom = Math.max(1, chartData.length - 1);
          const x = (index / denom) * chartWidth;
          const safeVolatility = isNaN(point.volatility) || point.volatility === null || point.volatility === undefined ? 0 : point.volatility;
          const y = chartHeight - (safeVolatility / maxVolatility) * chartHeight;
          return (
            <circle
              key={`volatility-${index}`}
              cx={x}
              cy={y}
              r="3"
              fill="#F87171"
              stroke="#ffffff"
              strokeWidth="1"
              className="hover:r-4 transition-all cursor-pointer"
              onMouseEnter={() => setHoveredPoint({ x, y, data: point, type: 'volatility' })}
              onMouseLeave={() => setHoveredPoint(null)}
            />
          );
        })}
      </svg>
      
      {/* Tooltip */}
      {hoveredPoint && (
        <div 
          className="absolute bg-gray-900 border border-gray-600 rounded-lg p-2 text-xs text-white shadow-lg z-10"
          style={{
            left: `${hoveredPoint.x + 10}px`,
            top: `${hoveredPoint.y - 30}px`,
            transform: 'translateX(-50%)'
          }}
        >
          <div className="font-medium">{formatDate(hoveredPoint.data.date)}</div>
          <div className="text-blue-400">
            Total Votes: {hoveredPoint.data.totalVotes.toLocaleString()}
          </div>
          <div className="text-red-400">
            Volatility: {hoveredPoint.data.volatility.toFixed(2)}
          </div>
        </div>
      )}
      
      {/* Summary stats */}
      <div className="flex justify-between text-xs text-gray-400 mt-2">
        <div>
          <span className="text-blue-400">Max Votes:</span> {maxVotes.toLocaleString()}
        </div>
        <div>
          <span className="text-red-400">Max Volatility:</span> {maxVolatility.toFixed(2)}
        </div>
      </div>
    </div>
  );
} 