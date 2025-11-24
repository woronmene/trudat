'use client';

import React, { useState, useEffect } from 'react';
import { Filter, Search, BarChart3, Users, MapPin, Calendar, Target, Globe, Map } from 'lucide-react';

interface AnalyticsQueryBuilderProps {
  pollNumber: string;
  onQueryChange: (query: AnalyticsQuery) => void;
}

export interface AnalyticsQuery {
  filters: {
    gender?: string[];
    ageRanges?: string[];
    locations?: string[];
    options?: string[];
    dateRange?: {
      start: Date;
      end: Date;
    };
    geographicFilters?: {
      continents?: string[];
      countries?: string[];
      cities?: string[];
    };
  };
  groupBy?: string[];
  sortBy?: {
    field: string;
    order: 'asc' | 'desc';
  };
}

interface FilterOption {
  id: string;
  label: string;
  value: string;
  count?: number;
}

// Pre-prepared geographic data
const GEOGRAPHIC_DATA = {
  continents: [
    { id: 'africa', label: 'Africa', value: 'africa' },
    { id: 'asia', label: 'Asia', value: 'asia' },
    { id: 'europe', label: 'Europe', value: 'europe' },
    { id: 'north-america', label: 'North America', value: 'north-america' },
    { id: 'south-america', label: 'South America', value: 'south-america' },
    { id: 'australia', label: 'Australia', value: 'australia' },
    { id: 'antarctica', label: 'Antarctica', value: 'antarctica' }
  ],
  countries: [
    { id: 'nigeria', label: 'Nigeria', value: 'nigeria', continent: 'africa' },
    { id: 'ghana', label: 'Ghana', value: 'ghana', continent: 'africa' },
    { id: 'kenya', label: 'Kenya', value: 'kenya', continent: 'africa' },
    { id: 'south-africa', label: 'South Africa', value: 'south-africa', continent: 'africa' },
    { id: 'egypt', label: 'Egypt', value: 'egypt', continent: 'africa' },
    { id: 'usa', label: 'United States', value: 'usa', continent: 'north-america' },
    { id: 'canada', label: 'Canada', value: 'canada', continent: 'north-america' },
    { id: 'uk', label: 'United Kingdom', value: 'uk', continent: 'europe' },
    { id: 'germany', label: 'Germany', value: 'germany', continent: 'europe' },
    { id: 'france', label: 'France', value: 'france', continent: 'europe' },
    { id: 'china', label: 'China', value: 'china', continent: 'asia' },
    { id: 'india', label: 'India', value: 'india', continent: 'asia' },
    { id: 'japan', label: 'Japan', value: 'japan', continent: 'asia' },
    { id: 'brazil', label: 'Brazil', value: 'brazil', continent: 'south-america' },
    { id: 'argentina', label: 'Argentina', value: 'argentina', continent: 'south-america' },
    { id: 'australia', label: 'Australia', value: 'australia', continent: 'australia' }
  ],
  cities: [
    { id: 'lagos', label: 'Lagos', value: 'lagos', country: 'nigeria' },
    { id: 'abuja', label: 'Abuja', value: 'abuja', country: 'nigeria' },
    { id: 'kano', label: 'Kano', value: 'kano', country: 'nigeria' },
    { id: 'ibadan', label: 'Ibadan', value: 'ibadan', country: 'nigeria' },
    { id: 'port-harcourt', label: 'Port Harcourt', value: 'port-harcourt', country: 'nigeria' },
    { id: 'accra', label: 'Accra', value: 'accra', country: 'ghana' },
    { id: 'nairobi', label: 'Nairobi', value: 'nairobi', country: 'kenya' },
    { id: 'johannesburg', label: 'Johannesburg', value: 'johannesburg', country: 'south-africa' },
    { id: 'cairo', label: 'Cairo', value: 'cairo', country: 'egypt' },
    { id: 'new-york', label: 'New York', value: 'new-york', country: 'usa' },
    { id: 'los-angeles', label: 'Los Angeles', value: 'los-angeles', country: 'usa' },
    { id: 'toronto', label: 'Toronto', value: 'toronto', country: 'canada' },
    { id: 'london', label: 'London', value: 'london', country: 'uk' },
    { id: 'berlin', label: 'Berlin', value: 'berlin', country: 'germany' },
    { id: 'paris', label: 'Paris', value: 'paris', country: 'france' },
    { id: 'beijing', label: 'Beijing', value: 'beijing', country: 'china' },
    { id: 'mumbai', label: 'Mumbai', value: 'mumbai', country: 'india' },
    { id: 'tokyo', label: 'Tokyo', value: 'tokyo', country: 'japan' },
    { id: 'sao-paulo', label: 'São Paulo', value: 'sao-paulo', country: 'brazil' },
    { id: 'buenos-aires', label: 'Buenos Aires', value: 'buenos-aires', country: 'argentina' },
    { id: 'sydney', label: 'Sydney', value: 'sydney', country: 'australia' }
  ]
};

export default function AnalyticsQueryBuilder({ pollNumber, onQueryChange }: AnalyticsQueryBuilderProps) {
  const [query, setQuery] = useState<AnalyticsQuery>({
    filters: {},
    groupBy: [],
    sortBy: { field: 'count', order: 'desc' }
  });
  
  const [availableFilters, setAvailableFilters] = useState<{
    genders: FilterOption[];
    ageRanges: FilterOption[];
    locations: FilterOption[];
    options: FilterOption[];
  }>({
    genders: [],
    ageRanges: [],
    locations: [],
    options: []
  });
  
  const [isLoading, setIsLoading] = useState(false);
  const [activeSection, setActiveSection] = useState<'basic' | 'geographic' | 'advanced'>('basic');

  // Load available filter options
  useEffect(() => {
    const loadFilterOptions = async () => {
      if (!pollNumber || pollNumber === 'all') return;
      
      setIsLoading(true);
      try {
        const response = await fetch(`/api/analytics/filters?pollNumber=${pollNumber}`);
        if (response.ok) {
          const data = await response.json();
          setAvailableFilters(data);
        }
      } catch (error) {
        console.error('Error loading filter options:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadFilterOptions();
  }, [pollNumber]);

  // Update parent component when query changes
  useEffect(() => {
    onQueryChange(query);
  }, [query, onQueryChange]);

  const updateFilter = (filterType: keyof AnalyticsQuery['filters'], values: any) => {
    setQuery(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [filterType]: values
      }
    }));
  };

  const updateGeographicFilter = (filterType: keyof AnalyticsQuery['filters']['geographicFilters'], values: string[]) => {
    setQuery(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        geographicFilters: {
          ...prev.filters.geographicFilters,
          [filterType]: values
        }
      }
    }));
  };

  const toggleGroupBy = (field: string) => {
    setQuery(prev => ({
      ...prev,
      groupBy: prev.groupBy?.includes(field)
        ? prev.groupBy.filter(f => f !== field)
        : [...(prev.groupBy || []), field]
    }));
  };

  const updateSortBy = (field: string, order: 'asc' | 'desc') => {
    setQuery(prev => ({
      ...prev,
      sortBy: { field, order }
    }));
  };

  const clearFilters = () => {
    setQuery({
      filters: {},
      groupBy: [],
      sortBy: { field: 'count', order: 'desc' }
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (query.filters.gender?.length) count++;
    if (query.filters.ageRanges?.length) count++;
    if (query.filters.locations?.length) count++;
    if (query.filters.options?.length) count++;
    if (query.filters.dateRange) count++;
    if (query.filters.geographicFilters?.continents?.length) count++;
    if (query.filters.geographicFilters?.countries?.length) count++;
    if (query.filters.geographicFilters?.cities?.length) count++;
    return count;
  };

  const getFilteredCountries = () => {
    if (!query.filters.geographicFilters?.continents?.length) {
      return GEOGRAPHIC_DATA.countries;
    }
    return GEOGRAPHIC_DATA.countries.filter(country => 
      query.filters.geographicFilters?.continents?.includes(country.continent)
    );
  };

  const getFilteredCities = () => {
    const selectedCountries = query.filters.geographicFilters?.countries || [];
    if (!selectedCountries.length) {
      return GEOGRAPHIC_DATA.cities;
    }
    return GEOGRAPHIC_DATA.cities.filter(city => 
      selectedCountries.includes(city.country)
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with simplified controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-5 h-5 text-white" />
          <h3 className="text-lg font-semibold text-white">Query Builder</h3>
          {getActiveFiltersCount() > 0 && (
            <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
              {getActiveFiltersCount()} active
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={clearFilters}
            className="text-sm text-gray-400 hover:text-white transition-colors px-3 py-1 rounded border border-gray-600 hover:border-gray-500"
          >
            Clear All
          </button>
        </div>
      </div>

      {/* Section Navigation */}
      <div className="flex space-x-1 bg-[#1A1A1A] border border-[#333333] rounded-lg p-1">
        <button
          onClick={() => setActiveSection('basic')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeSection === 'basic'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
          }`}
        >
          <Users className="w-4 h-4" />
          Basic Filters
        </button>
        
        <button
          onClick={() => setActiveSection('geographic')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeSection === 'geographic'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
          }`}
        >
          <Globe className="w-4 h-4" />
          Geographic
        </button>
        
        <button
          onClick={() => setActiveSection('advanced')}
          className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
            activeSection === 'advanced'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Advanced
        </button>
      </div>

      {/* Basic Filters Section */}
      {activeSection === 'basic' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Demographics */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-white border-b border-gray-700 pb-2">Demographics</h4>
              
              {/* Gender Filter */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                  <Users className="w-4 h-4" />
                  Gender
                </label>
                <div className="space-y-2 max-h-24 overflow-y-auto">
                  {availableFilters.genders.map(gender => (
                    <label key={gender.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={query.filters.gender?.includes(gender.value) || false}
                        onChange={(e) => {
                          const current = query.filters.gender || [];
                          updateFilter('gender', e.target.checked
                            ? [...current, gender.value]
                            : current.filter(v => v !== gender.value)
                          );
                        }}
                        className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                      />
                      <span className="text-white">{gender.label}</span>
                      {gender.count && (
                        <span className="text-gray-400 text-xs">({gender.count})</span>
                      )}
                    </label>
                  ))}
                </div>
              </div>

              {/* Age Range Filter */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
                  <BarChart3 className="w-4 h-4" />
                  Age Range
                </label>
                <div className="space-y-2 max-h-24 overflow-y-auto">
                  {availableFilters.ageRanges.map(age => (
                    <label key={age.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={query.filters.ageRanges?.includes(age.value) || false}
                        onChange={(e) => {
                          const current = query.filters.ageRanges || [];
                          updateFilter('ageRanges', e.target.checked
                            ? [...current, age.value]
                            : current.filter(v => v !== age.value)
                          );
                        }}
                        className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                      />
                      <span className="text-white">{age.label}</span>
                      {age.count && (
                        <span className="text-gray-400 text-xs">({age.count})</span>
                      )}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Poll Options */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-white border-b border-gray-700 pb-2">Poll Options</h4>
              
              <div className="space-y-2 max-h-48 overflow-y-auto">
                  {availableFilters.options.map(option => (
                    <label key={option.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={query.filters.options?.includes(option.value) || false}
                        onChange={(e) => {
                          const current = query.filters.options || [];
                          updateFilter('options', e.target.checked
                            ? [...current, option.value]
                            : current.filter(v => v !== option.value)
                          );
                        }}
                        className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                      />
                      <span className="text-white">{option.label}</span>
                      {option.count && (
                        <span className="text-gray-400 text-xs">({option.count})</span>
                      )}
                    </label>
                  ))}
              </div>
            </div>
          </div>

          {/* Date Range Filter */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <Calendar className="w-4 h-4" />
              Date Range
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="date"
                value={query.filters.dateRange?.start?.toISOString().split('T')[0] || ''}
                onChange={(e) => {
                  const start = e.target.value ? new Date(e.target.value) : undefined;
                  updateFilter('dateRange', {
                    start: start || new Date(),
                    end: query.filters.dateRange?.end || new Date()
                  });
                }}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm"
              />
              <input
                type="date"
                value={query.filters.dateRange?.end?.toISOString().split('T')[0] || ''}
                onChange={(e) => {
                  const end = e.target.value ? new Date(e.target.value) : undefined;
                  updateFilter('dateRange', {
                    start: query.filters.dateRange?.start || new Date(),
                    end: end || new Date()
                  });
                }}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Geographic Filters Section */}
      {activeSection === 'geographic' && (
        <div className="space-y-6">
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <p className="text-sm text-blue-200">
              <strong>Pre-prepared Geographic Filters:</strong> These filters use hardcoded coordinates for faster query performance.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Continents */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-white border-b border-gray-700 pb-2">Continents</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {GEOGRAPHIC_DATA.continents.map(continent => (
                  <label key={continent.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={query.filters.geographicFilters?.continents?.includes(continent.value) || false}
                      onChange={(e) => {
                        const current = query.filters.geographicFilters?.continents || [];
                        updateGeographicFilter('continents', e.target.checked
                          ? [...current, continent.value]
                          : current.filter(v => v !== continent.value)
                        );
                      }}
                      className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                    />
                    <span className="text-white">{continent.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Countries */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-white border-b border-gray-700 pb-2">Countries</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {getFilteredCountries().map(country => (
                  <label key={country.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={query.filters.geographicFilters?.countries?.includes(country.value) || false}
                      onChange={(e) => {
                        const current = query.filters.geographicFilters?.countries || [];
                        updateGeographicFilter('countries', e.target.checked
                          ? [...current, country.value]
                          : current.filter(v => v !== country.value)
                        );
                      }}
                      className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                    />
                    <span className="text-white">{country.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Cities */}
            <div className="space-y-4">
              <h4 className="text-md font-medium text-white border-b border-gray-700 pb-2">Cities</h4>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {getFilteredCities().map(city => (
                  <label key={city.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={query.filters.geographicFilters?.cities?.includes(city.value) || false}
                      onChange={(e) => {
                        const current = query.filters.geographicFilters?.cities || [];
                        updateGeographicFilter('cities', e.target.checked
                          ? [...current, city.value]
                          : current.filter(v => v !== city.value)
                        );
                      }}
                      className="rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500"
                    />
                    <span className="text-white">{city.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Advanced Section */}
      {activeSection === 'advanced' && (
        <div className="space-y-6">
          {/* Group By Options */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <BarChart3 className="w-4 h-4" />
              Group By
            </label>
            <div className="flex flex-wrap gap-2">
              {['gender', 'ageRange', 'location', 'option', 'date'].map(field => (
                <button
                  key={field}
                  onClick={() => toggleGroupBy(field)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    query.groupBy?.includes(field)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {field.charAt(0).toUpperCase() + field.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Sort Options */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300">
              <Search className="w-4 h-4" />
              Sort By
            </label>
            <div className="flex items-center gap-4">
              <select
                value={query.sortBy?.field || 'count'}
                onChange={(e) => updateSortBy(e.target.value, query.sortBy?.order || 'desc')}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm"
              >
                <option value="count">Count</option>
                <option value="percentage">Percentage</option>
                <option value="date">Date</option>
              </select>
              <select
                value={query.sortBy?.order || 'desc'}
                onChange={(e) => updateSortBy(query.sortBy?.field || 'count', e.target.value as 'asc' | 'desc')}
                className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white text-sm"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-700">
        <div className="text-sm text-gray-400">
          {getActiveFiltersCount()} filter{getActiveFiltersCount() !== 1 ? 's' : ''} active
        </div>
            <button
              onClick={clearFilters}
          className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm"
            >
              Clear All Filters
            </button>
        </div>
    </div>
  );
} 