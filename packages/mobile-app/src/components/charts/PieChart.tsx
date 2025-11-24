import React from 'react';
import { View, Text } from 'react-native';

interface PieChartProps {
  data: any;
  width: number;
  height: number;
  chartConfig?: any;
  style?: any;
  [key: string]: any; // Allow additional props for compatibility
}

export default function PieChart(props: PieChartProps) {
  return (
    <View style={{ width: props.width, height: props.height, backgroundColor: '#f0f0f0' }}>
      <Text>Pie Chart Placeholder</Text>
    </View>
  );
}