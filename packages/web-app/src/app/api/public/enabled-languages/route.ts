import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    // Get current enabled languages from systemSettings with fallback
    let enabledLanguages = ['English'];
    
    try {
      const setting = await prisma.systemSettings.findUnique({ 
        where: { key: 'enabled_languages' } 
      });
      
      if (setting?.value) {
        const parsed = JSON.parse(setting.value);
        if (Array.isArray(parsed) && parsed.length > 0) {
          enabledLanguages = parsed;
        }
      }
    } catch (dbError) {
      console.warn('Database connection failed, using default languages:', dbError);
      // Continue with defaults
    }

    const res = NextResponse.json({
      enabledLanguages,
      defaultLanguage: 'English'
    });
    // Avoid client/proxy caching to ensure quick reflection after admin changes
    res.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.headers.set('Pragma', 'no-cache');
    res.headers.set('Expires', '0');
    return res;

  } catch (error) {
    console.error('Error fetching enabled languages:', error);
    // Fallback to English only if there's an error
    return NextResponse.json({
      enabledLanguages: ['English'],
      defaultLanguage: 'English'
    });
  }
}
