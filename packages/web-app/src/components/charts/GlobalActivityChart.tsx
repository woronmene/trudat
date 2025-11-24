'use client';

import React from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '@/contexts/ThemeContext';

interface Marker {
  label: string;
  position: number;
  date: Date;
  analytics?: {
    uniqueVoters: number;
    totalVotes: number;
    sentimentChanges: number;
    volatility: number;
  };
  analyticsInsights?: {
    newVotersOnDate: number;
    sentimentShift: string[];
    votingIntensity: number;
    uniqueVotersOnDate?: number;
    volatilityPercentage: number;
    optionBreakdown?: Array<{
      optionId: string;
      uniqueVotes: number;
      percentage: number;
    }>;
    totalVotesOnDate?: number;
    sentimentChangesCount?: number;
  };
}

interface GlobalActivityChartProps {
  markers: Marker[];
}

export default function GlobalActivityChart({ markers }: GlobalActivityChartProps) {
  const { colors } = useTheme();

  // Filter out markers without analytics data and sort by date
  const validMarkers = markers
    .filter(marker => {
      // Check for new data structure first, then fallback to legacy analytics
      const hasNewData = marker.data && marker.data.totalVotes > 0;
      const hasEnhancedData = marker.analyticsInsights && 
        (marker.analyticsInsights.totalVotesOnDate > 0 || marker.analyticsInsights.uniqueVotersOnDate > 0);
      const hasBasicData = marker.analytics && marker.analytics.totalVotes > 0;
      return hasNewData || hasEnhancedData || hasBasicData;
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  if (validMarkers.length === 0) {
    return (
      <div className="flex items-center justify-center h-32" style={{ color: colors.text.secondary }}>
        <p>No activity data available</p>
      </div>
    );
  }

  // Calculate cumulative votes and volatility for each keydate using enhanced data
  const chartData = validMarkers.map((marker, index) => {
    // Use enhanced analytics insights if available, otherwise fallback to basic analytics
    const cumulativeVotes = marker.analyticsInsights?.totalVotesOnDate || marker.analytics?.totalVotes || 0;
    const volatility = marker.analyticsInsights?.volatilityPercentage || marker.analytics?.volatility || 0;
    const uniqueVoters = marker.analyticsInsights?.uniqueVotersOnDate || marker.analytics?.uniqueVoters || 0;
    const sentimentChanges = marker.analyticsInsights?.sentimentChangesCount || marker.analytics?.sentimentChanges || 0;
    
    return {
      date: marker.date,
      label: marker.label,
      cumulativeVotes: isNaN(cumulativeVotes) ? 0 : cumulativeVotes,
      volatility: isNaN(volatility) ? 0 : volatility,
      uniqueVoters: isNaN(uniqueVoters) ? 0 : uniqueVoters,
      sentimentChanges: isNaN(sentimentChanges) ? 0 : sentimentChanges,
      x: index, // Position on x-axis
    };
  });

  // Find max values for scaling with safety checks
  const maxVotesComputed = chartData.length > 0 ? Math.max(...chartData.map(d => d.cumulativeVotes)) : 0;
  const maxVolatilityComputed = chartData.length > 0 ? Math.max(...chartData.map(d => d.volatility)) : 0;
  const maxSentimentComputed = chartData.length > 0 ? Math.max(...chartData.map(d => d.sentimentChanges)) : 0;
  const maxVotes = Math.max(1, isNaN(maxVotesComputed) ? 0 : maxVotesComputed);
  const maxVolatility = Math.max(1, isNaN(maxVolatilityComputed) ? 0 : maxVolatilityComputed);
  const maxSentiment = Math.max(1, isNaN(maxSentimentComputed) ? 0 : maxSentimentComputed);

  // Chart dimensions - responsive with viewBox
  const chartHeight = 250;
  const padding = 20;
  const plotHeight = chartHeight - (padding * 2);

  // Helper function to convert data to SVG coordinates using viewBox
  const getX = (x: number) => {
    const denom = Math.max(1, chartData.length - 1);
    return padding + (x / denom) * (400 - (padding * 2));
  };
  const getVotesY = (votes: number) => {
    const safeVotes = isNaN(votes) || votes === null || votes === undefined ? 0 : votes;
    return padding + plotHeight - (safeVotes / maxVotes) * plotHeight;
  };
  const getVolatilityY = (volatility: number) => {
    const safeVolatility = isNaN(volatility) || volatility === null || volatility === undefined ? 0 : volatility;
    return padding + plotHeight - (safeVolatility / maxVolatility) * plotHeight;
  };
  const getSentimentY = (sentiment: number) => {
    const safeSentiment = isNaN(sentiment) || sentiment === null || sentiment === undefined ? 0 : sentiment;
    return padding + plotHeight - (safeSentiment / maxSentiment) * plotHeight;
  };

  // Create path strings for the lines
  const votesPath = chartData
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.x)} ${getVotesY(d.cumulativeVotes)}`)
    .join(' ');

  const volatilityPath = chartData
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.x)} ${getVolatilityY(d.volatility)}`)
    .join(' ');
  const sentimentPath = chartData
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(d.x)} ${getSentimentY(d.sentimentChanges)}`)
    .join(' ');

  return (
    <div className="w-full">
      {/* SVG Chart */}
      <div className="relative rounded-lg" style={{ backgroundColor: colors.background.secondary, overflow: 'visible' }}>
        <svg width="100%" height={chartHeight} viewBox="0 0 400 250" className="overflow-visible">
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke={colors.ui.border}
                strokeWidth="0.5"
                opacity="0.3"
              />
            </pattern>
          </defs>
          <rect width="400" height="250" fill="url(#grid)" />

          {/* Cumulative Votes Line (Blue) */}
          <path
            d={votesPath}
            fill="none"
            stroke="#3B82F6"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Volatility Line (Red) */}
          <path
            d={volatilityPath}
            fill="none"
            stroke="#EF4444"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Sentiment Changes Line (Orange) */}
          <path
            d={sentimentPath}
            fill="none"
            stroke="#F59E0B"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points for cumulative votes */}
          {chartData.map((d, i) => (
            <g key={`votes-${i}`}>
              <circle
                cx={getX(d.x)}
                cy={getVotesY(d.cumulativeVotes)}
                r="8"
                fill="transparent"
                stroke="transparent"
                className="cursor-pointer"
                onMouseEnter={(e) => {
                  const tooltip = document.getElementById(`tooltip-${i}`);
                  if (tooltip) tooltip.style.opacity = '1';
                }}
                onMouseLeave={(e) => {
                  const tooltip = document.getElementById(`tooltip-${i}`);
                  if (tooltip) tooltip.style.opacity = '0';
                }}
              />
              <circle
                cx={getX(d.x)}
                cy={getVotesY(d.cumulativeVotes)}
                r="3"
                fill="#3B82F6"
                stroke="white"
                strokeWidth="1"
              />
            </g>
          ))}

          {/* Data points for volatility */}
          {chartData.map((d, i) => (
            <g key={`volatility-${i}`}>
              <circle
                cx={getX(d.x)}
                cy={getVolatilityY(d.volatility)}
                r="8"
                fill="transparent"
                stroke="transparent"
                className="cursor-pointer"
                onMouseEnter={(e) => {
                  const tooltip = document.getElementById(`tooltip-${i}`);
                  if (tooltip) tooltip.style.opacity = '1';
                }}
                onMouseLeave={(e) => {
                  const tooltip = document.getElementById(`tooltip-${i}`);
                  if (tooltip) tooltip.style.opacity = '0';
                }}
              />
              <circle
                cx={getX(d.x)}
                cy={getVolatilityY(d.volatility)}
                r="3"
                fill="#EF4444"
                stroke="white"
                strokeWidth="1"
              />
            </g>
          ))}

          {/* Data points for sentiment changes */}
          {chartData.map((d, i) => (
            <g key={`sentiment-${i}`}>
              <circle
                cx={getX(d.x)}
                cy={getSentimentY(d.sentimentChanges)}
                r="8"
                fill="transparent"
                stroke="transparent"
                className="cursor-pointer"
                onMouseEnter={(e) => {
                  const tooltip = document.getElementById(`tooltip-${i}`);
                  if (tooltip) tooltip.style.opacity = '1';
                }}
                onMouseLeave={(e) => {
                  const tooltip = document.getElementById(`tooltip-${i}`);
                  if (tooltip) tooltip.style.opacity = '0';
                }}
              />
              <circle
                cx={getX(d.x)}
                cy={getSentimentY(d.sentimentChanges)}
                r="3"
                fill="#F59E0B"
                stroke="white"
                strokeWidth="1"
              />
            </g>
          ))}
        </svg>

        {/* Interactive tooltips on hover */}
        {chartData.map((d, i) => (
          <div
            key={`tooltip-${i}`}
            id={`tooltip-${i}`}
            className="absolute opacity-0 transition-opacity duration-200 pointer-events-none"
            style={{
              left: `${getX(d.x)}px`,
              top: `${Math.min(getVotesY(d.cumulativeVotes), getVolatilityY(d.volatility)) - 80}px`,
              transform: 'translateX(-50%)',
              zIndex: 999999999,
              position: 'absolute'
            }}
          >
            <div 
              className="px-3 py-2 rounded-lg shadow-lg text-xs whitespace-nowrap border"
              style={{
                backgroundColor: colors.background.card,
                borderColor: colors.ui.border,
                borderWidth: '1px',
                color: colors.text.primary,
                zIndex: 999999999,
                minWidth: '150px',
                position: 'relative'
              }}
            >
              <div className="font-medium">{d.label}: {d.date.toLocaleDateString()}</div>
              <div style={{ color: '#3B82F6' }}>Votes: {d.cumulativeVotes.toLocaleString()}</div>
              <div style={{ color: '#EF4444' }}>Volatility: {d.volatility.toFixed(1)}%</div>
              <div style={{ color: colors.text.secondary }}>Unique: {d.uniqueVoters.toLocaleString()}</div>
              <div style={{ color: '#F59E0B' }}>Sentiment Changes: {d.sentimentChanges.toLocaleString()}</div>
            </div>
          </div>
        ))}

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-2">
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-blue-500"></div>
            <span className="text-xs" style={{ color: colors.text.secondary }}>
              Cumulative Votes
            </span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-red-500"></div>
            <span className="text-xs" style={{ color: colors.text.secondary }}>
              Volatility %
            </span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-amber-500"></div>
            <span className="text-xs" style={{ color: colors.text.secondary }}>
              Sentiment Changes
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
