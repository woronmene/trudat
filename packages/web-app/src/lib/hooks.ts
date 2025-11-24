import { IconType } from 'react-icons';
import { FaFacebook, FaTwitter, FaInstagram, FaLinkedin, FaApple, FaGooglePlay } from 'react-icons/fa';

export const useFormattedEmail = () => 'contact@trudat.com';

export const useFormattedPhone = () => '+1 (555) 123-4567';

export const useFormattedAddress = () => '123 Innovation Street, Tech City, TC 12345';

interface SocialLink {
  href: string;
  label: string;
}

export const useSocialLinks = (): SocialLink[] => [
  {
    href: 'https://facebook.com/trudat',
    label: 'Facebook',
  },
  {
    href: 'https://twitter.com/trudat',
    label: 'Twitter',
  },
  {
    href: 'https://instagram.com/trudat',
    label: 'Instagram',
  },
  {
    href: 'https://linkedin.com/company/trudat',
    label: 'LinkedIn',
  },
];

interface AppLink {
  href: string;
  label: string;
}

export const useAppLinks = (): AppLink[] => [
  {
    href: process.env.NEXT_PUBLIC_APPLE_APP_STORE_URL || 'https://apps.apple.com/app/trudat',
    label: 'Download on App Store',
  },
  {
    href: process.env.NEXT_PUBLIC_GOOGLE_PLAY_STORE_URL || 'https://play.google.com/store/apps/details?id=com.trudat.app',
    label: 'Get it on Google Play',
  },
];

interface NavLink {
  href: string;
  label: string;
}

export const useLegalLinks = (): NavLink[] => [
  {
    href: '/legal/privacy-policy',
    label: 'Privacy Policy',
  },
  {
    href: '/legal/terms',
    label: 'Terms of Service',
  },
  {
    href: '/legal/data-protection',
    label: 'Data Protection',
  },
  {
    // removed cookies and accessibility pages per request
  },
];

export const useCompanyLinks = (): NavLink[] => [
  {
    href: '/about',
    label: 'About Us',
  },
  {
    href: '/contact',
    label: 'Contact',
  },
  {
    href: '/careers',
    label: 'Careers',
  },
  {
    href: '/blog',
    label: 'Blog',
  },
]; 