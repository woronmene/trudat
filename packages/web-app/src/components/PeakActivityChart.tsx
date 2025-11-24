'use client';

import React from 'react';

interface PeakActivityData {
  hour: number;
  count: number;
}

interface PeakActivityChartProps {
  data?: PeakActivityData[];
}

export default function PeakActivityChart({ data }: PeakActivityChartProps) {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 bg-black/30 border border-blue-500/20 rounded flex items-center justify-center">
        <div className="text-blue-400/60 text-center">
          <p className="text-sm">No peak activity data available</p>
        </div>
      </div>
    );
  }

  // Sort by hour and get top 8 hours
  const sortedData = [...data]
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const maxCount = Math.max(...sortedData.map(d => d.count));

  return (
    <div className="h-48 bg-black/30 border border-blue-500/20 rounded p-4">
      <div className="flex items-end justify-between h-full space-x-1">
        {sortedData.map((item, index) => {
          const height = maxCount > 0 ? (item.count / maxCount) * 100 : 0;
          const hourLabel = item.hour === 0 ? '12 AM' : 
                           item.hour === 12 ? '12 PM' : 
                           item.hour > 12 ? `${item.hour - 12} PM` : 
                           `${item.hour} AM`;
          
          return (
            <div key={index} className="flex flex-col items-center flex-1">
              {/* Bar */}
              <div 
                className="w-full bg-gradient-to-t from-blue-500/60 to-blue-400/30 rounded-t transition-all duration-300 hover:from-blue-400/80 hover:to-blue-300/50"
                style={{ height: `${height}%` }}
                title={`${hourLabel}: ${item.count} votes`}
              />
              
              {/* Hour label */}
              <div className="text-xs text-blue-400/60 mt-1 text-center">
                {hourLabel}
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Peak indicator */}
      {sortedData.length > 0 && (
        <div className="mt-2 text-center">
          <div className="text-xs text-blue-400/60">
            Peak: {sortedData[0].hour === 0 ? '12 AM' : 
                   sortedData[0].hour === 12 ? '12 PM' : 
                   sortedData[0].hour > 12 ? `${sortedData[0].hour - 12} PM` : 
                   `${sortedData[0].hour} AM`} ({sortedData[0].count} votes)
          </div>
        </div>
      )}
    </div>
  );
} 