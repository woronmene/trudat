declare module 'react-native-chart-kit' {
  import { ViewStyle } from 'react-native';
  
  interface ChartConfig {
    backgroundColor?: string;
    backgroundGradientFrom?: string;
    backgroundGradientTo?: string;
    decimalPlaces?: number;
    color?: (opacity?: number) => string;
    labelColor?: (opacity?: number) => string;
    style?: ViewStyle;
    barPercentage?: number;
  }

  interface ChartData {
    labels: string[];
    datasets: {
      data: number[];
    }[];
  }

  interface BarChartProps {
    data: ChartData;
    width: number;
    height: number;
    yAxisLabel?: string;
    chartConfig: ChartConfig;
    style?: ViewStyle;
  }

  export class BarChart extends React.Component<BarChartProps> {}
}

declare module 'lucide-react-native' {
  import { ComponentType } from 'react';
  import { ViewProps } from 'react-native';

  interface IconProps extends ViewProps {
    size?: number;
    color?: string;
  }

  export const Image: ComponentType<IconProps>;
  export const Video: ComponentType<IconProps>;
  export const Share: ComponentType<IconProps>;
  export const QrCode: ComponentType<IconProps>;
} 