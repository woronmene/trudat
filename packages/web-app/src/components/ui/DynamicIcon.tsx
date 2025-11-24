import dynamic from 'next/dynamic';
import { LucideProps } from 'lucide-react';

// Dynamic icon component that prevents hydration issues by disabling SSR
interface DynamicIconProps extends LucideProps {
  icon: React.ComponentType<LucideProps>;
  fallback?: React.ReactNode;
}

export function createDynamicIcon(icon: React.ComponentType<LucideProps>, fallback?: React.ReactNode) {
  return dynamic(() => Promise.resolve(icon), {
    ssr: false,
    loading: () => <>{fallback}</>
  });
}

// Pre-configured dynamic icons
export const DynamicUser = createDynamicIcon(
  require('lucide-react').User,
  <div className="w-4 h-4 bg-gray-300 rounded animate-pulse" />
);

export const DynamicTrendingUp = createDynamicIcon(
  require('lucide-react').TrendingUp,
  <div className="w-4 h-4 bg-gray-300 rounded animate-pulse" />
);

export const DynamicUsers = createDynamicIcon(
  require('lucide-react').Users,
  <div className="w-4 h-4 bg-gray-300 rounded animate-pulse" />
);

export const DynamicChevronLeft = createDynamicIcon(
  require('lucide-react').ChevronLeft,
  <div className="w-5 h-5 bg-gray-300 rounded animate-pulse" />
);

export const DynamicChevronRight = createDynamicIcon(
  require('lucide-react').ChevronRight,
  <div className="w-5 h-5 bg-gray-300 rounded animate-pulse" />
);

export const DynamicVideo = createDynamicIcon(
  require('lucide-react').Video,
  <div className="w-4 h-4 bg-gray-300 rounded animate-pulse" />
);

export const DynamicBookmark = createDynamicIcon(
  require('lucide-react').Bookmark,
  <div className="w-4 h-4 bg-gray-300 rounded animate-pulse" />
);

export const DynamicThumbsUp = createDynamicIcon(
  require('lucide-react').ThumbsUp,
  <div className="w-4 h-4 bg-gray-300 rounded animate-pulse" />
);

export const DynamicThumbsDown = createDynamicIcon(
  require('lucide-react').ThumbsDown,
  <div className="w-4 h-4 bg-gray-300 rounded animate-pulse" />
);

export const DynamicMap = createDynamicIcon(
  require('lucide-react').Map,
  <div className="w-4 h-4 bg-gray-300 rounded animate-pulse" />
);
