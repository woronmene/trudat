'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';
import VDTBarChart from './charts/VDTBarChart';
import DemographicBreakdownModal from './modals/DemographicBreakdownModal';
import { BarChart3, MapPin, Users, Target, RotateCcw } from 'lucide-react';

interface VDTData {
  T1: number; M1: number; F1: number; O1: number;
  T2: number; M2: number; F2: number; O2: number;
  T3: number; M3: number; F3: number; O3: number;
  T4: number; M4: number; F4: number; O4: number;
}

interface VDTOption {
  id: string;
  text: string;
  color: string;
  index: number;
}

interface VDTResponse {
  success: boolean;
  data: {
    pollNumber: string;
    pollTitle: string;
    keyDate: string | null;
    locationFilter: string;
    options: VDTOption[];
    vdtData: VDTData;
    validation: Array<{
      option: number;
      total: number;
      male: number;
      female: number;
      other: number;
      sum: number;
      isValid: boolean;
    }>;
    totalVotes: number;
    timestamp: string;
  };
}

interface VoteDistributionTableProps {
  pollNumber: string;
  selectedDate?: Date | null;
  locationFilter?: string | null;
}

const VoteDistributionTable = ({ 
  pollNumber, 
  selectedDate, 
  locationFilter
}: VoteDistributionTableProps) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [vdtData, setVdtData] = useState<VDTResponse['data'] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [lastFetchParams, setLastFetchParams] = useState<string>('');
  const vdtDataRef = useRef<VDTResponse['data'] | null>(null);
  const dataCache = useRef<Map<string, VDTResponse['data']>>(new Map());
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'location' | 'age' | 'ethnicity' | null>(null);

  // Check if current filter is an include filter (location filtering is active)
  const isIncludeFilter = useCallback(() => {
    if (!locationFilter || locationFilter === 'glo_bal' || locationFilter === 'global') {
      return false;
    }
    
    // Parse filter format: LOCATION_MODE (e.g., NIG_inc, USA_exc)
    const parts = locationFilter.split('_');
    if (parts.length >= 2) {
      const mode = parts[1]; // inc or exc
      return mode === 'inc';
    }
    
    return false;
  }, [locationFilter]);

  const handleModalOpen = useCallback((type: 'location' | 'age' | 'ethnicity') => {
    setModalType(type);
    setIsModalOpen(true);
  }, []);

  const handleModalClose = useCallback(() => {
    setIsModalOpen(false);
    setModalType(null);
  }, []);

  const fetchVDTData = useCallback(async () => {
    if (!pollNumber) return;

    const keyDate = selectedDate ? selectedDate.toISOString().split('T')[0] : null;
    const currentParams = `${pollNumber}-${keyDate || 'null'}-${locationFilter || 'null'}`;
    
    // Check cache first
    if (dataCache.current.has(currentParams)) {
      const cachedData = dataCache.current.get(currentParams)!;
      setVdtData(cachedData);
      vdtDataRef.current = cachedData;
      setLastFetchParams(currentParams);
      return;
    }
    
    // Skip fetch if parameters haven't changed
    if (currentParams === lastFetchParams && vdtDataRef.current) {
      return;
    }

    try {
      // Don't show loading state to prevent black flash
      // setIsLoading(true);
      setError(null);

      const params = new URLSearchParams({
        pollNumber,
        ...(keyDate && { keyDate }),
        ...(locationFilter && { locationFilter })
      });

      // Fetching VDT data
      const response = await fetch(`/api/analytics/vdt?${params}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch VDT data');
      }

      const result: VDTResponse = await response.json();
      
      if (result.success && result.data) {
        // Always update data when filter changes - don't prevent refresh
        setVdtData(result.data);
        vdtDataRef.current = result.data;
        setLastFetchParams(currentParams);
        dataCache.current.set(currentParams, result.data);
        
      } else {
        throw new Error('Invalid VDT data received');
      }
    } catch (error) {
      // Handle error silently in production
      setError(error instanceof Error ? error.message : 'Unknown error');
    } finally {
      // Don't show loading state to prevent black flash
      // setIsLoading(false);
    }
  }, [pollNumber, selectedDate, locationFilter]);

  // Keep ref in sync with state
  useEffect(() => {
    vdtDataRef.current = vdtData;
  }, [vdtData]);

  // Force refresh when filter changes
  useEffect(() => {
    if (pollNumber && locationFilter) {
      fetchVDTData();
    }
  }, [locationFilter, pollNumber, fetchVDTData]);

  useEffect(() => {
    fetchVDTData();
  }, [pollNumber, selectedDate, locationFilter]);

  if (isLoading) {
    return (
      <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.card }}>
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-gray-600 rounded-full mx-auto mb-2 animate-spin" style={{ borderTopColor: 'transparent' }}></div>
            <p className="text-sm" style={{ color: colors.text.secondary }}>{t('analytics.loadingData')}</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.card }}>
        <div className="flex items-center justify-center h-32">
          <div className="text-center">
            <p className="text-sm text-red-500">Error: {error}</p>
            <button 
              onClick={fetchVDTData}
              className="mt-2 px-4 py-2 text-sm rounded-md"
              style={{ 
                backgroundColor: colors.brand.primary, 
                color: colors.text.inverse 
              }}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!vdtData) {
    return (
      <div className="rounded-lg p-6" style={{ backgroundColor: colors.background.card }}>
        <div className="flex items-center justify-center h-32">
          <p className="text-sm" style={{ color: colors.text.secondary }}>No VDT data available</p>
        </div>
      </div>
    );
  }

  // Prepare bar chart data for VDTBarChart (only labels, data, backgroundColor)
  const barChartData = {
    labels: vdtData.options.map(opt => opt.text),
    data: vdtData.options.map((_, index) => vdtData.vdtData[`T${index + 1}` as keyof VDTData]),
    backgroundColor: vdtData.options.map(opt => opt.color)
  };

  // VDT data processed

  // Calculate totals for 5th row
  const totalT = vdtData.options.reduce((sum, _, index) => sum + vdtData.vdtData[`T${index + 1}` as keyof VDTData], 0);
  const totalM = vdtData.options.reduce((sum, _, index) => sum + vdtData.vdtData[`M${index + 1}` as keyof VDTData], 0);
  const totalF = vdtData.options.reduce((sum, _, index) => sum + vdtData.vdtData[`F${index + 1}` as keyof VDTData], 0);
  const totalO = vdtData.options.reduce((sum, _, index) => sum + vdtData.vdtData[`O${index + 1}` as keyof VDTData], 0);


  return (
    <div className="flex gap-4">
      {/* Bar Chart - One Third Width */}
      <div className="w-1/3">
        <div className="h-full min-h-[300px]">
          <VDTBarChart 
            data={barChartData}
            totalVotes={totalT}
          />
        </div>
      </div>

      {/* VDT Table - Two Thirds Width */}
      <div className="w-2/3">
        <div className="flex gap-4">
          {/* Table */}
          <div className="flex-1 overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr style={{ borderBottom: `2px solid ${colors.ui.border}` }}>
                  <th className="text-center py-3 px-4 text-sm font-medium" style={{ color: colors.text.primary + '80' }}>
{t('analytics.totalVoters')}
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-medium" style={{ color: colors.text.primary + '80' }}>
{t('analytics.male')}
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-medium" style={{ color: colors.text.primary + '80' }}>
{t('analytics.female')}
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-medium" style={{ color: colors.text.primary + '80' }}>
{t('analytics.other')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {vdtData.options.map((option, index) => {
                  const optionNum = index + 1;
                  const T = vdtData.vdtData[`T${optionNum}` as keyof VDTData];
                  const M = vdtData.vdtData[`M${optionNum}` as keyof VDTData];
                  const F = vdtData.vdtData[`F${optionNum}` as keyof VDTData];
                  const O = vdtData.vdtData[`O${optionNum}` as keyof VDTData];

                  return (
                    <tr 
                      key={option.id}
                      style={{ 
                        borderBottom: `1px solid ${colors.ui.border}`,
                        backgroundColor: index % 2 === 0 ? colors.background.primary : colors.background.secondary
                      }}
                    >
                      <td className="text-center py-3 px-4" style={{ backgroundColor: colors.background.primary }}>
                        <button
                          className={`w-full py-2 px-3 rounded transition-all duration-200 ${
                            selectedCard === `T${optionNum}`
                              ? 'ring-2 ring-blue-500 shadow-lg'
                              : 'hover:bg-opacity-80'
                          }`}
                          style={{
                            backgroundColor: selectedCard === `T${optionNum}` ? colors.brand.primary : colors.background.secondary,
                            color: selectedCard === `T${optionNum}` ? colors.text.inverse : colors.text.primary
                          }}
                          onClick={() => setSelectedCard(selectedCard === `T${optionNum}` ? null : `T${optionNum}`)}
                        >
                          <span className="font-semibold">
                            {T.toLocaleString()}
                          </span>
                        </button>
                      </td>
                      <td className="text-center py-3 px-4" style={{ backgroundColor: colors.background.primary }}>
                        <button
                          className={`w-full py-2 px-3 rounded transition-all duration-200 ${
                            selectedCard === `M${optionNum}` 
                              ? 'ring-2 ring-blue-500 shadow-lg' 
                              : 'hover:bg-opacity-80'
                          }`}
                          style={{ 
                            backgroundColor: selectedCard === `M${optionNum}` ? colors.brand.primary : colors.background.tertiary,
                            color: selectedCard === `M${optionNum}` ? colors.text.inverse : colors.text.primary
                          }}
                          onClick={() => setSelectedCard(selectedCard === `M${optionNum}` ? null : `M${optionNum}`)}
                        >
                          <span className="font-semibold">
                            {M.toLocaleString()}
                          </span>
                        </button>
                      </td>
                      <td className="text-center py-3 px-4" style={{ backgroundColor: colors.background.primary }}>
                        <button
                          className={`w-full py-2 px-3 rounded transition-all duration-200 ${
                            selectedCard === `F${optionNum}` 
                              ? 'ring-2 ring-blue-500 shadow-lg' 
                              : 'hover:bg-opacity-80'
                          }`}
                          style={{ 
                            backgroundColor: selectedCard === `F${optionNum}` ? colors.brand.primary : colors.background.tertiary,
                            color: selectedCard === `F${optionNum}` ? colors.text.inverse : colors.text.primary
                          }}
                          onClick={() => setSelectedCard(selectedCard === `F${optionNum}` ? null : `F${optionNum}`)}
                        >
                          <span className="font-semibold">
                            {F.toLocaleString()}
                          </span>
                        </button>
                      </td>
                      <td className="text-center py-3 px-4" style={{ backgroundColor: colors.background.primary }}>
                        <button
                          className={`w-full py-2 px-3 rounded transition-all duration-200 ${
                            selectedCard === `O${optionNum}` 
                              ? 'ring-2 ring-blue-500 shadow-lg' 
                              : 'hover:bg-opacity-80'
                          }`}
                          style={{ 
                            backgroundColor: selectedCard === `O${optionNum}` ? colors.brand.primary : colors.background.tertiary,
                            color: selectedCard === `O${optionNum}` ? colors.text.inverse : colors.text.primary
                          }}
                          onClick={() => setSelectedCard(selectedCard === `O${optionNum}` ? null : `O${optionNum}`)}
                        >
                          <span className="font-semibold">
                            {O.toLocaleString()}
                          </span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                
                {/* 5th Row - Total */}
                <tr 
                  style={{ 
                    borderTop: `2px solid ${colors.ui.border}`,
                    backgroundColor: colors.background.tertiary
                  }}
                >
                  <td className="text-center py-3 px-4">
                    <span 
                      className="font-bold text-lg"
                      style={{ color: colors.text.primary }}
                    >
                      {totalT.toLocaleString()}
                    </span>
                  </td>
                  <td className="text-center py-3 px-4">
                    <span 
                      className="font-bold"
                      style={{ color: colors.text.primary }}
                    >
                      {totalM.toLocaleString()}
                    </span>
                  </td>
                  <td className="text-center py-3 px-4">
                    <span 
                      className="font-bold"
                      style={{ color: colors.text.primary }}
                    >
                      {totalF.toLocaleString()}
                    </span>
                  </td>
                  <td className="text-center py-3 px-4">
                    <span 
                      className="font-bold"
                      style={{ color: colors.text.primary }}
                    >
                      {totalO.toLocaleString()}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Action Buttons Column - Far Right */}
          <div className="flex flex-col gap-2 w-32">
            <button
              className={`flex flex-col items-center gap-1 px-3 py-2 text-xs rounded transition-colors ${
                selectedCard && !isIncludeFilter() ? 'opacity-100' : 'opacity-60'
              }`}
              style={{ 
                backgroundColor: selectedCard && !isIncludeFilter() ? '#10B981' : colors.brand.primary,
                color: colors.text.inverse
              }}
              disabled={!selectedCard || isIncludeFilter()}
              onClick={() => handleModalOpen('location')}
              title={isIncludeFilter() ? t('analytics.locationFiltered') : t('analytics.location')}
            >
              <MapPin className="w-4 h-4" />
              <span>{t('analytics.location')}</span>
            </button>
            <button
              className={`flex flex-col items-center gap-1 px-3 py-2 text-xs rounded transition-colors ${
                selectedCard ? 'opacity-100' : 'opacity-60'
              }`}
              style={{ 
                backgroundColor: selectedCard ? '#10B981' : colors.brand.primary,
                color: colors.text.inverse
              }}
              disabled={!selectedCard}
              onClick={() => handleModalOpen('age')}
            >
              <Users className="w-4 h-4" />
              <span>{t('analytics.ageGroup')}</span>
            </button>
            <button
              className={`flex flex-col items-center gap-1 px-3 py-2 text-xs rounded transition-colors ${
                selectedCard ? 'opacity-100' : 'opacity-60'
              }`}
              style={{ 
                backgroundColor: selectedCard ? '#10B981' : colors.brand.primary,
                color: colors.text.inverse
              }}
              disabled={!selectedCard}
              onClick={() => handleModalOpen('ethnicity')}
            >
              <Target className="w-4 h-4" />
              <span>{t('analytics.ethnicity')}</span>
            </button>
            <button
              className="flex flex-col items-center gap-1 px-3 py-2 text-xs rounded transition-colors mt-auto"
              style={{ 
                backgroundColor: '#EF4444',
                color: colors.text.inverse
              }}
              onClick={() => setSelectedCard(null)}
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t('analytics.retry')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Demographic Breakdown Modal */}
      {isModalOpen && modalType && selectedCard && (
        <DemographicBreakdownModal
          isOpen={isModalOpen}
          onClose={handleModalClose}
          type={modalType}
          pollNumber={pollNumber}
          selectedCard={selectedCard}
          selectedDate={selectedDate}
          locationFilter={locationFilter}
        />
      )}
    </div>
  );
};

export default React.memo(VoteDistributionTable);
