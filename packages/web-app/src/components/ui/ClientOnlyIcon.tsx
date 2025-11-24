'use client';

import React, { useState, useEffect } from 'react';
import { LucideProps } from 'lucide-react';

// Client-only icon component that prevents hydration issues
interface ClientOnlyIconProps extends LucideProps {
  icon: React.ComponentType<LucideProps>;
  fallback?: React.ReactNode;
}

export function ClientOnlyIcon({ icon: Icon, fallback = null, className, ...props }: ClientOnlyIconProps) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return <>{fallback}</>;
  }

  // Normalize className to prevent hydration mismatches
  const normalizedClassName = className ? className.trim() : '';
  
  return <Icon {...props} className={normalizedClassName} />;
}

// Pre-configured client-only icons
export const ClientUser = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { User } = require('lucide-react');
  return <ClientOnlyIcon icon={User} {...props} />;
};

export const ClientTrendingUp = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { TrendingUp } = require('lucide-react');
  return <ClientOnlyIcon icon={TrendingUp} {...props} />;
};

export const ClientUsers = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { Users } = require('lucide-react');
  return <ClientOnlyIcon icon={Users} {...props} />;
};

export const ClientChevronLeft = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { ChevronLeft } = require('lucide-react');
  return <ClientOnlyIcon icon={ChevronLeft} {...props} />;
};

export const ClientChevronRight = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { ChevronRight } = require('lucide-react');
  return <ClientOnlyIcon icon={ChevronRight} {...props} />;
};

export const ClientVideo = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { Video } = require('lucide-react');
  return <ClientOnlyIcon icon={Video} {...props} />;
};

export const ClientBookmark = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { Bookmark } = require('lucide-react');
  return <ClientOnlyIcon icon={Bookmark} {...props} />;
};

export const ClientThumbsUp = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { ThumbsUp } = require('lucide-react');
  return <ClientOnlyIcon icon={ThumbsUp} {...props} />;
};

export const ClientThumbsDown = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { ThumbsDown } = require('lucide-react');
  return <ClientOnlyIcon icon={ThumbsDown} {...props} />;
};

export const ClientMap = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { Map } = require('lucide-react');
  return <ClientOnlyIcon icon={Map} {...props} />;
};
