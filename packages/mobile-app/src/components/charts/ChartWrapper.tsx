import React from 'react';
import { View, Text } from 'react-native';

interface ChartWrapperProps {
  children: React.ReactNode;
  title?: string;
  height?: number;
  data?: any; // Allow data prop for compatibility
  width?: number; // Allow width prop for compatibility
  showValues?: boolean; // Allow showValues prop for compatibility
  showTooltips?: boolean; // Allow showTooltips prop for compatibility
  animation?: boolean; // Allow animation prop for compatibility
  [key: string]: any; // Allow any additional props for compatibility
}

export default function ChartWrapper({ children, title, height = 200, data }: ChartWrapperProps) {
  return (
    <View style={{ height, width: '100%' }}>
      {title && <Text style={{ fontSize: 16, fontWeight: 'bold', marginBottom: 10 }}>{title}</Text>}
      {children}
    </View>
  );
}