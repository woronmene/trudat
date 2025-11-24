import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { 
  LegalPage, 
  LanguageCode, 
  normalizeLanguageCode, 
  generateLegalContentKey,
  validateLegalContent,
  DEFAULT_LEGAL_CONTENT,
  LEGAL_PAGE_TITLES
} from '@trudat/shared/lib/legal-content';

/**
 * Unified Legal Content API
 * 
 * This endpoint provides legal content for all platforms (web, mobile, admin)
 * with consistent language handling and caching.
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = (searchParams.get('page') as LegalPage) || 'terms-of-service';
    const languageInput = searchParams.get('lang') || 'en';
    const platform = searchParams.get('platform') || 'web'; // web, mobile, admin
    
    // Normalize language code
    const language = normalizeLanguageCode(languageInput);
    
    // Generate database key
    const key = generateLegalContentKey(page, language);
    
    try {
      // Try to get content from database
      const config = await prisma.systemConfig.findUnique({
        where: { key }
      });
      
      let content = config?.value || '';
      
      // If no content found, try English fallback
      if (!content && language !== 'en') {
        const englishKey = generateLegalContentKey(page, 'en');
        const englishConfig = await prisma.systemConfig.findUnique({
          where: { key: englishKey }
        });
        content = englishConfig?.value || '';
      }
      
      // If still no content, use default template
      if (!content) {
        content = DEFAULT_LEGAL_CONTENT[page];
      }
      
      // Validate content
      const validation = validateLegalContent(content);
      if (!validation.isValid) {
        console.warn(`Invalid legal content for ${page} in ${language}:`, validation.errors);
        content = DEFAULT_LEGAL_CONTENT[page];
      }
      
      return NextResponse.json({
        success: true,
        content: {
          page,
          language,
          content,
          title: LEGAL_PAGE_TITLES[page],
          lastUpdated: config?.updatedAt || new Date(),
          isActive: true
        }
      });
      
    } catch (dbError) {
      console.error('Database error:', dbError);
      
      // Fallback to default content
      return NextResponse.json({
        success: true,
        content: {
          page,
          language,
          content: DEFAULT_LEGAL_CONTENT[page],
          title: LEGAL_PAGE_TITLES[page],
          lastUpdated: new Date(),
          isActive: true
        }
      });
    }
    
  } catch (error) {
    console.error('Legal content API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to fetch legal content' 
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    // This endpoint is for admin use only
    const body = await request.json();
    const { page, language, content, adminId } = body;
    
    if (!adminId) {
      return NextResponse.json(
        { success: false, error: 'Admin authentication required' },
        { status: 401 }
      );
    }
    
    // Validate input
    if (!page || !language || !content) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    const normalizedLanguage = normalizeLanguageCode(language);
    const validation = validateLegalContent(content);
    
    if (!validation.isValid) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Invalid content', 
          details: validation.errors 
        },
        { status: 400 }
      );
    }
    
    // Generate database key
    const key = generateLegalContentKey(page, normalizedLanguage);
    
    // Save to database
    await prisma.systemConfig.upsert({
      where: { key },
      update: {
        value: content,
        description: `Legal content for ${page} in ${normalizedLanguage}`,
        type: 'string',
        isPublic: false,
        updatedAt: new Date()
      },
      create: {
        key,
        value: content,
        description: `Legal content for ${page} in ${normalizedLanguage}`,
        type: 'string',
        isPublic: false
      }
    });
    
    return NextResponse.json({
      success: true,
      message: 'Legal content updated successfully'
    });
    
  } catch (error) {
    console.error('Legal content update error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to update legal content' 
      },
      { status: 500 }
    );
  }
}
