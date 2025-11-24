import { useTheme } from '@/contexts/ThemeContext';

export default function PollCardSkeleton() {
  const { colors } = useTheme();
  
  return (
    <div className="rounded-lg shadow-lg animate-pulse" style={{ backgroundColor: colors.background.card }}>
      <div className="p-4">
        <div className="h-6 rounded w-3/4 mb-4" style={{ backgroundColor: colors.background.tertiary }}></div>
        <div className="h-4 rounded w-1/2" style={{ backgroundColor: colors.background.tertiary }}></div>
      </div>
    </div>
  );
} 