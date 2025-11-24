/**
 * TimeBar.tsx - CURRENT VERSION (TB1)
 * 
 * This file contains the current working TimeBar implementation.
 * For future development, use TimeBar-TB1.tsx as the immutable base.
 * 
 * TB1 Features:
 * - Fetches markers from poll.markers[defaultFilter].milestones
 * - Blue/red color transitions based on Today vs historical
 * - Rectangular markers with portal-based tooltips
 * - Navigation arrows and keyboard support
 * - Tailwind CSS styling
 * 
 * For TB2 (HeatMap) and TB3 (Analytics) versions:
 * - Import from TimeBar-TB1.tsx
 * - Extend the base functionality
 * - Never modify TimeBar-TB1.tsx directly
 */

import React, { useState, useEffect, useRef } from 'react';
import { SimpleChevronLeft as ChevronLeft, SimpleChevronRight as ChevronRight } from '@/components/ui/SimpleIcons';
import { createPortal } from 'react-dom';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';

interface Marker {
  label: string;
  position: number;
  date: Date;
  tooltip?: string;
  eventType?: string;
  analytics?: any;
  filterType?: string;
  filterInfo?: string;
}

interface TimeBarProps {
  poll: any;
  pollNumber: string;
  userLevel: number;
  isLoggedIn: boolean;
  startDate: Date;
  endDate: Date;
  currentDate: Date;
  onMarkersUpdate?: (markers: Marker[]) => void;
  isLocationFiltered?: boolean;
  locationFilter?: string | null;
  filterMode?: 'include' | 'exclude';
  onDateChange?: (date: Date, selectedMarkerIndex?: number) => void;
  isPollCreator?: boolean;
  isShared?: boolean;
  isFullscreen?: boolean;
  currentFilter?: string; // Current active filter (defaultFilter or adhoc filter)
}

function getCalculatedMarkers(poll: any, currentFilter?: string): Marker[] {
  const activeFilter = currentFilter || poll?.defaultFilter || 'glo_bal';
  const milestones = poll?.markers?.[activeFilter]?.milestones || [];
  
  // Filter out base markers that are handled by TimeBar components
  const filteredMilestones = milestones.filter((m: any) => {
    const isBaseMarker = m.type === 'poll_created' || 
                        m.type === 'today' ||
                        m.label === 'Poll Created' ||
                        m.label === 'Today' ||
                        m.label === 'Created';
    
    if (isBaseMarker) {
    }
    
    return !isBaseMarker;
  });
  
  return filteredMilestones.map((m: any, i: number) => ({
    label: m.label || m.eventTitle || `Marker ${i + 1}`,
    position: i, // Position will be distributed evenly by TimeBar
    date: m.date ? new Date(m.date) : new Date(),
    analytics: m.data ? {
      uniqueVoters: m.data.uniqueVoters,
      totalVotes: m.data.totalVotes,
      sentimentChanges: m.data.sentimentChanges,
      volatility: m.data.volatility,
    } : undefined,
    tooltip: m.data?.tooltip, // fallback to pre-formatted if needed
    eventType: m.type,
    filterType: activeFilter,
    filterInfo: activeFilter,
  }));
}

function getTooltip(marker: Marker, idx: number, isDefaultFilter: boolean, isPollCreated: boolean, filterType: string | undefined, filterInfo: string | undefined, analytics?: any, t?: any) {
  // Check if label is a known translation key and translate it
  let labelText = marker.label;
  if (t) {
    // Check for common translation keys
    if (marker.label === 'Yesterday') {
      labelText = t('polls.markerTooltip.yesterday');
    } else if (marker.label === 'Poll Created') {
      labelText = t('polls.markerTooltip.pollCreated');
    } else if (marker.label === 'Today') {
      labelText = t('polls.markerTooltip.today');
    }
  }
  
  // First line: Label: Date (for all tooltips)
  let lines = [`${labelText}: ${marker.date.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}`];

  // Second line: Filter info ONLY for Poll Created marker on filtered polls
  if (isPollCreated && filterType && filterType !== 'glo_bal') {
    lines.push(filterInfo || (t ? t('polls.locationFilter.by', { country: filterType }) : 'Results filtered'));
  } else {
    // For all other markers, leave line 2 blank for spacing
    lines.push('');
  }

  // Third line: Analytics (always present for calculated markers)
  if (analytics) {
    const uniqueVotesText = t ? t('polls.uniqueVotes') : 'unique votes';
    const totalVotesText = t ? t('common.votes') : 'total votes';
    const sentimentChangesText = t ? t('polls.sentimentChanges') : 'sentiment changes';
    const volatilityText = t ? t('polls.volatility') : 'volatility';
    
    lines.push(`${analytics.uniqueVoters || 0} ${uniqueVotesText}, ${analytics.totalVotes || 0} ${totalVotesText}`);
    lines.push(`${analytics.sentimentChanges || 0} ${sentimentChangesText}, ${analytics.volatility || 0}% ${volatilityText}`);
  }

  // Always return exactly 3 lines (add blank lines if needed)
  while (lines.length < 3) lines.push('');
  return lines;
}

// Helper to calculate max value for BarChart scaling
function getMaxVotesForScaling(markers: Marker[]): number {
  return Math.max(
    ...markers.map(m => m.analytics?.totalVotes || 0)
  );
}

const TimeBar: React.FC<TimeBarProps> = (props) => {
  const { t } = useTranslation();
  const { colors } = useTheme();
  
  // Determine the current filter for markers - use currentFilter prop if provided, otherwise use poll's defaultFilter
  const currentFilter = props.currentFilter || props.poll?.defaultFilter || 'glo_bal';
  
  // Create base markers with translation keys
  const baseMarkers: Marker[] = [
    { 
      label: t('polls.markerTooltip.pollCreated'), 
      position: 0, 
      date: props.poll?.createdAt ? new Date(props.poll.createdAt) : new Date(), 
      tooltip: `${t('polls.markerTooltip.pollCreated')}: Jan 01, 2025`, 
      filterType: 'glo_bal' 
    },
    { 
      label: t('polls.markerTooltip.today'), 
      position: 100, 
      date: new Date(), 
      tooltip: `${t('polls.markerTooltip.today')}: ${new Date().toLocaleDateString()}`, 
      filterType: currentFilter 
    },
  ];
  
  const calculatedMarkers = props.isLoggedIn ? getCalculatedMarkers(props.poll, currentFilter) : [];
  const markers: Marker[] = [baseMarkers[0], ...calculatedMarkers, baseMarkers[1]];
  const [selectedIndex, setSelectedIndex] = useState(markers.length - 1); // Default to Today
  const isTodaySelected = selectedIndex === markers.length - 1;

  // Reset to TODAY marker when filter changes
  useEffect(() => {
    setSelectedIndex(markers.length - 1); // Always go to TODAY marker when filter changes
  }, [currentFilter, markers.length]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  const markerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [todayData, setTodayData] = useState<any>(null);

  // Determine filter type for tooltips - use the same filter as the markers
  const filterType = props.poll?.filterType || 'glo_bal';
  const filterInfo = props.poll?.filterInfo || '';
  const isDefaultFilter = currentFilter === 'glo_bal';

  // Use database values directly for Today marker (much more efficient)
  useEffect(() => {
    if (!props.poll) return;
    
    // Use database values directly since they are now correctly filtered
    const todayDataFromDB = {
      totalVotes: props.poll.voteCount || 0,
      totalUniqueVotes: props.poll.uniqueVoterCount || 0,
      // Calculate derived values
      sentimentChanges: (props.poll.voteCount || 0) - (props.poll.uniqueVoterCount || 0),
      volatility: props.poll.uniqueVoterCount > 0 ? 
        Math.round(((props.poll.voteCount - props.poll.uniqueVoterCount) / props.poll.uniqueVoterCount) * 100) : 0
    };
    
    setTodayData(todayDataFromDB);
  }, [props.poll]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement && markerRefs.current.includes(document.activeElement as HTMLDivElement)) {
        if (e.key === 'ArrowLeft' && selectedIndex > 0) {
          setSelectedIndex(selectedIndex - 1);
        } else if (e.key === 'ArrowRight' && selectedIndex < markers.length - 1) {
          setSelectedIndex(selectedIndex + 1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, markers.length]);

  // Always call onDateChange on mount and when selectedIndex changes
  useEffect(() => {
    if (props.onDateChange) {
      props.onDateChange(markers[selectedIndex].date, selectedIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex, markers.length]);

  // Arrow navigation
  const canGoLeft = selectedIndex > 0;
  const canGoRight = selectedIndex < markers.length - 1;
  const handleArrowLeft = () => canGoLeft && setSelectedIndex(selectedIndex - 1);
  const handleArrowRight = () => canGoRight && setSelectedIndex(selectedIndex + 1);

  useEffect(() => {
    if (props.onMarkersUpdate) {
      props.onMarkersUpdate(markers);
    }
    // Optionally, you can expose getMaxVotesForScaling(markers) to parent for BarChart scaling
    // Example: props.onMarkersUpdate && props.onMarkersUpdate(markers, getMaxVotesForScaling(markers));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [markers.length]);

  const handleMarkerHover = (index: number, element: HTMLElement) => {
    setHoveredIndex(index);
    const rect = element.getBoundingClientRect();
    setTooltipPosition({
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
  };

  const handleMarkerLeave = () => {
    setHoveredIndex(null);
    setTooltipPosition(null);
  };

  return (
    <>
    <div className="timebar-container flex items-center p-4 bg-card border border-ui-border rounded-lg shadow-ui-shadow w-full">
        {/* Left Arrow */}
        <button
          onClick={handleArrowLeft}
          disabled={!canGoLeft}
          aria-label="Previous marker"
        className={`p-2 rounded-full transition-colors duration-200 ${
            canGoLeft 
            ? 'text-text-secondary hover:text-brand-primary hover:bg-hover-secondary' 
            : 'text-text-secondary opacity-50 cursor-not-allowed'
        }`}
      >
        <ChevronLeft size={20} />
        </button>

      {/* Timeline Container */}
        <div className="flex-1 mx-4 relative">
        {/* Timeline Line - Blue for "Today", Red for historical */}
        <div 
          className={`absolute top-1/2 left-0 right-0 h-0.5 transform -translate-y-1/2 transition-colors duration-300 ${
            isTodaySelected ? 'bg-blue-500' : 'bg-red-500'
          }`}
        />
        
        {/* Markers Container */}
        <div className="flex justify-center items-center relative h-6">
            {markers.map((marker, idx) => {
              const isSelected = selectedIndex === idx;
              const isHovered = hoveredIndex === idx;
              const leftPercent = (idx / (markers.length - 1)) * 100;
              const isPollCreated = idx === 0;
            
            return (
              <div
                  key={marker.label + idx}
                  ref={el => (markerRefs.current[idx] = el)}
                  tabIndex={0}
                  aria-label={marker.label}
                className="absolute transform -translate-x-1/2 cursor-pointer group"
                  style={{ left: `${leftPercent}%` }}
                  onClick={() => setSelectedIndex(idx)}
                  onMouseEnter={(e) => handleMarkerHover(idx, e.currentTarget)}
                onMouseLeave={handleMarkerLeave}
                  onFocus={() => handleMarkerHover(idx, markerRefs.current[idx]!)}
                  onBlur={handleMarkerLeave}
              >
                {/* Marker */}
                <div className={`w-2 h-3 border-2 shadow-lg rounded-sm transition-all duration-200 ${
                  isSelected 
                    ? isTodaySelected 
                    ? 'bg-blue-500 border-white' 
                      : 'bg-red-500 border-white'
                    : isTodaySelected 
                      ? 'bg-blue-400' 
                      : 'bg-red-400'
                }`} />
              </div>
            );
          })}
        </div>
      </div>

        {/* Right Arrow */}
        <button
          onClick={handleArrowRight}
          disabled={!canGoRight}
          aria-label="Next marker"
          className={`p-2 rounded-full transition-colors duration-200 ${
            canGoRight 
              ? 'text-text-secondary hover:text-brand-primary hover:bg-hover-secondary' 
              : 'text-text-secondary opacity-50 cursor-not-allowed'
          }`}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Tooltip Portal */}
      {hoveredIndex !== null && markers[hoveredIndex] && tooltipPosition && createPortal(
        <div
          className="fixed px-3 py-2 text-sm rounded-lg shadow-lg pointer-events-none"
          style={{
            zIndex: 2147483648,
            color: colors.text.primary,
            backgroundColor: colors.background.card,
            borderColor: colors.ui.borderHover,
            borderWidth: '1px',
            left: tooltipPosition.x,
            top: tooltipPosition.y,
            transform: 'translateX(-50%) translateY(-100%)',
            minWidth: 60,
            maxWidth: 260,
            width: 'min(90vw, 260px)',
            maxHeight: 180,
            overflowY: 'auto',
            textAlign: 'left',
            lineHeight: 1.6,
            whiteSpace: 'pre-line',
          }}
        >
          {getTooltip(
            markers[hoveredIndex],
            hoveredIndex,
            isDefaultFilter,
            hoveredIndex === 0,
            filterType,
            filterInfo,
            hoveredIndex === markers.length - 1 && todayData ? {
              totalVotes: todayData.totalVotes,
              uniqueVoters: todayData.totalUniqueVotes,
              sentimentChanges: todayData.totalVotes - todayData.totalUniqueVotes,
              volatility: todayData.totalUniqueVotes > 0 ? Math.round(((todayData.totalVotes - todayData.totalUniqueVotes) / todayData.totalUniqueVotes) * 100) : 0
            } : markers[hoveredIndex].analytics,
            t
          ).map((line, i) => (
            <div 
              key={i} 
              className={i === 0 ? "font-medium" : "text-xs"}
              style={{ 
                color: i === 0 ? colors.text.primary : colors.text.secondary,
                marginBottom: i < 2 ? 4 : 0 
              }}
            >
              {line}
            </div>
          ))}
          
          {/* Arrow pointing down */}
          <div 
            className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent"
            style={{ borderTopColor: colors.background.card }}
          />
        </div>,
        document.body
      )}
    </>
  );
};

export default TimeBar; 