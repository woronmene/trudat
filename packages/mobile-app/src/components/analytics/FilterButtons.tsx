import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/MobileThemeContext';
import { useTranslation } from '@/contexts/MobileTranslationContext';
import { Picker } from '@react-native-picker/picker';
import { filterApi } from '@/api/client';
import { getCountryName, getCountryCode } from '@trudat/shared';

interface FilterButtonsProps {
  pollNumber: string;
  poll: any;
  selectedFilter: string | null;
  onFilterChange: (filter: string | null) => void;
  onPollUpdate: () => void;
}

export const FilterButtons: React.FC<FilterButtonsProps> = ({
  pollNumber,
  poll,
  selectedFilter,
  onFilterChange,
  onPollUpdate
}) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [isCreatingFilter, setIsCreatingFilter] = useState(false);
  const [isRemovingFilter, setIsRemovingFilter] = useState(false);
  const [locationFilter, setLocationFilter] = useState<string | null>(null);
  const [processedLocationData, setProcessedLocationData] = useState<any[]>([]);

  // Fetch demographics data for filter options
  useEffect(() => {
    const fetchDemographics = async () => {
      try {
        const response = await fetch(`/api/public/polls/${pollNumber}/demographics?t=${Date.now()}`, { 
          cache: 'no-store' 
        });
        if (response.ok) {
          const data = await response.json();
          setProcessedLocationData(data.processedLocationData || []);
        }
      } catch (error) {
        console.error('Error fetching demographics:', error);
      }
    };

    if (pollNumber) {
      fetchDemographics();
    }
  }, [pollNumber]);

  // Get tooltip text for filter buttons
  const getFilterTooltip = useCallback((filterKey: string, filterName: string) => {
    if (filterKey === 'glo_bal') {
      return t('analytics.filterTooltipViewGlobal');
    } else {
      return t('analytics.filterTooltipViewData', { country: filterName });
    }
  }, [t]);

  // Get location filter code mapping using shared package
  const getLocationFilterCode = useCallback((filterKey: string) => {
    if (!filterKey || filterKey === 'glo_bal') return 'Global';
    
    const locationCode = filterKey.replace('_inc', '').replace('_exc', '');
    return getCountryName(locationCode) || locationCode;
  }, []);

  // Parse filter information (same as web app)
  const filterInfo = useMemo(() => {
    if (!poll?.markers) return [];

    return Object.entries(poll.markers)
      .filter(([key]) => key !== 'metadata')
      .map(([filterKey, markerData]: [string, any]) => {
        const locationName = getLocationFilterCode(filterKey);
        const isDefault = markerData?.filterInfo?.isDefault || false;
        const filterMode = markerData?.filterInfo?.filterMode || 'include';
        
        return {
          key: filterKey,
          name: locationName,
          isDefault,
          filterMode,
          isGlobal: filterKey === 'glo_bal'
        };
      })
      .sort((a, b) => {
        // Sort: default first, then glo_bal, then others
        if (a.isDefault) return -1;
        if (b.isDefault) return 1;
        if (a.isGlobal) return -1;
        if (b.isGlobal) return 1;
        return a.name.localeCompare(b.name);
      });
  }, [poll?.markers, getLocationFilterCode]);

  // Check if we're in remove mode (4 filters present)
  const isRemoveMode = filterInfo.length >= 4;
  const availableFilterSlots = 4 - filterInfo.length;

  // Get removable filters (exclude glo_bal and defaultFilter)
  const removableFilters = filterInfo.filter(filter => 
    !filter.isGlobal && !filter.isDefault
  );

  // Generate filter options for creation (same logic as web app)
  const filterOptions = useMemo(() => {
    if (!processedLocationData || processedLocationData.length === 0) {
      return [];
    }
    
    // Get existing filter keys (excluding metadata and glo_bal)
    const existingFilterKeys = Object.keys(poll?.markers || {}).filter(key => 
      key !== 'metadata' && key !== 'glo_bal'
    );
    
    // Create unique filter options, avoiding duplicates and existing filters
    const uniqueOptions = new Map();
    processedLocationData.slice(0, 10).forEach((loc: any, index: number) => {
      const country = loc.country;
      if (country) {
        // Use shared country code mapping
        const baseValue = getCountryCode(country) || country.toUpperCase().substring(0, 3);
        let value = `${baseValue}_inc`;
        
        // Skip if this filter already exists
        if (existingFilterKeys.includes(value)) {
          return;
        }
        
        // If value already exists in our options, make it unique by adding index
        if (uniqueOptions.has(value)) {
          value = `${baseValue}_${index}_inc`;
        }
        
        uniqueOptions.set(value, {
          value,
          label: country
        });
      }
    });
    
    return Array.from(uniqueOptions.values());
  }, [processedLocationData, poll?.markers]);

  // Create filter function
  const createFilter = useCallback(async () => {
    if (!locationFilter || isCreatingFilter) return;

    setIsCreatingFilter(true);
    try {
      const result = await filterApi.createFilter(pollNumber, locationFilter, 'include');
      
      // Refresh poll data
      onPollUpdate();
      
      // Clear the selection
      setLocationFilter(null);
      
      Alert.alert('Success', 'Filter created successfully!');
    } catch (error) {
      console.error('Error creating filter:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to create filter');
    } finally {
      setIsCreatingFilter(false);
    }
  }, [locationFilter, pollNumber, isCreatingFilter, onPollUpdate]);

  // Remove filter function
  const removeFilter = useCallback(async (filterKey: string) => {
    if (isRemovingFilter) return;

    setIsRemovingFilter(true);
    try {
      const result = await filterApi.removeFilter(pollNumber, filterKey);

      // Refresh poll data
      onPollUpdate();
      
      Alert.alert('Success', 'Filter removed successfully!');
    } catch (error) {
      console.error('Error removing filter:', error);
      Alert.alert('Error', error instanceof Error ? error.message : 'Failed to remove filter');
    } finally {
      setIsRemovingFilter(false);
    }
  }, [pollNumber, isRemovingFilter, onPollUpdate]);

  return (
    <View style={styles.container}>
      {/* Filter Buttons Row */}
      <View style={styles.filterButtonsRow}>
        {filterInfo.slice(0, 4).map((filter) => (
          <TouchableOpacity
            key={filter.key}
            style={[
              styles.filterButton,
              {
                backgroundColor: selectedFilter === filter.key 
                  ? colors.brand.primary 
                  : colors.background.secondary,
                borderColor: selectedFilter === filter.key 
                  ? colors.brand.primary 
                  : colors.ui.border,
              }
            ]}
            onPress={() => onFilterChange(filter.key)}
            onLongPress={() => {
              const tooltipText = getFilterTooltip(filter.key, filter.name);
              Alert.alert(
                filter.name,
                tooltipText,
                [{ text: 'OK' }]
              );
            }}
            accessibilityLabel={`${filter.name} filter button. ${getFilterTooltip(filter.key, filter.name)}. ${selectedFilter === filter.key ? 'Currently selected' : 'Tap to select'}`}
            accessibilityHint={getFilterTooltip(filter.key, filter.name)}
          >
            <Text
              style={[
                styles.filterButtonText,
                {
                  color: selectedFilter === filter.key 
                    ? colors.text.inverse 
                    : colors.text.primary,
                }
              ]}
            >
              {filter.name}
            </Text>
            {filter.isDefault && (
              <Text style={[styles.defaultBadge, { color: colors.text.inverse }]}>
                Default
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      {/* Filter Creation/Removal Section */}
      <View style={styles.filterControls}>
        {isRemoveMode ? (
          // Remove Mode
          <View style={styles.removeModeContainer}>
            <Text style={[styles.removeModeText, { color: colors.text.primary }]}>
              {t('analytics.selectFilterToRemove')}:
            </Text>
            <View style={styles.removeButtonsRow}>
              {removableFilters.map((filter) => (
                <TouchableOpacity
                  key={filter.key}
                  style={[styles.removeButton, { backgroundColor: colors.error.background }]}
                  onPress={() => removeFilter(filter.key)}
                  disabled={isRemovingFilter}
                  accessibilityLabel={`Remove ${filter.name} filter`}
                  accessibilityHint={`Removes the ${filter.name} filter from this poll`}
                >
                  {isRemovingFilter ? (
                    <ActivityIndicator size="small" color={colors.text.inverse} />
                  ) : (
                    <Text style={[styles.removeButtonText, { color: colors.text.inverse }]}>
                      Remove {filter.name}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          // Create Mode
          <View style={styles.createModeContainer}>
            <Text style={[styles.createModeText, { color: colors.text.primary }]}>
              Create Filter ({availableFilterSlots} slots available):
            </Text>
            <View style={styles.createControls}>
              <View style={[styles.pickerContainer, { backgroundColor: colors.background.secondary }]}>
                <Picker
                  selectedValue={locationFilter}
                  onValueChange={setLocationFilter}
                  style={[styles.picker, { color: colors.text.primary }]}
                >
                  <Picker.Item label="Select location..." value={null} />
                  {filterOptions.map((option) => (
                    <Picker.Item
                      key={option.value}
                      label={option.label}
                      value={option.value}
                    />
                  ))}
                </Picker>
              </View>
              <TouchableOpacity
                style={[
                  styles.createButton,
                  {
                    backgroundColor: locationFilter && !isCreatingFilter
                      ? colors.brand.primary
                      : colors.ui.disabled,
                  }
                ]}
                onPress={createFilter}
                disabled={!locationFilter || isCreatingFilter}
                accessibilityLabel={isCreatingFilter ? 'Creating filter...' : 'Create filter'}
                accessibilityHint={isCreatingFilter ? 'Filter is being created' : 'Creates a new filter for the selected location'}
              >
                {isCreatingFilter ? (
                  <ActivityIndicator size="small" color={colors.text.inverse} />
                ) : (
                  <Text
                    style={[
                      styles.createButtonText,
                      {
                        color: locationFilter && !isCreatingFilter
                          ? colors.text.inverse
                          : colors.text.primary + '99',
                      }
                    ]}
                  >
                    Create Filter
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  filterButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  filterButton: {
    flex: 1,
    minWidth: 80,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  defaultBadge: {
    fontSize: 10,
    fontWeight: '500',
    marginTop: 2,
  },
  filterControls: {
    marginTop: 8,
  },
  removeModeContainer: {
    gap: 12,
  },
  removeModeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  removeButtonsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  removeButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  createModeContainer: {
    gap: 12,
  },
  createModeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  createControls: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  pickerContainer: {
    flex: 1,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  picker: {
    height: 50,
  },
  createButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 120,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
