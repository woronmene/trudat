'use client';

import { useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import Image from 'next/image';

interface ProfileImageViewerProps {
  imageUrl: string;
  userName: string;
  onClose: () => void;
}

export default function ProfileImageViewer({ imageUrl, userName, onClose }: ProfileImageViewerProps) {
  // Prevent screenshots and right-click
  useEffect(() => {
    const preventDefault = (e: Event) => {
      e.preventDefault();
    };

    // Prevent right-click
    document.addEventListener('contextmenu', preventDefault);
    
    // Prevent keyboard shortcuts for screenshots
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'PrintScreen' || e.key === 'p')) {
        e.preventDefault();
      }
    });

    return () => {
      document.removeEventListener('contextmenu', preventDefault);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-90">
      <div className="relative max-w-2xl w-full mx-4">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
        >
          <FiX className="w-6 h-6" />
        </button>

        {/* Image container with overlay */}
        <div className="relative aspect-square w-full">
          <div className="absolute inset-0 bg-black opacity-50" />
          <Image
            src={imageUrl}
            alt={`${userName}'s profile picture`}
            fill
            className="object-contain"
            priority
            unoptimized // Prevents image optimization which could make screenshots easier
          />
        </div>

        {/* User name */}
        <div className="absolute bottom-4 left-4 text-white text-lg font-medium">
          {userName}
        </div>
      </div>
    </div>
  );
} 