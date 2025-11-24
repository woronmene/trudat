import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';

interface Location {
  id: string;
  name: string;
  code: string;
  type: 'continent' | 'country' | 'state' | 'city';
  continent?: string;
  country?: string;
  state?: string;
}

interface LocationHierarchy {
  [continent: string]: {
    name: string;
    type: 'continent';
    countries: {
      [country: string]: {
        name: string;
        code: string;
        type: 'country';
        states: { [state: string]: Location };
        cities: Location[];
      };
    };
  };
}

interface LocationPickerProps {
  selectedLocations: string[];
  onLocationsChange: (locations: string[]) => void;
  maxLocations?: number;
  placeholder?: string;
}

export default function LocationPicker({
  selectedLocations,
  onLocationsChange,
  maxLocations = 4,
  placeholder = "Search locations..."
}: LocationPickerProps) {
  const { colors } = useTheme();
  const [hierarchy, setHierarchy] = useState<LocationHierarchy>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  // Fetch location hierarchy
  useEffect(() => {
    const fetchLocations = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/locations');
        if (response.ok) {
          const data = await response.json();
          setHierarchy(data.hierarchy || {});
        } else {
          console.error('Failed to fetch locations');
        }
      } catch (error) {
        console.error('Error fetching locations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  // Filter locations based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredLocations([]);
      return;
    }

    const results: Location[] = [];
    const searchLower = searchTerm.toLowerCase();

    Object.values(hierarchy).forEach(continent => {
      Object.values(continent.countries).forEach(country => {
        // Add country if it matches
        if (country.name.toLowerCase().includes(searchLower)) {
          results.push({
            id: country.code || country.name,
            name: country.name,
            code: country.code || country.name,
            type: 'country',
            continent: continent.name
          });
        }

        // Add states if they match
        Object.values(country.states).forEach(state => {
          if (state.name.toLowerCase().includes(searchLower)) {
            results.push({
              id: state.code || state.name,
              name: state.name,
              code: state.code || state.name,
              type: 'state',
              continent: continent.name,
              country: country.name
            });
          }
        });

        // Add cities if they match
        country.cities.forEach(city => {
          if (city.name.toLowerCase().includes(searchLower)) {
            results.push({
              id: city.code || city.name,
              name: city.name,
              code: city.code || city.name,
              type: 'city',
              continent: continent.name,
              country: country.name
            });
          }
        });
      });
    });

    setFilteredLocations(results.slice(0, 10)); // Limit to 10 results
  }, [searchTerm, hierarchy]);

  const handleLocationSelect = (location: Location) => {
    if (selectedLocations.length >= maxLocations) {
      Alert.alert('Limit Reached', `You can only select up to ${maxLocations} locations.`);
      return;
    }

    // For countries, send just the country name (lowercase) as expected by the poll creation API
    // The poll creation API will map this to ISO-3 codes
    let locationString = location.name.toLowerCase();
    
    // If it's a state or city, include the country context
    if (location.type === 'state' && location.country) {
      locationString = `${location.name.toLowerCase()}, ${location.country.toLowerCase()}`;
    } else if (location.type === 'city' && location.country) {
      locationString = `${location.name.toLowerCase()}, ${location.country.toLowerCase()}`;
    }
    
    if (!selectedLocations.includes(locationString)) {
      onLocationsChange([...selectedLocations, locationString]);
    }
    
    setSearchTerm('');
    setFilteredLocations([]);
    setModalVisible(false);
  };

  const handleRemoveLocation = (location: string) => {
    onLocationsChange(selectedLocations.filter(loc => loc !== location));
  };

  const renderLocationItem = ({ item }: { item: Location }) => (
    <TouchableOpacity
      style={[styles.locationItem, { backgroundColor: colors.background.secondary }]}
      onPress={() => handleLocationSelect(item)}
    >
      <View style={styles.locationInfo}>
        <Text style={[styles.locationName, { color: colors.text.primary }]}>
          {item.name}
        </Text>
        <Text style={[styles.locationType, { color: colors.text.secondary }]}>
          {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
          {item.country && `, ${item.country}`}
        </Text>
      </View>
      <Ionicons name="add-circle-outline" size={24} color={colors.brand.primary} />
    </TouchableOpacity>
  );

  const renderSelectedLocation = (location: string, index: number) => (
    <View key={index} style={[styles.selectedLocation, { backgroundColor: colors.brand.primary }]}>
      <Text style={[styles.selectedLocationText, { color: colors.text.inverse }]}>
        {location}
      </Text>
      <TouchableOpacity
        onPress={() => handleRemoveLocation(location)}
        style={styles.removeButton}
      >
        <Ionicons name="close" size={16} color={colors.text.inverse} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text.primary }]}>
        Location Filter
      </Text>
      
      {/* Selected Locations */}
      {selectedLocations.length > 0 && (
        <View style={styles.selectedContainer}>
          {selectedLocations.map(renderSelectedLocation)}
        </View>
      )}

      {/* Add Location Button */}
      {selectedLocations.length < maxLocations && (
        <TouchableOpacity
          style={[styles.addButton, { borderColor: colors.ui.border }]}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={20} color={colors.text.secondary} />
          <Text style={[styles.addButtonText, { color: colors.text.secondary }]}>
            Add Location ({selectedLocations.length}/{maxLocations})
          </Text>
        </TouchableOpacity>
      )}

      {/* Search Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={[styles.modalContainer, { backgroundColor: colors.background.primary }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.ui.border }]}>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close" size={24} color={colors.text.primary} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text.primary }]}>
              Select Location
            </Text>
            <View style={styles.placeholder} />
          </View>

          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color={colors.text.secondary} style={styles.searchIcon} />
            <TextInput
              style={[styles.searchInput, { 
                backgroundColor: colors.background.secondary,
                color: colors.text.primary,
                borderColor: colors.ui.border
              }]}
              value={searchTerm}
              onChangeText={setSearchTerm}
              placeholder={placeholder}
              placeholderTextColor={colors.text.secondary}
            />
          </View>

          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={[styles.loadingText, { color: colors.text.secondary }]}>
                Loading locations...
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredLocations}
              renderItem={renderLocationItem}
              keyExtractor={(item) => item.id}
              style={styles.locationsList}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  selectedContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
    gap: 8,
  },
  selectedLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  selectedLocationText: {
    fontSize: 14,
    fontWeight: '500',
  },
  removeButton: {
    padding: 2,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    gap: 8,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  closeButton: {
    padding: 4,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  placeholder: {
    width: 32,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderRadius: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 4,
  },
  locationsList: {
    flex: 1,
    paddingHorizontal: 16,
  },
  locationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  locationType: {
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
});
