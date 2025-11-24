'use client';

import React, { useMemo, useRef, useEffect, useState, useCallback } from 'react';
import { calculateOptimalScale } from '@trudat/shared';
import { useTheme } from '@/contexts/ThemeContext';

interface CustomBarChartProps {
  data: {
    labels: string[];
    data: number[];
    backgroundColor: string[];
    borderColor: string[];
    borderWidth?: number;
  };
  totalVotes: number;
  isFullscreen?: boolean;
  sortBy?: string;
  sortOrder?: string;
  baselineMaxVotes?: number;
}

const CustomBarChart: React.FC<CustomBarChartProps> = ({ 
  data, 
  totalVotes, 
  isFullscreen = false, 
  baselineMaxVotes 
}) => {
  const { colors } = useTheme();
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [showTooltip, setShowTooltip] = useState(false);
  const chartRef = useRef<HTMLDivElement>(null);

  // Memoize expensive calculations - using exact platform scaling rule
  const chartScale = useMemo(() => {
    if (!data || data.data.length === 0) return 100;
    
    const maxDataValue = Math.max(...data.data, 1);
    const calculatedScale = calculateOptimalScale(maxDataValue);
    
    // Use baseline max value for consistent scaling across all key dates ONLY if:
    // 1. baselineMaxVotes is provided AND
    // 2. The data being displayed is close to the baseline (within 20%)
    // This prevents using a scale that's too large for historical data
    const shouldUseBaseline = baselineMaxVotes && 
      maxDataValue >= baselineMaxVotes * 0.8; // Within 20% of baseline
    
    return shouldUseBaseline 
      ? calculateOptimalScale(baselineMaxVotes)
      : calculatedScale;
  }, [data, baselineMaxVotes]);

  // Memoize grid values for exact Chart.js compatibility
  const gridValues = useMemo(() => {
    const baseValues = [
      0,
      Math.round(chartScale * 0.25),
      Math.round(chartScale * 0.5),
      Math.round(chartScale * 0.75),
      chartScale
    ].filter((value, index, array) => array.indexOf(value) === index);

    // Add intermediate values for better scale visibility (matching Chart.js)
    const allValues = [
      0,
      Math.round(chartScale * 0.1),
      Math.round(chartScale * 0.2),
      Math.round(chartScale * 0.3),
      Math.round(chartScale * 0.4),
      Math.round(chartScale * 0.5),
      Math.round(chartScale * 0.6),
      Math.round(chartScale * 0.7),
      Math.round(chartScale * 0.8),
      Math.round(chartScale * 0.9),
      chartScale
    ].filter((value, index, array) => array.indexOf(value) === index);

    return allValues;
  }, [chartScale]);

  // Memoize chart data processing
  const processedData = useMemo(() => {
    if (!data || data.labels.length === 0) {
      return {
        labels: [],
        values: [],
        colors: [],
        borderColors: []
      };
    }

    return {
      labels: data.labels,
      values: data.data,
      colors: data.backgroundColor,
      borderColors: data.borderColor
    };
  }, [data]);

  // Handle bar hover for tooltips
  const handleBarHover = useCallback((index: number, event: React.MouseEvent) => {
    if (!chartRef.current) return;
    
    const rect = chartRef.current.getBoundingClientRect();
    setTooltipPosition({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    });
    setHoveredBar(index);
    setShowTooltip(true);
  }, []);

  const handleBarLeave = useCallback(() => {
    setHoveredBar(null);
    setShowTooltip(false);
  }, []);

  // Validate chart data
  const isValidChartData = processedData.labels.length > 0 && 
                          processedData.values.length > 0 && 
                          processedData.colors.length > 0;

  if (!isValidChartData) {
    return (
      <div 
        className={`w-full ${isFullscreen ? 'h-full' : 'h-96'} ${isFullscreen ? '' : 'rounded-lg shadow-lg p-4'} flex items-center justify-center`}
        style={{ 
          backgroundColor: colors.background.card, 
          borderColor: colors.ui.borderHover,
          borderWidth: isFullscreen ? '0px' : '1px'
        }}
      >
        <div className="text-center" style={{ color: colors.text.primary }}>
          <p>No chart data available</p>
          <p className="text-sm mt-2" style={{ color: colors.text.secondary }}>
            Labels: {processedData.labels.length}
          </p>
          <p className="text-sm" style={{ color: colors.text.secondary }}>
            Data: {processedData.values.length}
          </p>
          <p className="text-sm" style={{ color: colors.text.secondary }}>
            Colors: {processedData.colors.length}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`w-full ${isFullscreen ? 'h-full' : 'h-96'} ${isFullscreen ? '' : 'rounded-lg shadow-lg p-4'}`}
      style={{ 
        backgroundColor: colors.background.card, 
        borderColor: colors.ui.borderHover, 
        borderWidth: isFullscreen ? '0px' : '1px' 
      }}
    >
      <div className="h-full w-full relative" ref={chartRef}>
        {/* Grid Lines */}
        <div className="absolute inset-0 pointer-events-none">
          {gridValues.map((value, index) => (
            <div
              key={index}
              className="absolute w-full border-t"
              style={{
                top: `${(value / chartScale) * 100}%`,
                borderColor: colors.ui.border + '33',
                borderWidth: '1px',
                height: '1px'
              }}
            />
          ))}
        </div>

        {/* X-axis labels (grid values) */}
        <div className="absolute bottom-0 left-0 w-full h-8 flex justify-between items-end px-2">
          {gridValues.map((value, index) => (
            <span
              key={index}
              className="text-xs"
              style={{ 
                color: colors.text.secondary,
                fontSize: '12px',
                fontWeight: 'normal'
              }}
            >
              {value}
            </span>
          ))}
        </div>

        {/* Chart Content - Attempt 2: Force alignment with negative margin */}
        <div className="h-full w-full pt-8 pb-8">
          <div className="h-full flex flex-col justify-between">
            {processedData.labels.map((label, index) => {
              const value = processedData.values[index];
              const barColor = processedData.colors[index] || colors.brand.primary;
              const borderColor = processedData.borderColors[index] || barColor;
              
              // Calculate bar width as percentage of the chart scale
              const barWidth = (value / chartScale) * 100;
              
              return (
                <div
                  key={index}
                  className="flex items-center h-full relative"
                  style={{ height: `${100 / processedData.labels.length}%` }}
                >
                  {/* Y-axis label */}
                  <div 
                    className="absolute left-0 top-0 h-full flex items-center pr-4 z-10"
                    style={{ 
                      width: '200px',
                      color: colors.text.primary,
                      fontSize: '14px',
                      fontWeight: 'normal'
                    }}
                  >
                    <span className="truncate">{label}</span>
                  </div>

                  {/* Chart area - use negative margin to force alignment */}
                  <div 
                    className="flex-1 h-full flex items-center relative"
                    style={{ 
                      marginLeft: '200px',
                      marginRight: '-20px', // Negative margin to extend to edge
                      paddingLeft: '0px',
                      paddingRight: '0px',
                      overflow: 'visible' // Allow bars to extend beyond container
                    }}
                  >
                    {/* Bar - use negative margin to start at true 0 */}
                    <div
                      className="h-8 rounded-sm transition-all duration-200 cursor-pointer relative"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: barColor,
                        border: `1px solid ${borderColor}`,
                        minWidth: value > 0 ? '4px' : '0px',
                        transform: hoveredBar === index 
                          ? 'translateX(-20px) scale(1.02)' 
                          : 'translateX(-20px) scale(1)',
                        boxShadow: hoveredBar === index 
                          ? `0 2px 8px ${barColor}33` 
                          : 'none',
                        marginLeft: '-20px' // Negative margin to start at true 0
                      }}
                      onMouseEnter={(e) => handleBarHover(index, e)}
                      onMouseLeave={handleBarLeave}
                    >
                      {/* Bar value display */}
                      {value > 0 && (
                        <div 
                          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs font-medium"
                          style={{ 
                            color: colors.text.primary,
                            textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                          }}
                        >
                          {value}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tooltip */}
        {showTooltip && hoveredBar !== null && (
          <div
            className="absolute z-50 px-3 py-2 rounded-lg shadow-lg pointer-events-none"
            style={{
              left: `${tooltipPosition.x}px`,
              top: `${tooltipPosition.y - 40}px`,
              backgroundColor: colors.background.card + 'F2',
              border: `1px solid ${colors.ui.borderHover}`,
              color: colors.text.primary,
              fontSize: '13px',
              fontWeight: 'bold'
            }}
          >
            <div style={{ color: colors.text.primary, fontSize: '14px', fontWeight: 'bold' }}>
              {processedData.labels[hoveredBar]}
            </div>
            <div style={{ color: colors.text.secondary, fontSize: '13px' }}>
              {processedData.values[hoveredBar]} votes (
              {totalVotes > 0 
                ? ((processedData.values[hoveredBar] / totalVotes) * 100).toFixed(1)
                : '0'
              }%)
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomBarChart;
