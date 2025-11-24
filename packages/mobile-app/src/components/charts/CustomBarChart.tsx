import React, { useMemo, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Dimensions } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { calculateOptimalScale } from '@trudat/shared';

interface CustomBarChartProps {
  data: {
    labels: string[];
    datasets: {
      data: number[];
    }[];
  };
  width?: number;
  height?: number;
  yAxisLabel?: string;
  chartConfig?: {
    backgroundColor?: string;
    backgroundGradientFrom?: string;
    backgroundGradientTo?: string;
    decimalPlaces?: number;
    color?: (opacity?: number) => string;
    labelColor?: (opacity?: number) => string;
    style?: any;
    barPercentage?: number;
    yAxisMax?: number;
  };
  style?: any;
  showValues?: boolean;
  showTooltips?: boolean;
  animation?: boolean;
  onBarPress?: (index: number, value: number, label: string) => void;
}

const CustomBarChart: React.FC<CustomBarChartProps> = ({
  data,
  width = Dimensions.get('window').width - 32,
  height = 220,
  yAxisLabel = '',
  chartConfig = {},
  style,
  showValues = true,
  showTooltips = true,
  animation = true,
  onBarPress
}) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const animatedValues = useRef<Animated.Value[]>([]);
  const tooltipRef = useRef<View>(null);
  const [selectedBar, setSelectedBar] = React.useState<number | null>(null);
  const [tooltipVisible, setTooltipVisible] = React.useState(false);
  const [tooltipPosition, setTooltipPosition] = React.useState({ x: 0, y: 0 });

  // Extract data from the chart format
  const chartData = useMemo(() => {
    if (!data || !data.labels || !data.datasets || !data.datasets[0]) {
      return { labels: [], values: [], colors: [] };
    }

    const labels = data.labels;
    const values = data.datasets[0].data;
    
    // Generate colors based on chartConfig or default theme
    const colors = labels.map((_, index) => {
      if (chartConfig.color) {
        return chartConfig.color(1);
      }
      // Default color palette
      const defaultColors = [
        '#4A90E2', // Blue
        '#7ED321', // Green
        '#F5A623', // Orange
        '#D0021B', // Red
        '#9013FE', // Purple
        '#50E3C2', // Teal
        '#B8E986', // Light Green
        '#F8E71C', // Yellow
      ];
      return defaultColors[index % defaultColors.length];
    });

    return { labels, values, colors };
  }, [data, chartConfig]);

  // Calculate optimal scale using the same logic as the platform
  const chartScale = useMemo(() => {
    if (chartConfig.yAxisMax) {
      return chartConfig.yAxisMax;
    }
    
    if (chartData.values.length === 0) {
      return 100;
    }
    
    const maxValue = Math.max(...chartData.values, 1);
    return calculateOptimalScale(maxValue);
  }, [chartData.values, chartConfig.yAxisMax]);

  // Initialize animated values
  useEffect(() => {
    animatedValues.current = chartData.values.map(() => new Animated.Value(0));
    
    if (animation) {
      // Animate bars in sequence
      animatedValues.current.forEach((animatedValue, index) => {
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 600,
          delay: index * 100,
          useNativeDriver: false,
        }).start();
      });
    } else {
      // Set all bars to full height immediately
      animatedValues.current.forEach(animatedValue => {
        animatedValue.setValue(1);
      });
    }
  }, [chartData.values, animation]);

  // Handle bar press
  const handleBarPress = (index: number) => {
    if (onBarPress) {
      onBarPress(index, chartData.values[index], chartData.labels[index]);
    }
    
    if (showTooltips) {
      setSelectedBar(index);
      setTooltipVisible(true);
      
      // Hide tooltip after 2 seconds
      setTimeout(() => {
        setTooltipVisible(false);
        setSelectedBar(null);
      }, 2000);
    }
  };

  // Calculate bar width based on barPercentage
  const barWidth = useMemo(() => {
    const barPercentage = chartConfig.barPercentage || 0.5;
    const availableWidth = width - 40; // Account for padding
    const barSpacing = availableWidth / chartData.labels.length;
    return barSpacing * barPercentage;
  }, [width, chartData.labels.length, chartConfig.barPercentage]);

  // Generate grid lines
  const gridLines = useMemo(() => {
    const lines = [];
    const numLines = 5;
    
    for (let i = 0; i <= numLines; i++) {
      const value = Math.round((chartScale / numLines) * i);
      lines.push(value);
    }
    
    return lines;
  }, [chartScale]);

  if (chartData.labels.length === 0) {
    return (
      <View style={[styles.container, { width, height }, style]}>
        <View style={styles.noDataContainer}>
          <Text style={[styles.noDataText, { color: colors.text.secondary }]}>
            {t('charts.noDataAvailable')}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { width, height }, style]}>
      {/* Y-axis labels */}
      <View style={styles.yAxisContainer}>
        {gridLines.map((value, index) => (
          <Text
            key={index}
            style={[
              styles.yAxisLabel,
              { 
                color: chartConfig.labelColor ? chartConfig.labelColor(1) : colors.text.secondary,
                bottom: (height - 40) * (index / gridLines.length) + 20
              }
            ]}
          >
            {value.toLocaleString()}
          </Text>
        ))}
      </View>

      {/* Chart area */}
      <View style={[styles.chartArea, { width: width - 60, height: height - 40 }]}>
        {/* Grid lines */}
        {gridLines.map((_, index) => (
          <View
            key={index}
            style={[
              styles.gridLine,
              {
                backgroundColor: colors.ui.border + '20',
                bottom: (height - 40) * (index / gridLines.length) + 20
              }
            ]}
          />
        ))}

        {/* Bars */}
        <View style={styles.barsContainer}>
          {chartData.labels.map((label, index) => {
            const value = chartData.values[index];
            const percentage = chartScale > 0 ? (value / chartScale) * 100 : 0;
            const barHeight = (height - 40) * (percentage / 100);
            
            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.barContainer,
                  {
                    width: barWidth,
                    height: height - 40,
                  }
                ]}
                onPress={() => handleBarPress(index)}
                activeOpacity={0.7}
                accessibilityLabel={`${label}: ${value} votes`}
                accessibilityHint={t('charts.tapToViewDetails')}
              >
                {/* Bar */}
                <Animated.View
                  style={[
                    styles.bar,
                    {
                      backgroundColor: chartData.colors[index],
                      height: animation ? 
                        animatedValues.current[index]?.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, barHeight],
                        }) : barHeight,
                      opacity: selectedBar === index ? 0.8 : 1,
                    }
                  ]}
                />
                
                {/* Value label */}
                {showValues && (
                  <Text
                    style={[
                      styles.valueLabel,
                      {
                        color: chartConfig.labelColor ? chartConfig.labelColor(1) : colors.text.primary,
                        bottom: barHeight + 5,
                      }
                    ]}
                  >
                    {value.toLocaleString()}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* X-axis labels */}
      <View style={styles.xAxisContainer}>
        {chartData.labels.map((label, index) => (
          <Text
            key={index}
            style={[
              styles.xAxisLabel,
              {
                color: chartConfig.labelColor ? chartConfig.labelColor(1) : colors.text.primary,
                width: barWidth,
              }
            ]}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {label}
          </Text>
        ))}
      </View>

      {/* Tooltip */}
      {showTooltips && tooltipVisible && selectedBar !== null && (
        <View
          ref={tooltipRef}
          style={[
            styles.tooltip,
            {
              backgroundColor: colors.background.card,
              borderColor: colors.ui.border,
              left: (selectedBar * barWidth) + (barWidth / 2) - 50,
              top: 10,
            }
          ]}
        >
          <Text style={[styles.tooltipTitle, { color: colors.text.primary }]}>
            {chartData.labels[selectedBar]}
          </Text>
          <Text style={[styles.tooltipValue, { color: colors.text.secondary }]}>
            {t('charts.votes')}: {chartData.values[selectedBar].toLocaleString()}
          </Text>
          <Text style={[styles.tooltipPercentage, { color: colors.text.secondary }]}>
            {t('charts.percentage')}: {((chartData.values[selectedBar] / chartScale) * 100).toFixed(1)}%
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    backgroundColor: 'transparent',
  },
  noDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    textAlign: 'center',
  },
  yAxisContainer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 50,
    justifyContent: 'space-between',
  },
  yAxisLabel: {
    fontSize: 12,
    textAlign: 'right',
    position: 'absolute',
    right: 5,
  },
  chartArea: {
    position: 'absolute',
    left: 50,
    top: 20,
    bottom: 20,
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
  },
  barsContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingHorizontal: 10,
  },
  barContainer: {
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 2,
  },
  valueLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    position: 'absolute',
  },
  xAxisContainer: {
    position: 'absolute',
    bottom: 0,
    left: 50,
    right: 10,
    height: 20,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  xAxisLabel: {
    fontSize: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
  tooltip: {
    position: 'absolute',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 100,
    zIndex: 1000,
  },
  tooltipTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  tooltipValue: {
    fontSize: 12,
    marginBottom: 1,
  },
  tooltipPercentage: {
    fontSize: 12,
  },
});

export default CustomBarChart;
