'use client';

import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { 
  ChevronRight, 
  ArrowLeft,
  BarChart3,
  User,
  MapPin,
  Users,
  Home,
  Loader2
} from 'lucide-react';

interface FilterState {
  level: number;
  appliedFilters: Array<{category: string, value: string}>;
  availableFilters: ('options' | 'gender' | 'location' | 'ageGroup')[];
}

interface DrilldownData {
  pollId: string;
  pollNumber: string;
  title: string;
  targetDate: string;
  totalUniqueVotes: number;
  appliedFilters: Array<{category: string, value: string}>;
  availableFilters: ('options' | 'gender' | 'location' | 'ageGroup')[];
  statement: string;
  currentData: Record<string, number>;
  allData: {
    options: Record<string, number>;
    gender: Record<string, number>;
    location: Record<string, number>;
    ageGroup: Record<string, number>;
  };
}

interface OverviewDrilldownProps {
  pollNumber: string;
  selectedDate: Date;
  onDataChange?: (data: DrilldownData | null) => void;
}

export default function OverviewDrilldown({ 
  pollNumber, 
  selectedDate, 
  onDataChange 
}: OverviewDrilldownProps) {
  const [filterState, setFilterState] = useState<FilterState>({
    level: 1,
    appliedFilters: [],
    availableFilters: ['options', 'gender', 'location', 'ageGroup']
  });

  const [drilldownData, setDrilldownData] = useState<DrilldownData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDrilldownData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams({
        date: selectedDate.toISOString(),
        filters: JSON.stringify(filterState.appliedFilters)
      });

      const response = await fetch(`/api/polls/${pollNumber}/overview-drilldown?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch drilldown data');
      }

      const data = await response.json();
      setDrilldownData(data);
      onDataChange?.(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching drilldown data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrilldownData();
  }, [pollNumber, selectedDate, JSON.stringify(filterState.appliedFilters)]);

  const handleValueClick = (value: string) => {
    const category = filterState.availableFilters[0];
    setFilterState(prev => ({
      ...prev,
      level: prev.level + 1,
      appliedFilters: [...prev.appliedFilters, { category, value }],
      availableFilters: prev.availableFilters.filter(c => c !== category)
    }));
  };

  const handleBack = () => {
    setFilterState(prev => {
      if (prev.level === 1) return prev;
      
      const newLevel = prev.level - 1;
      const newAppliedFilters = prev.appliedFilters.slice(0, newLevel - 1);
      const newAvailableFilters = ['options', 'gender', 'location', 'ageGroup'].filter(
        cat => !newAppliedFilters.some(f => f.category === cat)
      );
      
      return {
        ...prev,
        level: newLevel,
        appliedFilters: newAppliedFilters,
        availableFilters: newAvailableFilters
      };
    });
  };

  const handleReset = () => {
    setFilterState({
      level: 1,
      appliedFilters: [],
      availableFilters: ['options', 'gender', 'location', 'ageGroup']
    });
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'options': return 'Options';
      case 'gender': return 'Gender';
      case 'location': return 'Location';
      case 'ageGroup': return 'Age Group';
      default: return category;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'options': return <BarChart3 className="w-5 h-5" />;
      case 'gender': return <User className="w-5 h-5" />;
      case 'location': return <MapPin className="w-5 h-5" />;
      case 'ageGroup': return <Users className="w-5 h-5" />;
      default: return <BarChart3 className="w-5 h-5" />;
    }
  };

  const getChartData = () => {
    if (!drilldownData || !drilldownData.currentData || Object.keys(drilldownData.currentData).length === 0) {
      return null;
    }
    
    return {
      labels: Object.keys(drilldownData.currentData),
      datasets: [{
        data: Object.values(drilldownData.currentData),
        backgroundColor: [
          '#3B82F6', '#EF4444', '#F59E42', '#A78BFA', '#6EE7B7',
          '#F472B6', '#34D399', '#FBBF24', '#60A5FA', '#A3A3A3'
        ],
      }]
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[200px]">
        <div className="flex items-center gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-blue-400" />
          <span className="text-gray-400">Loading drilldown data...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 text-center">
        <h3 className="text-lg font-semibold text-red-400 mb-2">Error Loading Data</h3>
        <p className="text-red-300">{error}</p>
        <button
          onClick={fetchDrilldownData}
          className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!drilldownData) {
    return null;
  }

  // Only show drilldown if we have available filters and current data
  if (drilldownData.availableFilters.length === 0 || !drilldownData.currentData || Object.keys(drilldownData.currentData).length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {/* Breadcrumb Navigation */}
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={handleReset}
            className="flex items-center gap-1 text-blue-400 hover:text-blue-300 transition-colors"
          >
            <Home className="w-4 h-4" />
            Reset
          </button>
          {drilldownData.appliedFilters.map((filter, index) => (
            <React.Fragment key={index}>
              <ChevronRight className="w-4 h-4 text-gray-400" />
              <span className="text-gray-300">
                {getCategoryLabel(filter.category)}: {filter.value}
              </span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Analytics Statement */}
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
        <div className="flex items-center gap-2 mb-2">
          <BarChart3 className="w-4 h-4 text-blue-400" />
          <h3 className="text-md font-semibold text-white">Drill-down Summary</h3>
          <span className="text-sm text-gray-400 ml-auto">Level {filterState.level}</span>
        </div>
        <p className="text-white text-sm leading-relaxed">
          {drilldownData.statement}
        </p>
      </div>

      {/* Current Level Data */}
      <div className="bg-[#1A1A1A] border border-[#333333] rounded-lg p-4">
        <div className="flex items-center gap-4 mb-4">
          {filterState.level > 1 && (
            <button
              onClick={handleBack}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          )}
          <div className="flex items-center gap-2">
            {getCategoryIcon(drilldownData.availableFilters[0])}
            <h3 className="text-md font-semibold text-white">
              {getCategoryLabel(drilldownData.availableFilters[0])} Distribution
            </h3>
          </div>
        </div>

        {/* Chart */}
        {getChartData() && (
          <div className="mb-4">
            <div className="h-48">
              <Bar
                data={getChartData()!}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: {
                      callbacks: {
                        label: (context) => `${context.label}: ${context.parsed.y} users`
                      }
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: { color: 'white' },
                      grid: { color: 'rgba(255,255,255,0.1)' }
                    },
                    x: {
                      ticks: { color: 'white' },
                      grid: { color: 'rgba(255,255,255,0.1)' }
                    }
                  }
                }}
              />
            </div>
          </div>
        )}

        {/* Clickable Values */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {Object.entries(drilldownData.currentData).map(([value, count]) => (
            <button
              key={value}
              onClick={() => handleValueClick(value)}
              className="bg-[#2A2A2A] border border-[#333333] rounded-lg p-3 hover:bg-[#3A3A3A] transition-colors group"
            >
              <div className="text-sm font-semibold text-white mb-1">{value}</div>
              <div className="text-xl font-bold text-blue-400">{count}</div>
              <div className="text-xs text-gray-400">users</div>
              <ChevronRight className="w-3 h-3 text-gray-400 group-hover:text-white transition-colors mt-1" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
} 