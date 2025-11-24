'use client';

import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { FiUser, FiCalendar, FiAlertTriangle } from 'react-icons/fi';
import Link from 'next/link';

interface DemographicsRequiredProps {
  children: React.ReactNode;
  showWarning?: boolean;
}

export default function DemographicsRequired({ children, showWarning = false }: DemographicsRequiredProps) {
  const { data: session } = useSession();
  const router = useRouter();

  // Check if user is missing required demographics
  const isMissingDemographics = session?.user && (
    !session.user.dateOfBirth || 
    !session.user.gender
  );

  if (!isMissingDemographics) {
    return <>{children}</>;
  }

  if (showWarning) {
    return (
      <div className="bg-yellow-900/20 border border-yellow-700/50 rounded-lg p-4 mb-4">
        <div className="flex items-start space-x-3">
          <FiAlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <h3 className="text-sm font-medium text-yellow-200">
              Complete Your Profile
            </h3>
            <p className="text-sm text-yellow-100 mt-1">
              Please provide your age and gender to help us improve your experience and enable advanced analytics features.
            </p>
            <Link 
              href="/profile"
              className="inline-flex items-center mt-2 px-3 py-1.5 text-xs font-medium text-yellow-900 bg-yellow-400 rounded-md hover:bg-yellow-300 transition-colors"
            >
              Complete Profile
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Full blocking overlay
  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-900/20 mb-4">
            <FiUser className="h-6 w-6 text-yellow-400" />
          </div>
          
          <h2 className="text-xl font-semibold text-white mb-2">
            Complete Your Profile
          </h2>
          
          <p className="text-gray-300 mb-6">
            To provide you with the best experience and enable advanced features, we need a few more details about you.
          </p>

          <div className="space-y-3 mb-6">
            <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
              <FiCalendar className="w-5 h-5 text-gray-400" />
              <div className="text-left">
                <p className="text-sm font-medium text-white">Date of Birth</p>
                <p className="text-xs text-gray-400">Required for age-based analytics</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-3 p-3 bg-gray-800 rounded-lg">
              <FiUser className="w-5 h-5 text-gray-400" />
              <div className="text-left">
                <p className="text-sm font-medium text-white">Gender</p>
                <p className="text-xs text-gray-400">Required for demographic insights</p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => router.push('/profile')}
              className="w-full bg-indigo-600 text-white py-2 px-4 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Complete Profile Now
            </button>
            
            <button
              onClick={() => router.push('/')}
              className="w-full bg-gray-700 text-gray-300 py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors text-sm"
            >
              Maybe Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
} 