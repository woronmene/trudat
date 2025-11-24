'use client';

import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  GridLineOptions,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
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

interface BarChartProps {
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

const BarChart: React.FC<BarChartProps> = ({ data, totalVotes, isFullscreen = false, baselineMaxVotes }) => {
  const { colors } = useTheme();
  
  // ALWAYS use baseline max value for consistent scaling across ALL TimeBar dates
  // This ensures visual appreciation of data growth/decline throughout the timeline
  const finalChartScale = React.useMemo(() => {
    if (baselineMaxVotes && baselineMaxVotes > 0) {
      // Calculate scale so that baseline max value uses 90% of chart width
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
  }, [baselineMaxVotes, data.data]);
  
  
  // Generate grid line values including the rounded max value
  const gridValues = [
    0,
    Math.round(finalChartScale * 0.25),
    Math.round(finalChartScale * 0.5),
    Math.round(finalChartScale * 0.75),
    finalChartScale
  ].filter((value, index, array) => array.indexOf(value) === index); // Remove duplicates

  // Add intermediate values for better scale visibility
  const allGridValues = [
    0,
    Math.round(finalChartScale * 0.1),
    Math.round(finalChartScale * 0.2),
    Math.round(finalChartScale * 0.3),
    Math.round(finalChartScale * 0.4),
    Math.round(finalChartScale * 0.5),
    Math.round(finalChartScale * 0.6),
    Math.round(finalChartScale * 0.7),
    Math.round(finalChartScale * 0.8),
    Math.round(finalChartScale * 0.9),
    finalChartScale
  ].filter((value, index, array) => array.indexOf(value) === index); // Remove duplicates

  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Votes',
        data: data.data,
        backgroundColor: data.backgroundColor,
        borderColor: data.borderColor,
        borderWidth: data.borderWidth || 1,
      },
    ],
  };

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

  const options = {
    indexAxis: 'y' as const, // This makes the bars horizontal
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 300, // Faster animation for smoother transitions
      easing: 'easeOutQuart', // Smooth easing function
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
        display: false, // Hide legend since we only have one dataset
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
          title: (context: any) => {
            return context[0].label;
          },
          label: (context: any) => {
            const value = context.parsed.x;
            const totalVotes = data.data.reduce((sum, val) => sum + val, 0);
            const percentage = totalVotes > 0 ? ((value / totalVotes) * 100).toFixed(1) : '0';
            return `${value} votes (${percentage}%)`;
          },
        },
        // Improve tooltip positioning and responsiveness
        position: 'nearest' as const,
        enabled: true,
        external: undefined,
      },
    },
    scales: {
      x: {
        // This is now the value axis (horizontal)
        type: 'linear' as const,
        beginAtZero: true,
        max: finalChartScale, // Use the calculated finalChartScale
        grid: {
          color: colors.ui.border + '33', // Theme grid lines with opacity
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
            // Only show grid values
            return allGridValues.includes(value) ? value : '';
          },
        },
        border: {
          display: false,
        },
      },
      y: {
        // This is now the category axis (vertical)
        type: 'category' as const,
        grid: {
          display: false, // No horizontal grid lines for categories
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
        // Add subtle shadow effect
        backgroundColor: data.backgroundColor.map(color => 
          color.includes('rgba') ? color : `${color}DD` // Slightly more opaque
        ),
      },
    },
    interaction: {
      intersect: false,
      mode: 'index' as const,
      axis: 'y' as const, // For horizontal bars, trigger on y-axis movement
    },
  };

  return (
    <div 
      className={`w-full ${isFullscreen ? 'h-full' : 'h-96'} ${isFullscreen ? '' : 'rounded-lg shadow-lg p-4'}`}
      style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: isFullscreen ? '0px' : '1px' }}
    >
      <div className="h-full w-full">
        <Bar data={chartData} options={options} />
      </div>
    </div>
  );
};

export default BarChart; 