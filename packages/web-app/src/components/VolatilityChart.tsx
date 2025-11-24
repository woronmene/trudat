'use client';

import React from 'react';
import { format } from 'date-fns';

interface VolatilityDataPoint {
  date: string;
  volatilityPercentage: number;
  title: string;
  uniqueVotersOnDate: number;
  totalVotesOnDate: number;
  sentimentChangesCount: number;
}

interface VolatilityChartProps {
  data: VolatilityDataPoint[];
}

export default function VolatilityChart({ data }: VolatilityChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 bg-black/30 border border-blue-500/20 rounded flex items-center justify-center">
        <div className="text-blue-400/60 text-center">
          <p className="text-sm">No volatility data available</p>
        </div>
      </div>
    );
  }

  // Sort data by date
  const sortedData = [...data].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  // Calculate chart dimensions
  const maxVolatility = Math.max(...sortedData.map(d => d.volatilityPercentage));
  const minVolatility = Math.min(...sortedData.map(d => d.volatilityPercentage));
  const volatilityRange = maxVolatility - minVolatility;
  
  const chartHeight = 120;
  const chartWidth = 100;
  const padding = 20;
  const usableHeight = chartHeight - (padding * 2);
  const usableWidth = chartWidth - (padding * 2);

  // Generate SVG path for the line
  const points = sortedData.map((point, index) => {
    const x = padding + (index / (sortedData.length - 1)) * usableWidth;
    const normalizedVolatility = volatilityRange > 0 
      ? (point.volatilityPercentage - minVolatility) / volatilityRange 
      : 0.5;
    const y = chartHeight - padding - (normalizedVolatility * usableHeight);
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="relative">
      {/* Chart Container */}
      <div className="relative h-48 bg-black/30 border border-blue-500/20 rounded p-4">
        <svg 
          width="100%" 
          height="100%" 
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="absolute inset-0"
        >
          {/* Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
            <line
              key={i}
              x1={padding}
              y1={chartHeight - padding - (ratio * usableHeight)}
              x2={chartWidth - padding}
              y2={chartHeight - padding - (ratio * usableHeight)}
              stroke="rgba(59, 130, 246, 0.1)"
              strokeWidth="0.5"
            />
          ))}

          {/* Volatility line */}
          <polyline
            points={points}
            fill="none"
            stroke="rgb(59, 130, 246)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points with tooltips */}
          {sortedData.map((point, index) => {
            const x = padding + (index / (sortedData.length - 1)) * usableWidth;
            const safeVolatility = isNaN(point.volatilityPercentage) || point.volatilityPercentage === null || point.volatilityPercentage === undefined ? 0 : point.volatilityPercentage;
            const normalizedVolatility = volatilityRange > 0 
              ? (safeVolatility - minVolatility) / volatilityRange 
              : 0.5;
            const y = chartHeight - padding - (normalizedVolatility * usableHeight);
            
            return (
              <g key={index}>
                <circle
                  cx={x}
                  cy={y}
                  r="3"
                  fill="rgb(59, 130, 246)"
                  className="cursor-pointer hover:r-4 transition-all duration-200"
                />
                <title>
                  {`${point.title}\nDate: ${format(new Date(point.date), 'MMM dd, yyyy')}\nVolatility: ${point.volatilityPercentage.toFixed(2)}%\nUnique Voters: ${point.uniqueVotersOnDate}\nTotal Votes: ${point.totalVotesOnDate}\nSentiment Changes: ${point.sentimentChangesCount}`}
                </title>
              </g>
            );
          })}
        </svg>

        {/* Y-axis labels */}
        <div className="absolute left-0 top-0 bottom-0 flex flex-col justify-between text-xs text-blue-400/60 py-4">
          <span>{maxVolatility.toFixed(0)}%</span>
          <span>{((maxVolatility + minVolatility) / 2).toFixed(0)}%</span>
          <span>{minVolatility.toFixed(0)}%</span>
        </div>

        {/* X-axis label */}
        <div className="absolute bottom-0 left-0 right-0 text-center text-xs text-blue-400/60 pb-1">
          Time
        </div>
      </div>

      {/* Legend */}
      <div className="mt-2 text-xs text-blue-400/60 text-center">
        Volatility: {minVolatility.toFixed(2)}% - {maxVolatility.toFixed(2)}%
      </div>
    </div>
  );
} 