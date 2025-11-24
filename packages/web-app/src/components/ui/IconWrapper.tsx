import React from 'react';

// Wrapper component to fix Lucide React hydration issues in Next.js 15
interface IconWrapperProps {
  children: React.ReactElement;
  className?: string;
}

export function IconWrapper({ children, className }: IconWrapperProps) {
  // Clone the child element and ensure consistent className handling
  const child = React.cloneElement(children, {
    className: className || children.props.className,
    // Ensure consistent rendering between server and client
    suppressHydrationWarning: true
  });

  return child;
}

// Alternative approach: Force consistent className format
export function normalizeIconClassName(className: string | undefined): string {
  if (!className) return '';
  
  // Remove any trailing spaces and ensure consistent format
  return className.trim();
}
