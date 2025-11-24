import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // Get footer settings from the database
    const settings = await prisma.systemSettings.findFirst({
      where: { key: 'footer_settings' }
    });
    
    // If no settings exist, return default settings
    if (!settings) {
      return NextResponse.json({
        links: [
          { text: 'About Us', href: '/about-us' },
          { text: 'Privacy Policy', href: '/legal/privacy-policy' },
          { text: 'Terms of Service', href: '/legal/terms-of-service' },
          { text: 'Contact', href: '/contact' }
        ],
        socialMedia: [
          { platform: 'Twitter', url: 'https://twitter.com/trudat' },
          { platform: 'Facebook', url: 'https://facebook.com/trudat' },
          { platform: 'LinkedIn', url: 'https://linkedin.com/company/trudat' }
        ],
        copyright: '© 2024 TruDat. All rights reserved.'
      });
    }

    // Parse the settings from JSON
    const footerSettings = JSON.parse(settings.value);
    return NextResponse.json(footerSettings);
  } catch (error) {
    console.error('Error fetching footer settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 