import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { X } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';

interface LocationFilter {
  type: 'GLOBAL' | 'INCLUDE' | 'EXCLUDE';
  locations: string[];
}

interface LocationFilterProps {
  filter: LocationFilter;
  onUpdateFilter: (filter: LocationFilter) => void;
}

export function LocationFilter({ filter, onUpdateFilter }: LocationFilterProps) {
  const [newLocation, setNewLocation] = useState('');
  const { t } = useTranslation();

  const handleAddLocation = () => {
    if (newLocation.trim() && filter.locations.length < 4) {
      onUpdateFilter({
        ...filter,
        locations: [...filter.locations, newLocation.trim()]
      });
      setNewLocation('');
    }
  };

  const handleRemoveLocation = (location: string) => {
    onUpdateFilter({
      ...filter,
      locations: filter.locations.filter(loc => loc !== location)
    });
  };

  const handleTypeChange = (type: 'GLOBAL' | 'INCLUDE' | 'EXCLUDE') => {
    onUpdateFilter({
      type,
      locations: type === 'GLOBAL' ? [] : filter.locations
    });
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>{t('locationFilter.type')}</Label>
        <RadioGroup
          value={filter.type}
          onValueChange={(value) => handleTypeChange(value as 'GLOBAL' | 'INCLUDE' | 'EXCLUDE')}
          className="flex gap-4"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="GLOBAL" id="global" />
            <Label htmlFor="global">{t('locationFilter.global')}</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="INCLUDE" id="include" />
            <Label htmlFor="include">{t('locationFilter.include')}</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="EXCLUDE" id="exclude" />
            <Label htmlFor="exclude">{t('locationFilter.exclude')}</Label>
          </div>
        </RadioGroup>
      </div>

      {filter.type !== 'GLOBAL' && (
        <div className="space-y-2">
          <Label>{t('locationFilter.locations')}</Label>
          <div className="flex gap-2">
            <Input
              placeholder="Enter location (e.g., Nigeria, Ghana)"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              disabled={filter.locations.length >= 4}
            />
            <Button 
              onClick={handleAddLocation}
              disabled={!newLocation.trim() || filter.locations.length >= 4}
            >
              Add Location
            </Button>
          </div>
          {filter.locations.length >= 4 && (
            <p className="text-sm text-yellow-600">Maximum of 4 locations reached</p>
          )}
        </div>
      )}

      {filter.type !== 'GLOBAL' && filter.locations.length > 0 && (
        <div className="space-y-2">
          <Label>{t('locationFilter.selectedLocations')}</Label>
          <div className="space-y-2">
            {filter.locations.map((location) => (
              <div key={location} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span className="text-sm">{location}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemoveLocation(location)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
} 