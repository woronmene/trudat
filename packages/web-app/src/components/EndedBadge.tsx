import React from 'react';

interface EndedBadgeProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function EndedBadge({ className = '', size = 'md' }: EndedBadgeProps) {
  const sizeClasses = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-xs px-2 py-1',
    lg: 'text-sm px-2.5 py-1.5'
  };

  return (
    <span 
      className={`inline-flex items-center bg-red-600 text-white font-medium rounded-full ${sizeClasses[size]} ${className}`}
      title="This poll has ended"
    >
      ENDED
    </span>
  );
} 