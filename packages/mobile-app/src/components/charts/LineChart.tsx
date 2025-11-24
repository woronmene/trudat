import React from 'react';
import { View, Text } from 'react-native';

interface LineChartProps {
  data: any;
  width: number;
  height: number;
  chartConfig?: any;
  style?: any;
  [key: string]: any; // Allow additional props for compatibility
}

export default function LineChart(props: LineChartProps) {
  return (
    <View style={{ width: props.width, height: props.height, backgroundColor: '#f0f0f0' }}>
      <Text>Line Chart Placeholder</Text>
    </View>
  );
}