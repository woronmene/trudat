'use client';

import React, { useState, useEffect } from 'react';
import { LucideProps } from 'lucide-react';

// NoSSR icon component that completely prevents hydration issues
interface NoSSRIconProps extends LucideProps {
  icon: React.ComponentType<LucideProps>;
  fallback?: React.ReactNode;
}

export function NoSSRIcon({ icon: Icon, fallback = null, ...props }: NoSSRIconProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <>{fallback}</>;
  }

  return <Icon {...props} />;
}

// Pre-configured NoSSR icons with proper fallbacks
export const NoSSRUser = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { User } = require('lucide-react');
  return <NoSSRIcon icon={User} fallback={<div className="w-4 h-4" />} {...props} />;
};

export const NoSSRTrendingUp = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { TrendingUp } = require('lucide-react');
  return <NoSSRIcon icon={TrendingUp} fallback={<div className="w-4 h-4" />} {...props} />;
};

export const NoSSRUsers = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { Users } = require('lucide-react');
  return <NoSSRIcon icon={Users} fallback={<div className="w-4 h-4" />} {...props} />;
};

export const NoSSRChevronLeft = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { ChevronLeft } = require('lucide-react');
  return <NoSSRIcon icon={ChevronLeft} fallback={<div className="w-5 h-5" />} {...props} />;
};

export const NoSSRChevronRight = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { ChevronRight } = require('lucide-react');
  return <NoSSRIcon icon={ChevronRight} fallback={<div className="w-5 h-5" />} {...props} />;
};

export const NoSSRVideo = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { Video } = require('lucide-react');
  return <NoSSRIcon icon={Video} fallback={<div className="w-4 h-4" />} {...props} />;
};

export const NoSSRBookmark = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { Bookmark } = require('lucide-react');
  return <NoSSRIcon icon={Bookmark} fallback={<div className="w-4 h-4" />} {...props} />;
};

export const NoSSRThumbsUp = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { ThumbsUp } = require('lucide-react');
  return <NoSSRIcon icon={ThumbsUp} fallback={<div className="w-4 h-4" />} {...props} />;
};

export const NoSSRThumbsDown = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { ThumbsDown } = require('lucide-react');
  return <NoSSRIcon icon={ThumbsDown} fallback={<div className="w-4 h-4" />} {...props} />;
};

export const NoSSRMap = (props: Omit<LucideProps, 'icon'> & { fallback?: React.ReactNode }) => {
  const { Map } = require('lucide-react');
  return <NoSSRIcon icon={Map} fallback={<div className="w-4 h-4" />} {...props} />;
};
