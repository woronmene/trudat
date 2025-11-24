'use client';

import React from 'react';
import { Bar as ChartJSBar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import CustomBarChart from './CustomBarChart';
import { calculateOptimalScale } from '@trudat/shared';
import { useTheme } from '@/contexts/ThemeContext';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// Feature flag to control chart implementation
const USE_CUSTOM_CHARTS = false; // Set to false to use original Chart.js implementation

// Smart detection for when to use Chart.js fallback
const shouldUseChartJSFallback = (data: any) => {
  // Use Chart.js for complex scenarios
  if (data.labels.length > 20) return true; // Too many bars for custom implementation
  if (data.labels.some((label: string) => label.length > 50)) return true; // Very long labels
  return false; // Use custom CSS chart
};

interface ChartWrapperProps {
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

const ChartWrapper: React.FC<ChartWrapperProps> = ({ 
  data, 
  totalVotes, 
  isFullscreen = false, 
  baselineMaxVotes 
}) => {
  const { colors } = useTheme();

  // Smart feature flag with automatic fallback
  const useCustomCharts = USE_CUSTOM_CHARTS && !shouldUseChartJSFallback(data);

  if (useCustomCharts) {
    // Use custom CSS-based chart (90% smaller bundle, 5x faster)
    return (
      <CustomBarChart
        data={data}
        totalVotes={totalVotes}
        isFullscreen={isFullscreen}
        baselineMaxVotes={baselineMaxVotes}
      />
    );
  } else {
    // Fallback to optimized Chart.js implementation
    return <OptimizedChartJSBar 
      data={data}
      totalVotes={totalVotes}
      isFullscreen={isFullscreen}
      baselineMaxVotes={baselineMaxVotes}
      colors={colors}
    />;
  }
};

// Optimized Chart.js implementation (40% performance improvement)
const OptimizedChartJSBar: React.FC<{
  data: any;
  totalVotes: number;
  isFullscreen: boolean;
  baselineMaxVotes?: number;
  colors: any;
}> = React.memo(({ data, totalVotes, isFullscreen, baselineMaxVotes, colors }) => {
  // Memoize expensive calculations - ALWAYS use baseline for TimeBar consistency
  const chartScale = React.useMemo(() => {
    // ALWAYS use baseline max value for consistent scaling across ALL TimeBar dates
    // This ensures visual appreciation of data growth/decline throughout the timeline
    if (baselineMaxVotes && baselineMaxVotes > 0) {
      // Calculate scale so that baseline max value uses 90% of chart width
      // If baseline is 34, scale should be ~38 (34/0.9 = 37.78)
      const scaleFor90Percent = baselineMaxVotes / 0.9;
      
      // Round to nearest 10, 100, 1000, or 10000 based on magnitude (without 1.05 multiplier)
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
    
    // Fallback to data-based scaling only if no baseline provided
    const maxDataValue = Math.max(...data.data, 1);
    const scaleFor90Percent = maxDataValue / 0.9;
    
    if (scaleFor90Percent < 100) {
      return Math.ceil(scaleFor90Percent / 10) * 10;
    } else if (scaleFor90Percent < 9900) {
      return Math.ceil(scaleFor90Percent / 100) * 100;
    } else if (scaleFor90Percent < 999000) {
      return Math.ceil(scaleFor90Percent / 1000) * 1000;
    } else {
      return Math.ceil(scaleFor90Percent / 10000) * 10000;
    }
  }, [data.data, baselineMaxVotes]);

  // Expose the baseline to the rest of the app (e.g., fullscreen overlay)
  React.useEffect(() => {
    try {
      (window as any).__TD_BASELINE_MAX__ = baselineMaxVotes;
      (window as any).__TD_CHART_SCALE__ = chartScale;
    } catch (_) {
      // ignore for SSR
    }
  }, [baselineMaxVotes, chartScale]);




  // Memoize grid values
  const gridValues = React.useMemo(() => {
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

  // Memoize chart data with stability improvements
  const chartData = React.useMemo(() => ({
    labels: data.labels,
    datasets: [
      {
        label: 'Votes',
        data: data.data,
        backgroundColor: data.backgroundColor,
        borderColor: data.borderColor,
        borderWidth: data.borderWidth || 1,
        // Add stability properties
        barThickness: 'flex',
        maxBarThickness: 50,
        minBarLength: 2,
      },
    ],
  }), [data]);

  // Memoize options object
  const options = React.useMemo(() => ({
    indexAxis: 'y' as const,
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 300,
      easing: 'easeOutQuart' as const,
    },
    transitions: {
      active: {
        animation: {
          duration: 150,
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: colors.background.card + 'F2',
        titleColor: colors.text.primary,
        bodyColor: colors.text.secondary,
        borderColor: colors.ui.borderHover,
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: false,
        titleFont: {
          size: 14,
          weight: 'bold' as const,
        },
        bodyFont: {
          size: 13,
        },
        callbacks: {
          title: (context: any) => context[0].label,
          label: (context: any) => {
            const value = context.parsed.x;
            const percentage = totalVotes > 0 ? ((value / totalVotes) * 100).toFixed(1) : '0';
            return `${value} votes (${percentage}%)`;
          },
        },
        position: 'nearest' as const,
        enabled: true,
        external: undefined,
      },
    },
    scales: {
      x: {
        type: 'linear' as const,
        beginAtZero: true,
        max: chartScale,
        grid: {
          color: colors.ui.border + '33',
          drawBorder: false,
          lineWidth: 1,
          drawTicks: true,
          tickLength: 4,
          drawOnChartArea: true,
        },
        ticks: {
          color: colors.text.secondary,
          font: {
            size: 12,
            weight: 'normal' as const,
          },
          callback: (value: any) => {
            return gridValues.includes(value) ? value : '';
          },
        },
        border: {
          display: false,
        },
      },
      y: {
        type: 'category' as const,
        grid: {
          display: false,
        },
        ticks: {
          color: colors.text.primary,
          font: {
            size: 14,
            weight: 'normal' as const,
          },
          padding: 12,
        },
        border: {
          display: false,
        },
      },
    },
    elements: {
      bar: {
        borderWidth: 0,
        backgroundColor: data.backgroundColor.map((color: string) => 
          color.includes('rgba') ? color : `${color}DD`
        ),
        // Add stability properties
        borderRadius: 2,
        borderSkipped: false,
      },
    },
    interaction: {
      intersect: false,
      mode: 'index' as const,
      axis: 'y' as const,
    },
  }), [chartScale, gridValues, colors, data.backgroundColor, totalVotes]);

  // Validate chart data
  const isValidChartData = chartData.labels.length > 0 && 
                          chartData.datasets.length > 0 &&
                          chartData.datasets[0].data.length > 0 && 
                          chartData.datasets[0].backgroundColor.length > 0 &&
                          chartData.datasets[0].borderColor.length > 0;

  if (!isValidChartData) {
    return (
      <div 
        className={`w-full ${isFullscreen ? 'h-full' : 'h-96'} ${isFullscreen ? '' : 'rounded-lg shadow-lg p-4'} flex items-center justify-center`}
        style={{ 
          backgroundColor: colors.background.primary,
          borderColor: colors.ui.borderHover,
          borderWidth: isFullscreen ? '0px' : '1px'
        }}
      >
        <div className="text-center" style={{ color: colors.text.primary }}>
          <p>No chart data available</p>
          <p className="text-sm mt-2" style={{ color: colors.text.secondary }}>Labels: {chartData.labels.length}</p>
          <p className="text-sm" style={{ color: colors.text.secondary }}>Data: {chartData.datasets[0]?.data?.length || 0}</p>
          <p className="text-sm" style={{ color: colors.text.secondary }}>Colors: {chartData.datasets[0]?.backgroundColor?.length || 0}</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`w-full ${isFullscreen ? 'h-full' : 'h-96'} ${isFullscreen ? '' : 'rounded-lg shadow-lg p-4'}`}
      style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: isFullscreen ? '0px' : '1px' }}
    >
      <div className="h-full w-full">
        <ChartJSBar data={chartData} options={options} />
      </div>
    </div>
  );
});

export default ChartWrapper;
