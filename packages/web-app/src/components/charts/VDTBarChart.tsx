'use client';

import React from 'react';
import { useTheme } from '@/contexts/ThemeContext';

interface VDTBarChartProps {
  data: {
    labels: string[];
    data: number[];
    backgroundColor: string[];
  };
  totalVotes: number;
}

const VDTBarChart: React.FC<VDTBarChartProps> = ({ 
  data, 
  totalVotes
}) => {
  const { colors } = useTheme();
  
  // Chart data received

  // Early return if no data
  if (!data || !data.labels || data.labels.length === 0 || !data.data || data.data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <p style={{ color: colors.text.secondary }}>No data available</p>
      </div>
    );
  }

  const maxValue = Math.max(...data.data);
  
  // Apply scaling rule: Always keep highest option at 90% of chart width
  const calculateOptimalScale = (maxVal: number): number => {
    // Always use current data's maximum value to ensure highest option is at 90% of chart width
    if (maxVal > 0) {
      // Calculate scale so that current max value uses 90% of chart width
      const scaleFor90Percent = maxVal / 0.9;
      
      // Round to nearest 10, 100, 1000, or 10000 based on magnitude
      if (scaleFor90Percent < 100) {
        return Math.ceil(scaleFor90Percent / 10) * 10;
      } else if (scaleFor90Percent < 9900) {
        return Math.ceil(scaleFor90Percent / 100) * 100;
      } else if (scaleFor90Percent < 999000) {
        return Math.ceil(scaleFor90Percent / 1000) * 1000;
      } else {
        return Math.ceil(scaleFor90Percent / 10000) * 10000;
      }
    }
    
    // Fallback for zero values
    return 10;
  };
  
  const chartScale = calculateOptimalScale(maxValue);
  
  const barHeight = 12; // Fixed small bar height
  const rowHeight = 80; // Increased row height to prevent overlapping
  const textHeight = 20; // Increased text height for better readability
  const barSpacing = 8; // Increased spacing between text and bar

  return (
    <div className="w-full h-full flex flex-col justify-start space-y-1">
      {data.labels.map((label, index) => {
        const value = data.data[index];
        const percentage = chartScale > 0 ? (value / chartScale) * 100 : 0;
        const barWidth = `${percentage}%`;
        
        return (
          <div 
            key={index} 
            className="flex flex-col justify-center min-h-0"
            style={{ 
              height: rowHeight,
              paddingTop: (rowHeight - textHeight - barHeight - barSpacing) / 2,
              paddingBottom: (rowHeight - textHeight - barHeight - barSpacing) / 2
            }}
          >
            {/* Option text - left aligned */}
            <div 
              className="text-sm font-medium mb-2 truncate" 
              style={{ 
                color: colors.text.primary, 
                height: textHeight,
                lineHeight: `${textHeight}px`,
                maxWidth: '100%'
              }}
              title={label.length > 25 ? label : undefined}
            >
              {label}
            </div>
            
            {/* Bar container */}
            <div className="relative w-full" style={{ height: barHeight }}>
              {/* Background bar */}
              <div 
                className="w-full rounded"
                style={{ 
                  height: barHeight,
                  backgroundColor: colors.ui.border + '20'
                }}
              />
              
              {/* Actual bar */}
              <div 
                className="absolute top-0 left-0 rounded"
                style={{ 
                  width: barWidth,
                  height: barHeight,
                  backgroundColor: data.backgroundColor[index] || colors.brand.primary,
                  minWidth: value > 0 ? '4px' : '0px' // Ensure minimum visibility for small values
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default VDTBarChart;
