import { FiMapPin, FiGlobe } from 'react-icons/fi';
import { getLocationFilterDescription } from '@/lib/utils/locationFilter';

interface LocationFilterBadgeProps {
  filterType: string | null;
  filterLocations: string[] | null;
  isActive: boolean;
  totalVotes?: number;
  filteredVotes?: number;
  filteredOutVotes?: number;
}

export default function LocationFilterBadge({ 
  filterType, 
  filterLocations, 
  isActive,
  totalVotes,
  filteredVotes,
  filteredOutVotes
}: LocationFilterBadgeProps) {
  if (!isActive) {
    return null;
  }

  const description = getLocationFilterDescription(filterType, filterLocations);
  const isInclude = filterType === 'INCLUDE';
  const isExclude = filterType === 'EXCLUDE';

  return (
    <div className="flex items-center gap-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg mb-4">
      <div className="flex items-center gap-2">
        {isInclude ? (
          <FiMapPin className="w-4 h-4 text-blue-400" />
        ) : isExclude ? (
          <FiMapPin className="w-4 h-4 text-orange-400" />
        ) : (
          <FiGlobe className="w-4 h-4 text-gray-400" />
        )}
        <span className="text-sm font-medium text-blue-300">
          Location Filter Active
        </span>
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-300">{description}</p>
        {filterLocations && filterLocations.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1">
            {filterLocations.map((location, index) => (
              <span
                key={index}
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  isInclude 
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' 
                    : 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                }`}
              >
                {location}
              </span>
            ))}
          </div>
        )}
        {totalVotes !== undefined && filteredVotes !== undefined && filteredOutVotes !== undefined && (
          <div className="mt-2 text-xs text-gray-400">
            <span className="font-medium">Vote Statistics:</span> {filteredVotes} counted / {totalVotes} total 
            {filteredOutVotes > 0 && (
              <span className="text-orange-400"> ({filteredOutVotes} filtered out)</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
