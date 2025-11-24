'use client';

import { useState } from 'react';
import Image from 'next/image';
import { FiUser } from 'react-icons/fi';
import ProfileImageViewer from './ProfileImageViewer';

interface ClickableProfileImageProps {
  imageUrl?: string | null;
  userName: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showName?: boolean;
  onClick?: () => void;
}

export default function ClickableProfileImage({
  imageUrl,
  userName,
  size = 'md',
  className = '',
  showName = false,
  onClick,
}: ClickableProfileImageProps) {
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  // Size mappings for different use cases
  const sizeClasses = {
    sm: {
      container: 'w-8 h-8',
      icon: 'w-4 h-4',
      text: 'text-xs'
    },
    md: {
      container: 'w-12 h-12',
      icon: 'w-6 h-6',
      text: 'text-sm'
    },
    lg: {
      container: 'w-16 h-16',
      icon: 'w-8 h-8',
      text: 'text-base'
    }
  };

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else if (imageUrl) {
      setIsViewerOpen(true);
    }
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <button
        onClick={handleClick}
        className={`relative rounded-full overflow-hidden bg-[#2A2A2A] ${sizeClasses[size].container} hover:opacity-90 transition-opacity`}
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={`${userName}'s profile picture`}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <FiUser className={`${sizeClasses[size].icon} text-gray-400`} />
          </div>
        )}
      </button>

      {showName && (
        <span className={`text-gray-300 ${sizeClasses[size].text}`}>
          {userName}
        </span>
      )}

      {isViewerOpen && imageUrl && (
        <ProfileImageViewer
          imageUrl={imageUrl}
          userName={userName}
          onClose={() => setIsViewerOpen(false)}
        />
      )}
    </div>
  );
} 