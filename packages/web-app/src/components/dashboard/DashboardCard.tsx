import React, { useState } from 'react';
import Link from 'next/link';
import { LucideIcon } from 'lucide-react';
import { useTranslation } from '@/contexts/TranslationContext';

interface DashboardCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  color: string;
  badge?: string | number;
  status?: 'active' | 'disabled' | 'warning';
  features?: string[];
  onClick?: () => void;
  tooltipKey?: string;
  isFindMe?: boolean;
}

export default function DashboardCard({
  title,
  description,
  icon: Icon,
  href,
  color,
  badge,
  status,
  features,
  onClick,
  tooltipKey,
  isFindMe
}: DashboardCardProps) {
  const { t } = useTranslation();
  const [showTooltip, setShowTooltip] = useState(false);
  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      e.preventDefault();
      onClick();
    }
  };

  const getTooltipText = () => {
    if (tooltipKey) {
      return t(tooltipKey);
    }
    if (isFindMe && status === 'disabled') {
      return t('findme.tooltip.mobileOnly');
    }
    if (status === 'disabled') {
      return t('dashboard.featureDisabled');
    }
    return '';
  };

  return (
    <div className="relative">
      <Link
        href={href}
        className={`${color} text-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:-translate-y-1 relative group min-h-[140px] ${
          status === 'disabled' ? 'opacity-60 cursor-not-allowed' : ''
        }`}
        onClick={handleClick}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
      <div className="flex items-start space-x-3 h-full">
        <Icon className="w-5 h-5 mt-1 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm leading-tight">{title}</h3>
          <p className="text-xs opacity-90 mt-1 leading-tight">{description}</p>
          
          {/* Show features for FindMe and Marketplace */}
          {features && features.length > 0 && (
            <div className="mt-3 space-y-1">
              {features.slice(0, 2).map((feature, index) => (
                <div key={index} className="flex items-center space-x-1">
                  <div className="w-1 h-1 bg-white rounded-full opacity-60 flex-shrink-0"></div>
                  <span className="text-xs opacity-75 truncate">{feature}</span>
                </div>
              ))}
              {features.length > 2 && (
                <div className="flex items-center space-x-1">
                  <div className="w-1 h-1 bg-white rounded-full opacity-60 flex-shrink-0"></div>
                  <span className="text-xs opacity-75">+{features.length - 2} more</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      {/* Status badge */}
      {badge && (
        <div className="absolute top-2 right-2 bg-gray-600 text-white text-xs font-bold rounded-full px-2 py-1 flex items-center justify-center min-w-[20px]">
          {badge}
        </div>
      )}
      
      {/* Status indicator */}
      {status && (
        <div className={`absolute bottom-2 right-2 w-3 h-3 rounded-full ${
          status === 'active' ? 'bg-green-400' : 
          status === 'warning' ? 'bg-yellow-400' : 'bg-gray-400'
        }`}></div>
      )}
      
      {/* Hover effect for disabled features */}
      {status === 'disabled' && (
        <div className="absolute inset-0 bg-black bg-opacity-50 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <span className="text-white text-sm font-medium text-center px-2">
            {isFindMe ? t('findme.mobileOnly') : t('dashboard.featureDisabled')}
          </span>
        </div>
      )}
      
      {/* Hover effect for warning status */}
      {status === 'warning' && (
        <div className="absolute inset-0 bg-yellow-500 bg-opacity-10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="absolute top-2 left-2 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
        </div>
      )}
      </Link>

      {/* Tooltip */}
      {showTooltip && getTooltipText() && (
        <div 
          className="absolute z-50 px-3 py-2 text-sm rounded-lg shadow-lg -top-2 left-1/2 transform -translate-x-1/2 -translate-y-full whitespace-nowrap"
          style={{
            color: colors.text.primary,
            backgroundColor: colors.background.card,
            borderColor: colors.ui.borderHover,
            borderWidth: '1px',
          }}
        >
          {getTooltipText()}
          <div 
            className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent"
            style={{ borderTopColor: colors.background.card }}
          ></div>
        </div>
      )}
    </div>
  );
}
