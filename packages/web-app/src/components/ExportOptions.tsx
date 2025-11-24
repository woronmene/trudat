'use client';

import React, { useState } from 'react';
import { FiDownload, FiFileText, FiBarChart2, FiCalendar } from 'react-icons/fi';

interface ExportOptionsProps {
  pollNumber: string;
  startDate: Date;
  endDate: Date;
}

interface ExportFormat {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
  extension: string;
}

const exportFormats: ExportFormat[] = [
  {
    id: 'csv',
    name: 'CSV',
    icon: <FiFileText className="w-5 h-5" />,
    description: 'Comma-separated values for spreadsheet analysis',
    extension: '.csv',
  },
  {
    id: 'json',
    name: 'JSON',
    icon: <FiBarChart2 className="w-5 h-5" />,
    description: 'Structured data format for developers',
    extension: '.json',
  },
  {
    id: 'pdf',
    name: 'PDF Report',
    icon: <FiFileText className="w-5 h-5" />,
    description: 'Formatted report with charts and insights',
    extension: '.pdf',
  },
];

export default function ExportOptions({ pollNumber, startDate, endDate }: ExportOptionsProps) {
  const [selectedFormat, setSelectedFormat] = useState<string>('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const handleExport = async () => {
    if (!pollNumber || pollNumber === 'all') {
      alert('Please select a specific poll to export data');
      return;
    }

    setIsExporting(true);
    setExportProgress(0);

    try {
      // Simulate export progress
      const progressInterval = setInterval(() => {
        setExportProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      // Make API call to export data
      const response = await fetch('/api/analytics/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pollNumber,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          format: selectedFormat,
        }),
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `poll-${pollNumber}-analytics-${new Date().toISOString().split('T')[0]}${exportFormats.find(f => f.id === selectedFormat)?.extension}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setExportProgress(100);
      
      // Reset after success
      setTimeout(() => {
        setIsExporting(false);
        setExportProgress(0);
      }, 1000);

    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export data. Please try again.');
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  return (
    <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FiDownload className="w-5 h-5 text-white" />
        <h3 className="text-lg font-semibold text-white">Export Data</h3>
      </div>

      {/* Export Format Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Select Export Format
        </label>
        <div className="grid grid-cols-1 gap-3">
          {exportFormats.map((format) => (
            <label
              key={format.id}
              className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                selectedFormat === format.id
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-gray-600 bg-white/5 hover:bg-white/10'
              }`}
            >
              <input
                type="radio"
                name="exportFormat"
                value={format.id}
                checked={selectedFormat === format.id}
                onChange={(e) => setSelectedFormat(e.target.value)}
                className="sr-only"
              />
              <div className="flex items-center gap-3">
                <div className="text-blue-400">{format.icon}</div>
                <div className="flex-1">
                  <div className="text-white font-medium">{format.name}</div>
                  <div className="text-sm text-gray-400">{format.description}</div>
                </div>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* Date Range Display */}
      <div className="mb-6 p-4 bg-white/5 rounded-lg">
        <div className="flex items-center gap-2 mb-2">
          <FiCalendar className="w-4 h-4 text-gray-400" />
          <span className="text-sm text-gray-400">Export Date Range</span>
        </div>
        <div className="text-white">
          {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
        </div>
      </div>

      {/* Export Progress */}
      {isExporting && (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-400">Exporting...</span>
            <span className="text-sm text-white">{exportProgress}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div
              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Export Button */}
      <button
        onClick={handleExport}
        disabled={isExporting || !pollNumber || pollNumber === 'all'}
        className={`w-full py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center gap-2 ${
          isExporting || !pollNumber || pollNumber === 'all'
            ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 text-white'
        }`}
      >
        {isExporting ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
            Exporting...
          </>
        ) : (
          <>
            <FiDownload className="w-4 h-4" />
            Export Analytics Data
          </>
        )}
      </button>

      {/* Export Info */}
      <div className="mt-4 text-xs text-gray-400">
        <p>• Exported data includes vote distribution, engagement metrics, and demographics</p>
        <p>• Large datasets may take several minutes to process</p>
        <p>• Data is anonymized for privacy protection</p>
      </div>
    </div>
  );
} 