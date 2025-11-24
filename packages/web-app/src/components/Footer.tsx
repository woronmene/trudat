'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Shield, Lock } from 'lucide-react';
import { FaTwitter, FaLinkedin, FaApple, FaGooglePlay } from 'react-icons/fa';
import { IconType } from 'react-icons';
import { useTheme } from '@/contexts/ThemeContext';

interface SocialLink {
  href: string;
  label: string;
  icon: IconType;
}

interface AppLink {
  href: string;
  label: string;
  icon: IconType;
}

interface LegalLink {
  href: string;
  label: string;
}

interface CompanyLink {
  href: string;
  label: string;
}

// Temporary hooks until we implement the real ones
const useAppName = () => 'TruDat';
const useFormattedEmail = () => 'contact@trudat.com';
const useFormattedPhone = () => '+1 (555) 123-4567';
const useFormattedAddress = () => '123 Main St, City, State 12345';
const useSocialLinks = (): SocialLink[] => [
  { href: 'https://twitter.com/trudat', label: 'Twitter', icon: FaTwitter },
  { href: 'https://linkedin.com/company/trudat', label: 'LinkedIn', icon: FaLinkedin }
];
const useAppLinks = (): AppLink[] => [
  { href: '/download/ios', label: 'App Store', icon: FaApple },
  { href: '/download/android', label: 'Google Play', icon: FaGooglePlay }
];
const useLegalLinks = (): LegalLink[] => [
  { href: '/legal/privacy-policy', label: 'Privacy Policy' },
  { href: '/legal/data-protection', label: 'Data Protection' }
];
const useCompanyLinks = (): CompanyLink[] => [
  { href: '/about-us', label: 'About Us' },
  { href: '/testimonials', label: 'Testimonials' }
];

// Hook to fetch user count
const useUserCount = () => {
  const [userCount, setUserCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUserCount = async () => {
      try {
        const response = await fetch('/api/users/count');
        if (response.ok) {
          const data = await response.json();
          setUserCount(data.count);
        }
      } catch (error) {
        console.error('Error fetching user count:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserCount();
  }, []);

  return { userCount, isLoading };
};

export default function Footer() {
  // Always use dark theme colors for footer (hardcoded)
  const darkThemeColors = {
    background: {
      primary: '#1A1A1A',
      secondary: '#2A2A2A',
      tertiary: '#3A3A3A'
    },
    text: {
      primary: '#FFFFFF',
      secondary: '#D1D5DB',
      tertiary: '#9CA3AF'
    },
    ui: {
      border: '#2A2A2A'
    },
    brand: {
      primary: '#9BB3BF'
    }
  };
  const appName = useAppName();
  const email = useFormattedEmail();
  const phone = useFormattedPhone();
  const address = useFormattedAddress();
  const socialLinks = useSocialLinks();
  const appLinks = useAppLinks();
  const legalLinks = useLegalLinks();
  const companyLinks = useCompanyLinks();
  const { userCount, isLoading } = useUserCount();

  return (
    <footer 
      className="relative py-8"
      style={{ 
        backgroundColor: darkThemeColors.background.primary,
        color: darkThemeColors.text.primary
      }}
    >
      <div 
        className="absolute inset-0 opacity-95"
        style={{ backgroundColor: darkThemeColors.background.primary }}
      ></div>
      <div className="container mx-auto px-4 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-4">
            <h3 className="text-lg font-semibold mb-4" style={{ color: darkThemeColors.brand.primary }}>{appName}</h3>
            <div className="flex flex-col space-y-2">
              {companyLinks.map((link) => (
                <Link 
                  key={link.href}
                  href={link.href} 
                  className="transition-colors duration-300 text-sm"
                  style={{ color: darkThemeColors.text.secondary }}
                  onMouseEnter={(e) => e.currentTarget.style.color = darkThemeColors.brand.primary}
                  onMouseLeave={(e) => e.currentTarget.style.color = darkThemeColors.text.secondary}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Legal */}
          <div className="lg:col-span-3">
            <h3 className="text-lg font-semibold mb-4 text-[#9BB3BF]">Legal</h3>
            <div className="flex flex-col space-y-2">
              {legalLinks.map((link) => (
                <Link 
                  key={link.href}
                  href={link.href} 
                  className="transition-colors duration-300 text-sm"
                  style={{ color: darkThemeColors.text.secondary }}
                  onMouseEnter={(e) => e.currentTarget.style.color = darkThemeColors.brand.primary}
                  onMouseLeave={(e) => e.currentTarget.style.color = darkThemeColors.text.secondary}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Connect With Us */}
          <div className="lg:col-span-3">
            <h3 className="text-lg font-semibold mb-4 text-[#9BB3BF]">Connect With Us</h3>
            <div className="flex space-x-6">
              {socialLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-[#9BB3BF] transition-colors duration-300"
                    aria-label={link.label}
                  >
                    <Icon className="w-5 h-5" />
                  </a>
                );
              })}
            </div>
            <p className="text-sm text-gray-400 mt-3">
              A {isLoading ? '...' : userCount?.toLocaleString() || '0'} Strong Community!
            </p>
          </div>

          {/* Download App */}
          <div className="lg:col-span-2">
            <h3 className="text-lg font-semibold mb-4 text-[#9BB3BF]">Download App</h3>
            <div className="flex flex-col space-y-3">
              {appLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gray-400 hover:text-[#9BB3BF] transition-colors duration-300 flex items-center space-x-2"
                    aria-label={link.label}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{link.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-gray-800">
          <p className="text-gray-500 text-center text-sm">
            © {new Date().getFullYear()} {appName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
} 