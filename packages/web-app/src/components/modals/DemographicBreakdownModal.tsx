'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, MapPin, Users, Target, TrendingUp } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from '@/contexts/TranslationContext';

interface DemographicBreakdownModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'location' | 'age' | 'ethnicity';
  pollNumber: string;
  selectedCard: string; // e.g., "T1", "M2", "F3", "O4"
  selectedDate?: Date | null;
  locationFilter?: string | null;
}

interface BreakdownData {
  label: string;
  count: number;
  percentage: number;
}

interface ModalData {
  data: BreakdownData[];
  total: number;
  queryTime?: number;
}

export default function DemographicBreakdownModal({
  isOpen,
  onClose,
  type,
  pollNumber,
  selectedCard,
  selectedDate,
  locationFilter
}: DemographicBreakdownModalProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [modalData, setModalData] = useState<ModalData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Parse selected card to get option and gender info
  const cardInfo = React.useMemo(() => {
    const match = selectedCard.match(/^([TMF])(\d+)$/);
    if (!match) return null;
    
    const [, genderType, optionNum] = match;
    return {
      genderType,
      optionNumber: parseInt(optionNum),
      optionText: `Option ${optionNum}` // This will be updated with actual option text
    };
  }, [selectedCard]);

  // Get actual option text from poll data
  const [optionText, setOptionText] = useState<string>(`Option ${cardInfo?.optionNumber || ''}`);
  
  useEffect(() => {
    if (!pollNumber || !cardInfo) return;
    
    const fetchOptionText = async () => {
      try {
        const response = await fetch(`/api/polls/${pollNumber}`);
        if (response.ok) {
          const pollData = await response.json();
          if (pollData.options && pollData.options.length > 0) {
            const optionIndex = cardInfo.optionNumber - 1;
            if (optionIndex >= 0 && optionIndex < pollData.options.length) {
              setOptionText(pollData.options[optionIndex].text);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching option text:', error);
      }
    };
    
    fetchOptionText();
  }, [pollNumber, cardInfo]);

  // Get modal configuration
  const modalConfig = React.useMemo(() => {
    switch (type) {
      case 'location':
        return {
          title: t('analytics.locationBreakdown'),
          icon: MapPin,
          description: t('analytics.geographicDistributionOfVotes'),
          color: '#3B82F6'
        };
      case 'age':
        return {
          title: t('analytics.ageGroupBreakdown'),
          icon: Users,
          description: t('analytics.ageDistributionOfVoters'),
          color: '#10B981'
        };
      case 'ethnicity':
        return {
          title: t('analytics.ethnicityBreakdown'),
          icon: Target,
          description: t('analytics.ethnicDiversityOfVoters'),
          color: '#F59E0B'
        };
      default:
        return {
          title: t('analytics.voterDemographics'),
          icon: BarChart3,
          description: t('analytics.voterDemographics'),
          color: colors.brand.primary
        };
    }
  }, [type, colors.brand.primary]);

  // Fetch breakdown data
  useEffect(() => {
    if (!isOpen || !cardInfo || !pollNumber) return;

    const fetchBreakdownData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Build query parameters
        const params = new URLSearchParams({
          pollNumber,
          type,
          optionId: cardInfo.optionNumber.toString(),
          ...(selectedDate && { date: selectedDate.toISOString().split('T')[0] }),
          ...(locationFilter && locationFilter !== 'global' && { locationFilter })
        });

        // Add gender filter if not Total
        if (cardInfo.genderType !== 'T') {
          const genderMap = { M: 'male', F: 'female', O: 'other' };
          params.append('genderFilter', genderMap[cardInfo.genderType as keyof typeof genderMap]);
        }

        const response = await fetch(`/api/analytics/vdt/breakdown?${params}`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch ${type} breakdown data`);
        }

        const result = await response.json();

        setModalData(result);
      } catch (err) {
        console.error(`❌ Error fetching ${type} breakdown:`, err);
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBreakdownData();
  }, [isOpen, type, pollNumber, selectedCard, selectedDate, locationFilter, cardInfo]);


  if (!isOpen) return null;

  const IconComponent = modalConfig.icon;

  return createPortal(
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div 
        className="relative w-full max-w-5xl max-h-[95vh] overflow-hidden rounded-lg shadow-2xl flex flex-col"
        style={{ backgroundColor: colors.background.card }}
      >
        {/* Header */}
        <div 
          className="flex items-center justify-between p-6 border-b"
          style={{ borderColor: colors.ui.border }}
        >
          <div className="flex items-center gap-3">
            <div 
              className="p-2 rounded-lg"
              style={{ backgroundColor: modalConfig.color + '20' }}
            >
              <IconComponent 
                className="w-6 h-6" 
                style={{ color: modalConfig.color }}
              />
            </div>
            <div>
              <h2 
                className="text-xl font-semibold"
                style={{ color: colors.text.primary }}
              >
                {modalConfig.title}
              </h2>
              <p 
                className="text-sm"
                style={{ color: colors.text.secondary }}
              >
                {modalConfig.description} • {optionText} • {cardInfo?.genderType === 'T' ? t('analytics.allGenders') : cardInfo?.genderType === 'M' ? t('analytics.male') : cardInfo?.genderType === 'F' ? t('analytics.female') : t('analytics.other')}
              </p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-opacity-80 transition-colors"
            style={{ backgroundColor: colors.background.tertiary }}
          >
            <X className="w-5 h-5" style={{ color: colors.text.primary }} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-gray-600 rounded-full mx-auto mb-2 animate-spin" style={{ borderTopColor: 'transparent' }}></div>
                <p className="text-sm" style={{ color: colors.text.secondary }}>
                  {t('analytics.loading')} {type === 'location' ? t('analytics.locationBreakdown') : type === 'age' ? t('analytics.ageGroupBreakdown') : t('analytics.ethnicityBreakdown')}...
                </p>
              </div>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <p className="text-sm text-red-500 mb-4">{t('analytics.error')}: {error}</p>
                <button 
                  onClick={() => window.location.reload()}
                  className="px-4 py-2 text-sm rounded-md"
                  style={{ 
                    backgroundColor: colors.brand.primary, 
                    color: colors.text.inverse 
                  }}
                >
                  {t('analytics.retry')}
                </button>
              </div>
            </div>
          ) : modalData && modalData.data ? (
            <div className="space-y-6 w-full">
              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colors.background.secondary }}
                >
                  <div className="text-2xl font-bold" style={{ color: colors.text.primary }}>
                    {modalData.total.toLocaleString()}
                  </div>
                  <div className="text-sm" style={{ color: colors.text.secondary }}>
                    {t('analytics.totalVoters')}
                  </div>
                </div>
                <div 
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colors.background.secondary }}
                >
                  <div className="text-2xl font-bold" style={{ color: colors.text.primary }}>
                    {modalData.data.length}
                  </div>
                  <div className="text-sm" style={{ color: colors.text.secondary }}>
                    {type === 'location' ? t('analytics.countries') : type === 'age' ? t('analytics.ageGroups') : t('analytics.ethnicities')}
                  </div>
                </div>
                <div 
                  className="p-4 rounded-lg"
                  style={{ backgroundColor: colors.background.secondary }}
                >
                  <div className="text-lg font-bold" style={{ color: colors.text.primary }}>
                    {selectedDate ? selectedDate.toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    }) : t('analytics.today')}
                  </div>
                  <div className="text-sm" style={{ color: colors.text.secondary }}>
{t('analytics.queryDate')}
                  </div>
                </div>
              </div>

              {/* Chart section removed - data table provides complete breakdown */}

              {/* Data Table */}
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr style={{ borderBottom: `2px solid ${colors.ui.border}` }}>
                      <th 
                        className="text-left py-3 px-4 font-medium"
                        style={{ color: colors.text.primary }}
                      >
                        {type === 'location' ? t('analytics.country') : type === 'age' ? t('analytics.ageGroup') : t('analytics.ethnicity')}
                      </th>
                      <th 
                        className="text-right py-3 px-4 font-medium"
                        style={{ color: colors.text.primary }}
                      >
{t('analytics.votes')}
                      </th>
                      <th 
                        className="text-right py-3 px-4 font-medium"
                        style={{ color: colors.text.primary }}
                      >
{t('analytics.percentage')}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {modalData.data.map((item, index) => (
                      <tr 
                        key={item.label}
                        style={{ 
                          borderBottom: `1px solid ${colors.ui.border}`,
                          backgroundColor: index % 2 === 0 ? colors.background.primary : colors.background.secondary
                        }}
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2 min-w-0">
                            <div 
                              className="w-3 h-3 rounded-full flex-shrink-0"
                              style={{ backgroundColor: colors.brand.primary }}
                            />
                            <span 
                              className="truncate max-w-xs"
                              style={{ color: colors.text.primary }}
                              {...(item.label === 'N/A' && {
                                title: t('analytics.notAvailable'),
                                className: 'cursor-help truncate max-w-xs'
                              })}
                              title={item.label.length > 20 ? item.label : undefined}
                            >
                              {item.label}
                            </span>
                          </div>
                        </td>
                        <td className="text-right py-3 px-4">
                          <span className="font-semibold" style={{ color: colors.text.primary }}>
                            {item.count.toLocaleString()}
                          </span>
                        </td>
                        <td className="text-right py-3 px-4">
                          <span className="font-semibold" style={{ color: colors.text.primary }}>
                            {item.percentage.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <p className="text-sm" style={{ color: colors.text.secondary }}>
                No {type} data available
              </p>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
