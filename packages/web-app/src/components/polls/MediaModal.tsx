'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, Play, Image as ImageIcon, BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';
import ChartWrapper from '@/components/charts/ChartWrapper';
import TimeBar from './TimeBar';
import { useTheme } from '@/contexts/ThemeContext';

interface MediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'media' | 'poll';
  poll: {
    id: string;
    secureHash?: string;
    title: string;
    description: string;
    imageUrl?: string;
    youtubeUrl?: string;
    options: Array<{
      id: string;
      text: string;
      votes: number;
      color: string;
    }>;
    totalVotes: number;
    createdAt: string;
  };
  chartData?: any;
  userLevel?: number;
  isLoggedIn?: boolean;
  pollNumber?: string;
  initialActiveTab?: 'image' | 'video' | 'chart';
}

export default function MediaModal({ 
  isOpen, 
  onClose, 
  mode = 'media',
  poll, 
  chartData,
  userLevel = 1,
  isLoggedIn = false,
  pollNumber,
  initialActiveTab
}: MediaModalProps) {
  const { colors } = useTheme();
  // Derive a single source of truth for the poll number/secure hash
  const effectivePollNumber = (poll as any)?.secureHash || (poll as any)?.pollNumber || pollNumber || (poll as any)?.id;
  const [activeTab, setActiveTab] = useState<'image' | 'video' | 'chart'>(
    initialActiveTab || (poll.imageUrl ? 'image' : poll.youtubeUrl ? 'video' : 'chart')
  );
  const [currentDate, setCurrentDate] = useState(new Date());
  const [fullscreenChartData, setFullscreenChartData] = useState(chartData);
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);


  useEffect(() => {
    setMounted(true);
    // trigger entrance transitions on mount
    if (isOpen) {
      requestAnimationFrame(() => setIsVisible(true));
    }
  }, []);

  // Lock body scroll while any modal is open
  useEffect(() => {
    if (isOpen) {
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = previousOverflow || 'unset';
      };
    }
  }, [isOpen]);

  // Smooth exit transition before unmount
  useEffect(() => {
    if (!isOpen) return;
    setIsVisible(true);
    return () => {
      setIsVisible(false);
    };
  }, [isOpen]);

  // Add ESC key listener to close modal
  useEffect(() => {
    const handleEscKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscKey);
    }

    return () => {
      document.removeEventListener('keydown', handleEscKey);
    };
  }, [isOpen, onClose]);

  // Handle date changes in fullscreen mode
  const handleFullscreenDateChange = async (date: Date) => {
    setCurrentDate(date);
    
    if (mode === 'poll' && isLoggedIn && effectivePollNumber) {
      try {
        const needsLocationFilter = (poll as any)?.defaultFilter && (poll as any).defaultFilter !== 'glo_bal';
        const filterParam = needsLocationFilter ? (poll as any).defaultFilter : 'glo_bal';
        
        const response = await fetch(`/api/polls/${effectivePollNumber}/indexed-option-breakdown?date=${date.toISOString()}&defaultFilter=${filterParam}`);
        if (response.ok) {
          const data = await response.json();
          const newChartData = {
            labels: data.options.map((option: any) => option.text),
            data: data.options.map((option: any) => option.votes),
            backgroundColor: data.options.map((option: any) => option.color),
            borderColor: data.options.map((option: any) => option.color),
            totalVotes: data.totalUniqueVotes,
            optionsCount: data.options.length
          };
          setFullscreenChartData(newChartData);
        }
      } catch (error) {
        console.error('Error fetching fullscreen chart data:', error);
      }
    }
  };

  if (!isOpen || !mounted) return null;

  // Use fullscreen chart data if available, otherwise fallback to original chart data
  const displayChartData = fullscreenChartData || chartData || {
    labels: poll.options.map(option => option.text),
    data: poll.options.map(option => option.votes),
    backgroundColor: poll.options.map(option => option.color),
    borderColor: poll.options.map(option => option.color),
    totalVotes: poll.totalVotes,
    optionsCount: poll.options.length
  };
  // Sanitize media URLs to avoid leading/trailing spaces or hidden characters
  const sanitizedImageUrl = poll.imageUrl ? poll.imageUrl.trim() : undefined;

  const modalContent = mode === 'poll' ? (
    <div 
      className="fixed inset-0 z-[2147483647] flex flex-col"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2147483647,
        width: '100vw',
        height: '100vh',
        backgroundColor: colors.background.primary
      }}
    >
      {/* Header with Poll Title */}
      <div className="flex items-center justify-between p-6 border-b" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover }}>
        <div className="flex-1"></div>
        <div className="flex-1 text-center">
          <h2 className="text-2xl font-bold mb-2" style={{ color: colors.text.primary }}>{poll.title}</h2>
          <div className="flex items-center justify-center gap-4 text-sm" style={{ color: colors.text.secondary }}>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{currentDate.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>{(displayChartData?.totalVotes || 0).toLocaleString()} unique votes</span>
            </div>
          </div>
        </div>
        <div className="flex-1" />
      </div>

      {/* Floating Close Button (positioned below shared header) */
      }
      <button
        onClick={onClose}
        className="absolute right-6 top-20 z-[2147483647] p-3 rounded-full transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2"
        style={{ 
          backgroundColor: colors.background.card + 'CC',
          border: `1px solid ${colors.ui.borderHover}`,
          color: colors.text.primary
        }}
        title="Close fullscreen (ESC)"
        aria-label="Close fullscreen modal"
      >
        <X className="w-6 h-6" />
      </button>

      {/* Chart Content */}
      <div className="flex-1" style={{ backgroundColor: colors.background.secondary }}>
        <div className="w-full h-full">
          <ChartWrapper
            data={displayChartData}
            totalVotes={displayChartData?.totalVotes ?? poll.totalVotes}
            isFullscreen={true}
          />
        </div>
      </div>

      {/* TimeBar at Bottom - Use the same working TimeBar from main page */}
      {isLoggedIn && effectivePollNumber ? (
        <div className="border-t p-4" style={{ backgroundColor: colors.background.card, borderColor: colors.ui.borderHover }}>
          <div className="w-1/2 mx-auto">
            <TimeBar
              pollNumber={effectivePollNumber}
              startDate={new Date(poll.createdAt)}
              endDate={new Date()}
              currentDate={currentDate}
              onDateChange={handleFullscreenDateChange}
              userLevel={userLevel}
              isLoggedIn={isLoggedIn}
              isPollCreator={false}
              isShared={false}
              isFullscreen={false}
              poll={poll}
              currentFilter={(poll as any)?.defaultFilter || 'glo_bal'}
            />
          </div>
        </div>
      ) : null}
    </div>
  ) : (
    <div 
      className={`fixed inset-0 z-[2147483647] flex items-center justify-center backdrop-blur-lg transition-opacity duration-300 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2147483647,
        width: '100vw',
        height: '100vh',
        backgroundColor: colors.background.primary + 'E6'
      }}
    >
      {/* Centered 75% viewport container */}
      <div
        className={`relative w-[80vw] h-[80vh] max-w-6xl rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 ease-out ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
        style={{ backgroundColor: colors.background.card, border: `1px solid ${colors.ui.borderHover}` }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-[10000] p-3 rounded-full transition-all duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2"
          style={{ 
            backgroundColor: colors.background.card + 'CC',
            border: `1px solid ${colors.ui.borderHover}`,
            color: colors.text.primary
          }}
          title="Close media (ESC)"
          aria-label="Close media modal"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Media Content */}
        {initialActiveTab === 'image' && sanitizedImageUrl && (
          <div className="w-full h-full flex items-center justify-center p-2">
            <img
              src={sanitizedImageUrl}
              alt={poll.title}
              className="max-w-full max-h-full object-contain rounded-lg"
              referrerPolicy="no-referrer"
              onError={(e) => {
                try { console.warn('MediaModal image failed to load. URL:', (e.currentTarget as HTMLImageElement).src); } catch {}
                const img = e.currentTarget as HTMLImageElement;
                // Prevent infinite loop by removing handler before swap
                (img as any)._triedSwap = (img as any)._triedSwap || false;
                if (!(img as any)._triedSwap) {
                  (img as any)._triedSwap = true;
                  const src = img.src;
                  if (src.startsWith('http://')) {
                    img.onerror = null as any;
                    img.src = src.replace('http://', 'https://');
                  } else if (src.startsWith('https://')) {
                    img.onerror = null as any;
                    img.src = src.replace('https://', 'http://');
                  }
                }
              }}
            />
          </div>
        )}

        {initialActiveTab === 'video' && poll.youtubeUrl && (
          <div className="w-full h-full p-2">
            <div className="w-full h-full">
              <iframe
                src={(() => {
                  // Handle different YouTube URL formats
                  let videoId = '';
                  let timeParam = '';
                  
                  if (poll.youtubeUrl.includes('youtu.be/')) {
                    // Handle youtu.be format: https://youtu.be/VIDEO_ID?si=...&t=186
                    const url = new URL(poll.youtubeUrl);
                    videoId = url.pathname.substring(1); // Remove leading slash
                    timeParam = url.searchParams.get('t') || '';
                  } else if (poll.youtubeUrl.includes('youtube.com/watch')) {
                    // Handle youtube.com/watch format: https://www.youtube.com/watch?v=VIDEO_ID&t=186
                    const url = new URL(poll.youtubeUrl);
                    videoId = url.searchParams.get('v') || '';
                    timeParam = url.searchParams.get('t') || '';
                  }
                  
                  if (!videoId) return '';
                  
                  let embedUrl = `https://www.youtube.com/embed/${videoId}`;
                  if (timeParam) {
                    embedUrl += `?start=${timeParam}`;
                  }
                  
                  return embedUrl;
                })()}
                title={poll.title}
                className="w-full h-full rounded-lg"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Use portal to render outside of any parent containers
  return createPortal(modalContent, document.body);
} 