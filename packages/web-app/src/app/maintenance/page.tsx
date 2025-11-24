'use client';

import React, { useState, useEffect } from 'react';

interface MaintenanceContent {
  title: string;
  message: string;
  quote: string;
  author: string;
  location: string;
}

export default function MaintenancePage() {
  const [content, setContent] = useState<MaintenanceContent>({
    title: 'We are working on the backend to improve the platform and will be live shortly',
    message: 'We are working on the backend to improve the platform and will be live shortly',
    quote: 'Silence in the face of injustice can never bring Peace.\nPeace demands action and not absence.\nPeace is not about building borders, Peace is about building communities.\nPeace is not the silence of guns, but the harmony of voices',
    author: 'Kailash Satyarthi',
    location: 'The Vatican 2025'
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchMaintenanceContent();
  }, []);

  const fetchMaintenanceContent = async () => {
    try {
      // Fetch from admin app API (using correct port)
      const response = await fetch(`${process.env.NEXT_PUBLIC_ADMIN_APP_URL || 'http://localhost:3000'}/api/admin/maintenance/content`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        // Add timeout to prevent hanging
        signal: AbortSignal.timeout(5000)
      });
      
      if (response.ok) {
        const data = await response.json();
        // Map the response to our content structure
        setContent({
          title: data.title || 'We are working on the backend to improve the platform and will be live shortly',
          message: data.message || 'We are working on the backend to improve the platform and will be live shortly',
          quote: data.quote || 'Silence in the face of injustice can never bring Peace.\nPeace demands action and not absence.\nPeace is not about building borders, Peace is about building communities.\nPeace is not the silence of guns, but the harmony of voices',
          author: data.author || 'Kailash Satyarthi',
          location: data.location || 'The Vatican 2025'
        });
      } else {
        // If response is not ok, keep default content (this is normal during maintenance)
        console.log('Maintenance content API not available, using default content');
      }
    } catch (error) {
      // This is expected during maintenance mode - not an error
      console.log('Using default maintenance content (this is normal during maintenance)');
      // Keep default content if fetch fails
    } finally {
      // Always set loading to false, regardless of success or failure
      setIsLoading(false);
    }
  };

  // Show loading state while fetching content
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4 relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
          <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
        </div>

        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 md:p-16 border border-white/20">
            <div className="w-24 h-24 mx-auto bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg animate-bounce mb-8">
              <svg className="w-12 h-12 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-8 leading-tight">
              Loading Maintenance Information...
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-16 leading-relaxed">
              Please wait while we prepare the maintenance page
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000"></div>
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Main Content Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-8 md:p-16 border border-white/20">
          {/* Maintenance Icon with Animation */}
          <div className="mb-12">
            <div className="w-24 h-24 mx-auto bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg animate-bounce">
              <svg 
                className="w-12 h-12 text-white" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" 
                />
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" 
                />
              </svg>
            </div>
          </div>

          {/* Main Message */}
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-8 leading-tight">
            {content.title}
          </h1>

          {/* Subtitle */}
          <p className="text-xl md:text-2xl text-white/80 mb-16 leading-relaxed">
            {content.message}
          </p>

          {/* Quote Section with Enhanced Design */}
          <div className="mt-16 p-8 bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 relative">
            {/* Quote Icon */}
            <div className="absolute -top-4 left-8 w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z"/>
              </svg>
            </div>

            <blockquote className="text-lg md:text-2xl text-white/90 italic leading-relaxed pt-4">
              "{content.quote.split('\n').map((line, index) => (
                <React.Fragment key={index}>
                  {line}
                  {index < content.quote.split('\n').length - 1 && <br />}
                </React.Fragment>
              ))}"
            </blockquote>
            
            <div className="mt-8 text-right">
              <cite className="text-lg font-semibold text-white not-italic">
                {content.author}
              </cite>
              <br />
              <span className="text-base text-white/70">
                {content.location}
              </span>
            </div>
          </div>

          {/* Footer with Animation */}
          <div className="mt-12 flex items-center justify-center space-x-2">
            <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse"></div>
            <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse animation-delay-200"></div>
            <div className="w-2 h-2 bg-white/60 rounded-full animate-pulse animation-delay-400"></div>
            <span className="ml-4 text-white/60 text-sm">Thank you for your patience</span>
          </div>
        </div>
      </div>

      {/* Custom CSS for animations */}
      <style jsx>{`
        .animation-delay-200 {
          animation-delay: 0.2s;
        }
        .animation-delay-400 {
          animation-delay: 0.4s;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
