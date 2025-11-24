'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { FiLoader } from 'react-icons/fi';

interface LoadingModalProps {
  isOpen: boolean;
  progress: number;
  currentCount: number;
  totalCount: number;
  title?: string;
  subtitle?: string;
}

const LoadingModal: React.FC<LoadingModalProps> = ({
  isOpen,
  progress,
  currentCount,
  totalCount,
  title = 'Loading Heatmap Data',
  subtitle = 'Please wait while we load the voting data...'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <Card className="w-full max-w-md mx-4">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-4">
            <FiLoader className="w-8 h-8 animate-spin text-primary" />
          </div>
          <CardTitle className="text-lg">{title}</CardTitle>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Progress</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} className="w-full" />
          </div>
          
          <div className="text-center space-y-1">
            <div className="text-2xl font-bold text-primary">
              {currentCount.toLocaleString()}
            </div>
            <div className="text-sm text-muted-foreground">
              of {totalCount.toLocaleString()} votes loaded
            </div>
          </div>
          
          <div className="text-xs text-muted-foreground text-center">
            This may take a few moments for large datasets
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoadingModal; 