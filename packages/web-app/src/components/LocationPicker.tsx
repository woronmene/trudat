'use client';

import React, { useState, useEffect } from 'react';
import { FiMapPin, FiSearch, FiX } from 'react-icons/fi';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
  SelectLabel,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/contexts/TranslationContext';

interface Location {
  id: string;
  name: string;
  code: string;
  type: 'continent' | 'country' | 'state' | 'city';
  continent?: string;
  country?: string;
  state?: string;
  cities?: Location[];
  states?: { [key: string]: Location };
}

interface LocationHierarchy {
  [continent: string]: {
    name: string;
    type: 'continent';
    countries: {
      [country: string]: {
        name: string;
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
  const { t } = useTranslation();
  const [hierarchy, setHierarchy] = useState<LocationHierarchy>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredLocations, setFilteredLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedContinent, setSelectedContinent] = useState<string>('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedState, setSelectedState] = useState<string>('');

  // Fetch location hierarchy
  useEffect(() => {
    const fetchLocations = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/locations');
        if (response.ok) {
          const data = await response.json();
          setHierarchy(data.hierarchy);
        }
      } catch (error) {
        console.error('Error fetching locations:', error);
      } finally {
        setIsLoading(false);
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

    const searchLower = searchTerm.toLowerCase();
    const results: Location[] = [];

    // Search through hierarchy
    Object.values(hierarchy).forEach(continent => {
      Object.values(continent.countries).forEach(country => {
        // Search countries
        if (country.name.toLowerCase().includes(searchLower)) {
          results.push({
            id: country.code || country.name,
            name: country.name,
            code: country.code || country.name,
            type: 'country',
            continent: continent.name
          });
        }

        // Search states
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

        // Search cities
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
  };

  const handleRemoveLocation = (location: string) => {
    onLocationsChange(selectedLocations.filter(loc => loc !== location));
  };

  const handleHierarchicalSelect = (type: 'continent' | 'country' | 'state', value: string) => {
    if (type === 'continent') {
      setSelectedContinent(value);
      setSelectedCountry('');
      setSelectedState('');
    } else if (type === 'country') {
      setSelectedCountry(value);
      setSelectedState('');
    } else if (type === 'state') {
      setSelectedState(value);
    }
  };

  const handleAddFromHierarchy = () => {
    if (selectedState) {
      const state = hierarchy[selectedContinent]?.countries[selectedCountry]?.states[selectedState];
      if (state) {
        handleLocationSelect({
          id: state.code || state.name,
          name: state.name,
          code: state.code || state.name,
          type: 'state',
          continent: selectedContinent,
          country: selectedCountry
        });
      }
    } else if (selectedCountry) {
      const country = hierarchy[selectedContinent]?.countries[selectedCountry];
      if (country) {
        handleLocationSelect({
          id: country.code || country.name,
          name: country.name,
          code: country.code || country.name,
          type: 'country',
          continent: selectedContinent
        });
      }
    }
  };

  const continents = Object.keys(hierarchy);
  const countries = selectedContinent ? Object.keys(hierarchy[selectedContinent]?.countries || {}) : [];
  const states = selectedCountry ? Object.keys(hierarchy[selectedContinent]?.countries[selectedCountry]?.states || {}) : [];

  return (
    <div className="space-y-4">
      {/* Search/Quick Add */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-white">{t('locationPicker.quickSearch')}</label>
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={placeholder}
            className="pl-10 pr-4 py-2 bg-gray-700/50 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={selectedLocations.length >= maxLocations}
          />
        </div>
        
        {/* Search Results */}
        {filteredLocations.length > 0 && (
          <div className="bg-gray-800/90 rounded-lg shadow-lg max-h-40 overflow-y-auto">
            {filteredLocations.map((location) => (
              <button
                key={location.id}
                onClick={() => handleLocationSelect(location)}
                className="block w-full text-left px-4 py-2 text-white hover:bg-blue-700/50 rounded-lg flex items-center gap-2"
                disabled={selectedLocations.length >= maxLocations}
              >
                <FiMapPin className="w-4 h-4" />
                <span>{location.name}</span>
                {location.country && <span className="text-gray-400">({location.country})</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Hierarchical Selection */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-white">{t('locationPicker.browseByRegion')}</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          {/* Continent */}
          <Select value={selectedContinent} onValueChange={(value) => handleHierarchicalSelect('continent', value)}>
            <SelectTrigger className="bg-gray-700/50 border border-gray-600 text-white">
              <SelectValue placeholder={t('locationPicker.selectContinent')} />
            </SelectTrigger>
            <SelectContent>
              {continents.map((continent) => (
                <SelectItem key={continent} value={continent}>
                  {continent}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Country */}
          <Select 
            value={selectedCountry} 
            onValueChange={(value) => handleHierarchicalSelect('country', value)}
            disabled={!selectedContinent}
          >
            <SelectTrigger className="bg-gray-700/50 border border-gray-600 text-white">
              <SelectValue placeholder={t('locationPicker.selectCountry')} />
            </SelectTrigger>
            <SelectContent>
              {countries.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* State */}
          <Select 
            value={selectedState} 
            onValueChange={(value) => handleHierarchicalSelect('state', value)}
            disabled={!selectedCountry}
          >
            <SelectTrigger className="bg-gray-700/50 border border-gray-600 text-white">
              <SelectValue placeholder={t('locationPicker.selectState')} />
            </SelectTrigger>
            <SelectContent>
              {states.map((state) => (
                <SelectItem key={state} value={state}>
                  {state}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Add from Hierarchy Button */}
        {(selectedCountry || selectedState) && (
          <Button
            onClick={handleAddFromHierarchy}
            disabled={selectedLocations.length >= maxLocations}
            className="bg-blue-600 text-white hover:bg-blue-700"
          >
            Add {selectedState ? 'State' : 'Country'}
          </Button>
        )}
      </div>

      {/* Selected Locations */}
      {selectedLocations.length > 0 && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-white">Selected Locations</label>
          <div className="flex flex-wrap gap-2">
            {selectedLocations.map((location) => (
              <span key={location} className="flex items-center bg-blue-700/50 text-white px-3 py-1 rounded-full text-sm">
                <FiMapPin className="mr-1" />
                {location}
                <button
                  type="button"
                  onClick={() => handleRemoveLocation(location)}
                  className="ml-2 text-red-400 hover:text-red-600"
                >
                  <FiX className="w-4 h-4" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Limit Warning */}
      {selectedLocations.length >= maxLocations && (
        <p className="text-sm text-yellow-400">
          Maximum of {maxLocations} locations reached
        </p>
      )}
    </div>
  );
} 