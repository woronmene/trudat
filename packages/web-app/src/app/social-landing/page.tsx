'use client';

import React, { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Shield, Phone, MapPin, TrendingUp, Users, CheckCircle } from 'lucide-react';
import Link from 'next/link';

export default function SocialLandingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pollNumber, setPollNumber] = useState<string | null>(null);

  useEffect(() => {
    // Get poll number from URL if coming from social share
    const poll = searchParams.get('poll');
    if (poll) {
      setPollNumber(poll);
    }
  }, [searchParams]);

  useEffect(() => {
    // If user is authenticated and has phone verification, redirect to poll
    if (session?.user && session.user.phoneVerified && pollNumber) {
      router.push(`/polls/${pollNumber}`);
    }
  }, [session, pollNumber, router]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2" style={{ borderColor: 'var(--brand-primary)' }}></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
      {/* Header */}
      <div className="bg-[#2D2D2D] border-b border-[#3A3A3A]">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-[#9BB3BF] rounded-lg flex items-center justify-center">
                <Shield size={24} className="text-[#1A1A1A]" />
              </div>
              <h1 className="text-2xl font-bold">TruDat</h1>
            </div>
            <div className="text-sm text-gray-400">
              Secure • Verified • Trusted
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold mb-4">
            Welcome to TruDat! 🗳️
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            The world's most secure polling platform with geographic mapping and real-time sentiment tracking.
          </p>
        </div>

        {/* Security Features */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-[#2D2D2D] rounded-lg p-6 border border-[#3A3A3A]">
            <div className="flex items-center mb-4">
              <Shield className="w-8 h-8 text-[#9BB3BF] mr-3" />
              <h3 className="text-xl font-semibold">Phone Verification Required</h3>
            </div>
            <p className="text-gray-300 mb-4">
              All voting requires phone number verification.
            </p>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                One vote per verified phone number
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Location services required for voting
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Geographic mapping for poll analytics
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Real-time sentiment changes
              </li>
            </ul>
          </div>

          <div className="bg-[#2D2D2D] rounded-lg p-6 border border-[#3A3A3A]">
            <div className="flex items-center mb-4">
              <MapPin className="w-8 h-8 text-[#9BB3BF] mr-3" />
              <h3 className="text-xl font-semibold">Geographic Mapping</h3>
            </div>
            <p className="text-gray-300 mb-4">
              See how opinions vary across different locations and demographics in real-time.
            </p>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Location-based voting analytics
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Regional sentiment tracking
              </li>
              <li className="flex items-center">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                Demographic insights
              </li>
            </ul>
          </div>
        </div>

        {/* Location Services Requirement */}
        <div className="bg-[#2D2D2D] rounded-lg p-6 border border-[#3A3A3A] mb-8">
          <div className="flex items-center mb-4">
            <MapPin className="w-8 h-8 text-[#9BB3BF] mr-3" />
            <h3 className="text-xl font-semibold">Location Services Required</h3>
          </div>
          <p className="text-gray-300 mb-4">
            TruDat's geographic mapping feature requires location access to provide accurate regional voting analytics and insights.
          </p>
          <div className="bg-[#1A1A1A] rounded-lg p-4 border border-[#3A3A3A]">
            <h4 className="font-semibold text-[#9BB3BF] mb-2">What we use location for:</h4>
            <ul className="space-y-1 text-sm text-gray-400">
              <li>• Geographic voting analytics and heat maps</li>
              <li>• Regional sentiment tracking and trends</li>
              <li>• Demographic insights and polling accuracy</li>
            </ul>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-[#2D2D2D] rounded-lg p-8 border border-[#3A3A3A] mb-12">
          <h3 className="text-2xl font-bold mb-6 text-center">How TruDat Works</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#9BB3BF] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-[#1A1A1A]">1</span>
              </div>
              <h4 className="font-semibold mb-2">Create Account</h4>
              <p className="text-sm text-gray-400">
                Sign up with email, verify your phone number, and enable location services for secure voting access.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#9BB3BF] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-[#1A1A1A]">2</span>
              </div>
              <h4 className="font-semibold mb-2">Vote & Track</h4>
              <p className="text-sm text-gray-400">
                Participate in polls and see real-time results with geographic mapping.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#9BB3BF] rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-[#1A1A1A]">3</span>
              </div>
              <h4 className="font-semibold mb-2">Share & Engage</h4>
              <p className="text-sm text-gray-400">
                Share polls on social media and invite others to join the discussion.
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center space-y-4">
          {session?.user ? (
            <div className="space-y-4">
              {session.user.phoneVerified ? (
                <div>
                  <p className="text-green-400 mb-4">✅ Your account is fully verified!</p>
                  {pollNumber ? (
                    <Link
                      href={`/polls/${pollNumber}`}
                      className="inline-block bg-[#9BB3BF] text-[#1A1A1A] px-8 py-3 rounded-lg font-semibold hover:bg-[#8FAADC] transition-colors"
                    >
                      View the Poll
                    </Link>
                  ) : (
                    <Link
                      href="/dashboard"
                      className="inline-block bg-[#9BB3BF] text-[#1A1A1A] px-8 py-3 rounded-lg font-semibold hover:bg-[#8FAADC] transition-colors"
                    >
                      Go to Dashboard
                    </Link>
                  )}
                </div>
              ) : (
                <div>
                  <p className="text-orange-400 mb-4">⚠️ Phone verification and location services required for voting</p>
                  <Link
                    href="/dashboard/profile"
                    className="inline-block bg-[#9BB3BF] text-[#1A1A1A] px-8 py-3 rounded-lg font-semibold hover:bg-[#8FAADC] transition-colors"
                  >
                    Complete Phone Verification
                  </Link>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-gray-300 mb-4">
                Ready to join the most secure polling platform?
              </p>
              <div className="space-x-4">
                <Link
                  href="/register"
                  className="inline-block bg-[#9BB3BF] text-[#1A1A1A] px-8 py-3 rounded-lg font-semibold hover:bg-[#8FAADC] transition-colors"
                >
                  Create Account
                </Link>
                <Link
                  href="/login"
                  className="inline-block border border-[#9BB3BF] text-[#9BB3BF] px-8 py-3 rounded-lg font-semibold hover:bg-[#9BB3BF] hover:text-[#1A1A1A] transition-colors"
                >
                  Sign In
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-gray-400 text-sm">
          <p>
            TruDat ensures the highest level of security in online polling.
            <br />
            Your privacy and the accuracy of our data are our top priorities.
          </p>
        </div>
      </div>
    </div>
  );
} 