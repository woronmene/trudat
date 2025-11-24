'use client';

import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/hooks/useTranslation';

interface CustomAlertProps {
  message: string;
  onClose: () => void;
  type?: 'success' | 'error' | 'warning' | 'info';
}

export function CustomAlert({ message, onClose, type = 'info' }: CustomAlertProps) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(onClose, 200); // Allow animation to complete
  };

  const getAlertStyles = () => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'error':
        return 'bg-red-50 border-red-200 text-red-800';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 text-yellow-800';
      default:
        return 'bg-blue-50 border-blue-200 text-blue-800';
    }
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      default:
        return 'ℹ️';
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div 
        className={`max-w-md w-full mx-4 p-6 rounded-lg border-2 shadow-lg transform transition-all duration-200 ${
          isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        } ${getAlertStyles()}`}
      >
        <div className="flex items-center mb-4">
          <span className="text-2xl mr-3">{getIcon()}</span>
          <h3 className="text-lg font-semibold">TruDat Response:</h3>
        </div>
        
        <div className="mb-6">
          <p className="text-sm leading-relaxed">{message}</p>
        </div>
        
        <div className="flex justify-end">
          <button
            onClick={handleClose}
            className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            {t('common.ok')}
          </button>
        </div>
      </div>
    </div>
  );
}

// Custom alert function that can replace window.alert
export function showCustomAlert(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): Promise<void> {
  return new Promise((resolve) => {
    const alertContainer = document.createElement('div');
    document.body.appendChild(alertContainer);

    const handleClose = () => {
      document.body.removeChild(alertContainer);
      resolve();
    };

    // We need to render the React component
    import('react-dom/client').then(({ createRoot }) => {
      const root = createRoot(alertContainer);
      root.render(
        <CustomAlert 
          message={message} 
          onClose={handleClose} 
          type={type}
        />
      );
    });
  });
}

// Global alert override (optional - use with caution)
export function overrideGlobalAlert() {
  if (typeof window !== 'undefined') {
    window.alert = (message: string) => {
      showCustomAlert(message, 'info');
    };
  }
}
