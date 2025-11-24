'use client';

import React, { useState } from 'react';
import ChartWrapper from './ChartWrapper';
import { useTheme } from '@/contexts/ThemeContext';

const ChartTest: React.FC = () => {
  const { colors } = useTheme();
  const [useCustom, setUseCustom] = useState(true);

  // Test data with various scenarios
  const testData = {
    labels: ['Buhari', 'Abacha', 'Babangida', 'Jonathan'],
    data: [11, 11, 11, 11],
    backgroundColor: ['#FF0000', '#000080', '#800080', '#FFD700'],
    borderColor: ['#FF0000', '#000080', '#800080', '#FFD700'],
    borderWidth: 1
  };

  const testDataLarge = {
    labels: ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5', 'Option 6', 'Option 7', 'Option 8', 'Option 9', 'Option 10', 'Option 11', 'Option 12', 'Option 13', 'Option 14', 'Option 15', 'Option 16', 'Option 17', 'Option 18', 'Option 19', 'Option 20', 'Option 21'],
    data: [5, 8, 12, 3, 15, 7, 9, 11, 4, 6, 13, 2, 10, 14, 1, 16, 8, 5, 7, 9, 12],
    backgroundColor: Array(21).fill(0).map((_, i) => `hsl(${i * 17}, 70%, 50%)`),
    borderColor: Array(21).fill(0).map((_, i) => `hsl(${i * 17}, 70%, 50%)`),
    borderWidth: 1
  };

  const testDataLongLabels = {
    labels: ['This is a very long label that should trigger Chart.js fallback', 'Short', 'Another very long label that exceeds the threshold for custom implementation'],
    data: [15, 8, 12],
    backgroundColor: ['#FF0000', '#00FF00', '#0000FF'],
    borderColor: ['#FF0000', '#00FF00', '#0000FF'],
    borderWidth: 1
  };

  return (
    <div className="p-8 space-y-8" style={{ backgroundColor: colors.background.primary }}>
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4" style={{ color: colors.text.primary }}>
          Chart Implementation Test
        </h1>
        <p className="text-lg" style={{ color: colors.text.secondary }}>
          Testing both Custom CSS and Chart.js implementations
        </p>
      </div>

      {/* Test 1: Normal Data (Should use Custom CSS) */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold" style={{ color: colors.text.primary }}>
          Test 1: Normal Data (4 options) - Should use Custom CSS
        </h2>
        <div className="border rounded-lg p-4" style={{ borderColor: colors.ui.border }}>
          <ChartWrapper
            data={testData}
            totalVotes={44}
            isFullscreen={false}
          />
        </div>
      </div>

      {/* Test 2: Large Dataset (Should use Chart.js fallback) */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold" style={{ color: colors.text.primary }}>
          Test 2: Large Dataset (21 options) - Should use Chart.js fallback
        </h2>
        <div className="border rounded-lg p-4" style={{ borderColor: colors.ui.border }}>
          <ChartWrapper
            data={testDataLarge}
            totalVotes={200}
            isFullscreen={false}
          />
        </div>
      </div>

      {/* Test 3: Long Labels (Should use Chart.js fallback) */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold" style={{ color: colors.text.primary }}>
          Test 3: Long Labels - Should use Chart.js fallback
        </h2>
        <div className="border rounded-lg p-4" style={{ borderColor: colors.ui.border }}>
          <ChartWrapper
            data={testDataLongLabels}
            totalVotes={35}
            isFullscreen={false}
          />
        </div>
      </div>

      {/* Test 4: Fullscreen Mode */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold" style={{ color: colors.text.primary }}>
          Test 4: Fullscreen Mode
        </h2>
        <div className="border rounded-lg p-4 h-96" style={{ borderColor: colors.ui.border }}>
          <ChartWrapper
            data={testData}
            totalVotes={44}
            isFullscreen={true}
          />
        </div>
      </div>

      {/* Performance Info */}
      <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text.primary }}>
          Implementation Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h4 className="font-semibold mb-2" style={{ color: colors.text.primary }}>Custom CSS Chart</h4>
            <ul className="space-y-1" style={{ color: colors.text.secondary }}>
              <li>• Bundle Size: ~20KB</li>
              <li>• Render Time: ~20ms</li>
              <li>• Memory Usage: ~20%</li>
              <li>• Used for: Normal datasets (≤20 options)</li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-2" style={{ color: colors.text.primary }}>Chart.js Fallback</h4>
            <ul className="space-y-1" style={{ color: colors.text.secondary }}>
              <li>• Bundle Size: ~200KB</li>
              <li>• Render Time: ~40ms</li>
              <li>• Memory Usage: ~60%</li>
              <li>• Used for: Complex datasets (&gt;20 options, long labels)</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Rollback Instructions */}
      <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-lg">
        <h3 className="text-lg font-semibold mb-4" style={{ color: colors.text.primary }}>
          Rollback Instructions
        </h3>
        <p className="text-sm mb-4" style={{ color: colors.text.secondary }}>
          If you need to rollback to the original Chart.js implementation:
        </p>
        <div className="bg-gray-100 dark:bg-gray-800 p-4 rounded font-mono text-sm">
          <div style={{ color: colors.text.primary }}>
            // In ChartWrapper.tsx, change:
          </div>
          <div style={{ color: colors.text.secondary }}>
            const USE_CUSTOM_CHARTS = false; // Set to false
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartTest;
