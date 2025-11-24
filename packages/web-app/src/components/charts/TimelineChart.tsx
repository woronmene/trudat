'use client';

import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/card';
import { calculateOptimalScale } from '@trudat/shared';

interface TimelineData {
  date: string;
  value: number;
}

interface TimelineChartProps {
  data: TimelineData[];
  height?: number;
  platform?: 'web' | 'app';
}

export default function TimelineChart({ data, height = 400, platform = 'web' }: TimelineChartProps) {
  // Use maximum value from timeline data for scaling
  const maxValue = Math.max(...data.map(item => item.value), 1); // Ensure at least 1 to avoid division by zero
  const chartScale = calculateOptimalScale(maxValue);

  return (
    <Card className="p-4">
      <ResponsiveContainer width="100%" height={height}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis domain={[0, chartScale]} />
          <Tooltip />
          <Line type="monotone" dataKey="value" stroke="#8884d8" />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
} 