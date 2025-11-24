/**
 * TimeBar-TB1.tsx
 * Version: 1.0.0-stable (Final Design)
 * 
 * TB1 - Immutable Base TimeBar Version
 * LOCKED - DO NOT MODIFY
 * 
 * CRITICAL DESIGN PRINCIPLES:
 * - TB1 ALWAYS starts with defaultFilter markers on load
 * - After initial load, TB1 responds to currentFilter prop changes
 * - TB1 fetches markers from poll.markers[effectiveFilter].milestones
 * - TB1 does NOT handle filter switching internally - components handle switching
 * - Components pass currentFilter to TB1 (defaultFilter or secondary)
 * 
 * ONLOAD BEHAVIOR:
 * - Always displays defaultFilter markers first (regardless of currentFilter prop)
 * - Uses isInitialLoad state to track initial load vs subsequent changes
 * - effectiveFilter starts as defaultFilter, then switches to currentFilter
 * 
 * FILTER INTEGRATION:
 * - Primary = defaultFilter (glo_bal, NIG_inc, etc.)
 * - Secondary = all other filters in poll.markers
 * - AA Page: Creates filters from PieChart, switches between available filters
 * - HeatMap Page: Automatically detects new filters, shows switching UI
 * 
 * VISUAL DESIGN:
 * - Always 2 base markers: "Poll Created" (0%) and "Today" (100%)
 * - Calculated markers from poll.markers[effectiveFilter].milestones
 * - Rectangular markers (not circular)
 * - Single thumb/handle that overlays selected marker
 * - Tooltips only (no labels) with 3-line format
 * - Blue when thumb on "Today", red when on historical markers
 * - Keyboard navigation with arrow keys
 * - Responsive design with Tailwind CSS
 * 
 * TOOLTIP FORMAT:
 * - Line 1: "Label: Date" (for all tooltips)
 * - Line 2: Filter info ONLY for Poll Created marker on filtered polls
 * - Line 3: Analytics (unique votes, total votes, sentiment changes, volatility)
 * 
 * INTEGRATION POINTS:
 * - PollAnalytics.tsx (Advanced Analytics page)
 * - HeatMap.tsx (HeatMap page)
 * - Any other components requiring TimeBar functionality
 * 
 * Created: [Current Date]
 * Status: LOCKED - DO NOT MODIFY
 * 
 * Usage:
 * - Import this as the base TimeBar component
 * - Extend this for TB2 (HeatMap), TB3 (Analytics), etc.
 * - Never modify this file directly
 */

import React, { useState, useEffect, useRef } from 'react';
import { SimpleChevronLeft as ChevronLeft, SimpleChevronRight as ChevronRight } from '@/components/ui/SimpleIcons';
import { createPortal } from 'react-dom';
import { useTranslation } from '@/contexts/TranslationContext';
import { useTheme } from '@/contexts/ThemeContext';
import { getCountryName } from '@trudat/shared';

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
  // Filter support (components handle switching)
  currentFilter?: string; // Current active filter (defaultFilter or secondary)
}

function getCalculatedMarkers(poll: any, currentFilter?: string, useDefaultFilter: boolean = false): Marker[] {
  // TB1 ALWAYS starts with defaultFilter on load, then switches based on user selection
  const activeFilter = useDefaultFilter ? (poll?.defaultFilter || 'glo_bal') : (currentFilter || poll?.defaultFilter || 'glo_bal');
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
    filterType: activeFilter, // Use the actual current filter
    filterInfo: getFilterInfo(activeFilter), // Get proper filter info
  }));
}

// Helper function to get filter information
function getFilterInfo(filterType: string): string {
  switch (filterType) {
    case 'glo_bal':
      return '';
    case 'NGA_inc':
      return 'Nigeria Only';
    case 'NGA_exc':
      return 'Excluding Nigeria';
    case 'USA_inc':
      return 'United States Only';
    case 'USA_exc':
      return 'Excluding United States';
    case 'GBR_inc':
      return 'United Kingdom Only';
    case 'GBR_exc':
      return 'Excluding United Kingdom';
    case 'JPN_inc':
      return 'Japan Only';
    case 'JPN_exc':
      return 'Excluding Japan';
    case 'DEU_inc':
      return 'Germany Only';
    case 'DEU_exc':
      return 'Excluding Germany';
    case 'FRA_inc':
      return 'France Only';
    case 'FRA_exc':
      return 'Excluding France';
    case 'CAN_inc':
      return 'Canada Only';
    case 'CAN_exc':
      return 'Excluding Canada';
    case 'AUS_inc':
      return 'Australia Only';
    case 'AUS_exc':
      return 'Excluding Australia';
    case 'IND_inc':
      return 'India Only';
    case 'IND_exc':
      return 'Excluding India';
    case 'BRA_inc':
      return 'Brazil Only';
    case 'BRA_exc':
      return 'Excluding Brazil';
    case 'CHN_inc':
      return 'China Only';
    case 'CHN_exc':
      return 'Excluding China';
    case 'RUS_inc':
      return 'Russia Only';
    case 'RUS_exc':
      return 'Excluding Russia';
    case 'MEX_inc':
      return 'Mexico Only';
    case 'MEX_exc':
      return 'Excluding Mexico';
    case 'ITA_inc':
      return 'Italy Only';
    case 'ITA_exc':
      return 'Excluding Italy';
    case 'ESP_inc':
      return 'Spain Only';
    case 'ESP_exc':
      return 'Excluding Spain';
    case 'KOR_inc':
      return 'South Korea Only';
    case 'KOR_exc':
      return 'Excluding South Korea';
    case 'SAU_inc':
      return 'Saudi Arabia Only';
    case 'SAU_exc':
      return 'Excluding Saudi Arabia';
    case 'TUR_inc':
      return 'Turkey Only';
    case 'TUR_exc':
      return 'Excluding Turkey';
    case 'EGY_inc':
      return 'Egypt Only';
    case 'EGY_exc':
      return 'Excluding Egypt';
    case 'GHA_inc':
      return 'Ghana Only';
    case 'GHA_exc':
      return 'Excluding Ghana';
    case 'KEN_inc':
      return 'Kenya Only';
    case 'KEN_exc':
      return 'Excluding Kenya';
    case 'ZAF_inc':
      return 'South Africa Only';
    case 'ZAF_exc':
      return 'Excluding South Africa';
    default:
      // For any other filter, try to parse it
      const [countryCode, mode] = filterType.split('_');
      if (countryCode && mode) {
        const countryName = getCountryName(countryCode);
        const modeText = mode === 'inc' ? 'Only' : 'Excluding';
        return `${countryName} ${modeText}`;
      }
      return filterType.replace('_', ' ').toUpperCase();
  }
}

// Helper function to get country name from ISO code
function getCountryNameFromCode(countryCode: string): string {
  const countryMap: Record<string, string> = {
    'NGA': 'Nigeria',
    'USA': 'United States',
    'GBR': 'United Kingdom',
    'JPN': 'Japan',
    'DEU': 'Germany',
    'FRA': 'France',
    'CAN': 'Canada',
    'AUS': 'Australia',
    'IND': 'India',
    'BRA': 'Brazil',
    'CHN': 'China',
    'RUS': 'Russia',
    'MEX': 'Mexico',
    'ITA': 'Italy',
    'ESP': 'Spain',
    'KOR': 'South Korea',
    'SAU': 'Saudi Arabia',
    'TUR': 'Turkey',
    'EGY': 'Egypt',
    'GHA': 'Ghana',
    'KEN': 'Kenya',
    'ZAF': 'South Africa',
    'MAR': 'Morocco',
    'DZA': 'Algeria',
    'TUN': 'Tunisia',
    'LBY': 'Libya',
    'SDN': 'Sudan',
    'ETH': 'Ethiopia',
    'UGA': 'Uganda',
    'TZA': 'Tanzania',
    'MOZ': 'Mozambique',
    'MDG': 'Madagascar',
    'CMR': 'Cameroon',
    'CIV': 'Ivory Coast',
    'BFA': 'Burkina Faso',
    'MLI': 'Mali',
    'NER': 'Niger',
    'TCD': 'Chad',
    'SEN': 'Senegal',
    'GIN': 'Guinea',
    'SLE': 'Sierra Leone',
    'LBR': 'Liberia',
    'GMB': 'Gambia',
    'GNB': 'Guinea-Bissau',
    'CPV': 'Cape Verde',
    'STP': 'São Tomé and Príncipe',
    'GNQ': 'Equatorial Guinea',
    'GAB': 'Gabon',
    'COG': 'Republic of the Congo',
    'COD': 'Democratic Republic of the Congo',
    'CAF': 'Central African Republic',
    'AGO': 'Angola',
    'ZMB': 'Zambia',
    'ZWE': 'Zimbabwe',
    'BWA': 'Botswana',
    'NAM': 'Namibia',
    'LSO': 'Lesotho',
    'SWZ': 'Eswatini',
    'MWI': 'Malawi',
    'RWA': 'Rwanda',
    'BDI': 'Burundi',
    'DJI': 'Djibouti',
    'SOM': 'Somalia',
    'ERI': 'Eritrea',
    'SSD': 'South Sudan',
    'SYC': 'Seychelles',
    'MUS': 'Mauritius',
    'COM': 'Comoros',
    'MYT': 'Mayotte',
    'REU': 'Réunion',
    'SHN': 'Saint Helena',
    'IOT': 'British Indian Ocean Territory',
    'ATF': 'French Southern Territories',
    'HMD': 'Heard Island and McDonald Islands',
    'BVT': 'Bouvet Island',
    'SGS': 'South Georgia and the South Sandwich Islands',
    'FLK': 'Falkland Islands',
    'ATA': 'Antarctica',
    'AIA': 'Anguilla',
    'ATG': 'Antigua and Barbuda',
    'ABW': 'Aruba',
    'BHS': 'Bahamas',
    'BRB': 'Barbados',
    'BLZ': 'Belize',
    'BMU': 'Bermuda',
    'VGB': 'British Virgin Islands',
    'CYM': 'Cayman Islands',
    'CRI': 'Costa Rica',
    'CUB': 'Cuba',
    'CUW': 'Curaçao',
    'DMA': 'Dominica',
    'DOM': 'Dominican Republic',
    'SLV': 'El Salvador',
    'GRD': 'Grenada',
    'GLP': 'Guadeloupe',
    'GTM': 'Guatemala',
    'HTI': 'Haiti',
    'HND': 'Honduras',
    'JAM': 'Jamaica',
    'MTQ': 'Martinique',
    'MSR': 'Montserrat',
    'NIC': 'Nicaragua',
    'PAN': 'Panama',
    'PRI': 'Puerto Rico',
    'BLM': 'Saint Barthélemy',
    'KNA': 'Saint Kitts and Nevis',
    'LCA': 'Saint Lucia',
    'MAF': 'Saint Martin',
    'SPM': 'Saint Pierre and Miquelon',
    'VCT': 'Saint Vincent and the Grenadines',
    'SXM': 'Sint Maarten',
    'TTO': 'Trinidad and Tobago',
    'TCA': 'Turks and Caicos Islands',
    'VIR': 'U.S. Virgin Islands',
    'ARG': 'Argentina',
    'BOL': 'Bolivia',
    'CHL': 'Chile',
    'COL': 'Colombia',
    'ECU': 'Ecuador',
    'GUY': 'Guyana',
    'PRY': 'Paraguay',
    'PER': 'Peru',
    'SUR': 'Suriname',
    'URY': 'Uruguay',
    'VEN': 'Venezuela',
    'AFG': 'Afghanistan',
    'ARM': 'Armenia',
    'AZE': 'Azerbaijan',
    'BHR': 'Bahrain',
    'BGD': 'Bangladesh',
    'BTN': 'Bhutan',
    'BRN': 'Brunei',
    'KHM': 'Cambodia',
    'LKA': 'Sri Lanka',
    'GEO': 'Georgia',
    'IDN': 'Indonesia',
    'IRN': 'Iran',
    'IRQ': 'Iraq',
    'ISR': 'Israel',
    'JOR': 'Jordan',
    'KAZ': 'Kazakhstan',
    'KWT': 'Kuwait',
    'KGZ': 'Kyrgyzstan',
    'LAO': 'Laos',
    'LBN': 'Lebanon',
    'MYS': 'Malaysia',
    'MDV': 'Maldives',
    'MNG': 'Mongolia',
    'MMR': 'Myanmar',
    'NPL': 'Nepal',
    'PRK': 'North Korea',
    'OMN': 'Oman',
    'PAK': 'Pakistan',
    'PSE': 'Palestine',
    'PHL': 'Philippines',
    'QAT': 'Qatar',
    'SGP': 'Singapore',
    'SYR': 'Syria',
    'TJK': 'Tajikistan',
    'THA': 'Thailand',
    'TKM': 'Turkmenistan',
    'ARE': 'United Arab Emirates',
    'UZB': 'Uzbekistan',
    'VNM': 'Vietnam',
    'YEM': 'Yemen',
    'TWN': 'Taiwan',
    'HKG': 'Hong Kong',
    'MAC': 'Macau',
    'MNP': 'Northern Mariana Islands',
    'GUM': 'Guam',
    'ASM': 'American Samoa',
    'COK': 'Cook Islands',
    'FJI': 'Fiji',
    'PYF': 'French Polynesia',
    'KIR': 'Kiribati',
    'MHL': 'Marshall Islands',
    'FSM': 'Micronesia',
    'NRU': 'Nauru',
    'NCL': 'New Caledonia',
    'NZL': 'New Zealand',
    'NIU': 'Niue',
    'NFK': 'Norfolk Island',
    'PLW': 'Palau',
    'PNG': 'Papua New Guinea',
    'PCN': 'Pitcairn Islands',
    'WSM': 'Samoa',
    'SLB': 'Solomon Islands',
    'TKL': 'Tokelau',
    'TON': 'Tonga',
    'TUV': 'Tuvalu',
    'VUT': 'Vanuatu',
    'WLF': 'Wallis and Futuna',
    'ALB': 'Albania',
    'AND': 'Andorra',
    'AUT': 'Austria',
    'BLR': 'Belarus',
    'BEL': 'Belgium',
    'BIH': 'Bosnia and Herzegovina',
    'BGR': 'Bulgaria',
    'HRV': 'Croatia',
    'CYP': 'Cyprus',
    'CZE': 'Czech Republic',
    'DNK': 'Denmark',
    'EST': 'Estonia',
    'FIN': 'Finland',
    'GRC': 'Greece',
    'HUN': 'Hungary',
    'ISL': 'Iceland',
    'IRL': 'Ireland',
    'LVA': 'Latvia',
    'LIE': 'Liechtenstein',
    'LTU': 'Lithuania',
    'LUX': 'Luxembourg',
    'MKD': 'North Macedonia',
    'MLT': 'Malta',
    'MDA': 'Moldova',
    'MCO': 'Monaco',
    'MNE': 'Montenegro',
    'NLD': 'Netherlands',
    'NOR': 'Norway',
    'POL': 'Poland',
    'PRT': 'Portugal',
    'ROU': 'Romania',
    'SMR': 'San Marino',
    'SRB': 'Serbia',
    'SVK': 'Slovakia',
    'SVN': 'Slovenia',
    'CHE': 'Switzerland',
    'UKR': 'Ukraine',
    'VAT': 'Vatican City'
  };
  
  return countryMap[countryCode] || countryCode; // Return original code if not found
}

function getTooltip(marker: Marker, idx: number, isDefaultFilter: boolean, isPollCreated: boolean, filterType: string | undefined, filterInfo: string | undefined, analytics?: any, t?: (key: string, params?: { [key: string]: string | number }) => string) {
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
    lines.push(filterInfo || 'Results filtered');
  } else {
    // For all other markers, leave line 2 blank for spacing
    lines.push('');
  }

  // Third line: Analytics (always present for calculated markers)
  if (analytics) {
    const uniqueVotesText = t ? t('polls.markerTooltip.uniqueVotes') : 'unique votes';
    const totalVotesText = t ? t('polls.markerTooltip.totalVotes') : 'total votes';
    const sentimentChangesText = t ? t('polls.markerTooltip.sentimentChanges') : 'sentiment changes';
    const volatilityText = t ? t('polls.markerTooltip.volatility') : 'volatility';
    
    lines.push(`${analytics.uniqueVoters || 0} ${uniqueVotesText}, ${analytics.totalVotes || 0} ${totalVotesText}`);
    lines.push(`${analytics.sentimentChanges || 0} ${sentimentChangesText}, ${(analytics.volatility || 0).toFixed(2)}% ${volatilityText}`);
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
  
  // TB1 Runtime Protection
  if (process.env.NODE_ENV === 'development') {
    // TB1 Loaded - Immutable Base TimeBar Version
  }

  // TB1 ALWAYS starts with defaultFilter on load
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [effectiveFilter, setEffectiveFilter] = useState<string>('glo_bal');

  // On initial load, always use defaultFilter
  useEffect(() => {
    if (isInitialLoad && props.poll?.defaultFilter) {
      setEffectiveFilter(props.poll.defaultFilter);
      setIsInitialLoad(false);
      // TB1: Initial load with defaultFilter
    }
  }, [props.poll, isInitialLoad]);

  // After initial load, respond to currentFilter changes
  useEffect(() => {
    if (!isInitialLoad && props.currentFilter) {
      setEffectiveFilter(props.currentFilter);
      // TB1: Switching to filter
    }
  }, [props.currentFilter, isInitialLoad]);

  // Create base markers with translation keys
  const baseMarkers: Marker[] = [
    { 
      label: t('polls.markerTooltip.pollCreated'), 
      position: 0, 
      date: (props.poll && props.poll.createdAt) ? new Date(props.poll.createdAt) : new Date(), 
      tooltip: `${t('polls.markerTooltip.pollCreated')}: Jan 01, 2025`, 
      filterType: 'glo_bal' 
    },
    { 
      label: t('polls.markerTooltip.today'), 
      position: 100, 
      date: new Date(), 
      tooltip: `${t('polls.markerTooltip.today')}: ${new Date().toLocaleDateString()}`, 
      filterType: effectiveFilter 
    },
  ];
  
  const calculatedMarkers = props.isLoggedIn ? getCalculatedMarkers(props.poll, effectiveFilter, isInitialLoad) : [];
  const markers: Marker[] = [baseMarkers[0], ...calculatedMarkers, baseMarkers[1]];
  const [selectedIndex, setSelectedIndex] = useState(markers.length - 1); // Default to Today
  const isTodaySelected = selectedIndex === markers.length - 1;

  // Reset to TODAY marker when filter changes
  useEffect(() => {
    setSelectedIndex(markers.length - 1); // Always go to TODAY marker when filter changes
  }, [effectiveFilter, markers.length]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{ x: number; y: number } | null>(null);
  const markerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [todayData, setTodayData] = useState<any>(null);

  // Determine filter type for tooltips
  const filterType = effectiveFilter;
  const filterInfo = getFilterInfo(effectiveFilter);
  const isDefaultFilter = effectiveFilter === 'glo_bal';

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
    if (props.onDateChange && markers[selectedIndex]) {
      props.onDateChange(markers[selectedIndex].date, selectedIndex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedIndex, markers.length]);

  // Clamp selectedIndex when markers array size changes to avoid undefined access
  useEffect(() => {
    if (selectedIndex > markers.length - 1) {
      setSelectedIndex(Math.max(0, markers.length - 1));
    }
  }, [markers.length]);

  // Filter support (components handle switching)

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
      <div className="timebar-container flex items-center p-4 rounded-lg w-full" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover, borderWidth: '1px', boxShadow: colors.ui.shadow }}>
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

      {/* Filter switching handled by parent components */}

      {/* Tooltip Portal */}
      {hoveredIndex !== null && markers[hoveredIndex] && tooltipPosition && createPortal(
        <div
          className="fixed z-50 px-3 py-2 text-sm rounded-lg shadow-lg pointer-events-none"
          style={{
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
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900" />
        </div>,
        document.body
      )}
    </>
  );
};

export default TimeBar; 