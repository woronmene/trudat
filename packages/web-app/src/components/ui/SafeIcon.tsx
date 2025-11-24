import React from 'react';
import { LucideProps } from 'lucide-react';

// Safe icon component that prevents hydration issues with Lucide React
interface SafeIconProps extends Omit<LucideProps, 'className'> {
  icon: React.ComponentType<LucideProps>;
  className?: string;
}

export function SafeIcon({ icon: Icon, className, ...props }: SafeIconProps) {
  // Ensure consistent className format to prevent hydration mismatches
  const normalizedClassName = className ? className.trim() : '';
  
  return (
    <Icon 
      {...props} 
      className={normalizedClassName}
      suppressHydrationWarning={true}
    />
  );
}

// Pre-configured safe icons for common use cases
export const SafeUser = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').User} {...props} />
);

export const SafeTrendingUp = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').TrendingUp} {...props} />
);

export const SafeUsers = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').Users} {...props} />
);

export const SafeChevronLeft = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').ChevronLeft} {...props} />
);

export const SafeChevronRight = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').ChevronRight} {...props} />
);

export const SafeVideo = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').Video} {...props} />
);

export const SafeBookmark = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').Bookmark} {...props} />
);

export const SafeThumbsUp = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').ThumbsUp} {...props} />
);

export const SafeThumbsDown = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').ThumbsDown} {...props} />
);

export const SafeMap = (props: Omit<LucideProps, 'className'> & { className?: string }) => (
  <SafeIcon icon={require('lucide-react').Map} {...props} />
);
