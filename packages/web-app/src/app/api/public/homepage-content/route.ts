import { NextRequest, NextResponse } from 'next/server';
import { getHomepageContent } from '@/lib/server-data';
import { withErrorHandling, successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get('language') || 'English';

    // Validate language parameter
    const validLanguages = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Italian', 'Pidgin', 'Swahili', 'Portuguese', 'Russian', 'Japanese', 'Korean', 'Arabic', 'Hindi', 'Hebrew'];
    if (!validLanguages.includes(language)) {
      return errorResponse('Invalid language parameter', 400);
    }

    // Get homepage content in the requested language using the admin-selected taglines/subtitles
    const content = await getHomepageContent(language);

    return successResponse(content, 'Homepage content retrieved successfully');
  } catch (error) {
    console.error('Error in homepage-content route:', error);
    return errorResponse('An unexpected error occurred', 500);
  }
}
