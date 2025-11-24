import { NextRequest } from 'next/server';
import { requireAnyRole } from '@/lib/admin-guards';
import { getSystemSetting, upsertSystemSetting } from '@/lib/mongo';
import { 
  withErrorHandling, 
  successResponse, 
  errorResponse,
  parseRequestBody,
  ValidationError,
  ForbiddenError
} from '@/lib/api-utils';

// Import available languages from the master list
import { ALL_LANGUAGE_OPTIONS } from '@/lib/languageConfig';
const ALL_AVAILABLE_LANGUAGES = ALL_LANGUAGE_OPTIONS.map(lang => lang.code);

type SupportedLanguage = string;

interface LanguageSettings {
  allLanguages: readonly string[];
  enabledLanguages: string[];
  defaultLanguage: string;
}

interface UpdateLanguagesRequest {
  enabledLanguages: string[];
}

export const GET = withErrorHandling(async () => {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    throw new ForbiddenError('Insufficient permissions to access language settings');
  }

  const raw = await getSystemSetting('enabled_languages');
  const enabledLanguages = raw ? JSON.parse(raw) : ['English'];
  
  const data: LanguageSettings = {
    allLanguages: ALL_AVAILABLE_LANGUAGES,
    enabledLanguages,
    defaultLanguage: 'English'
  };

  return successResponse(data);
});

export const PUT = withErrorHandling(async (req: NextRequest) => {
  const { allowed, admin } = await requireAnyRole(['OwnerAdmin', 'SuperAdmin', 'ContentAdmin']);
  if (!allowed || !admin) {
    throw new ForbiddenError('Insufficient permissions to update language settings');
  }

  const body = await parseRequestBody<UpdateLanguagesRequest>(req);
  
  if (!Array.isArray(body.enabledLanguages)) {
    throw new ValidationError('enabledLanguages must be an array');
  }

  const validLanguages = body.enabledLanguages.filter((lang): lang is SupportedLanguage => 
    ALL_AVAILABLE_LANGUAGES.includes(lang as SupportedLanguage)
  );

  if (validLanguages.length === 0) {
    throw new ValidationError('At least one valid language is required');
  }

  // Write ONLY the selected languages to database (complete replacement)
  await upsertSystemSetting(
    'enabled_languages',
    JSON.stringify(validLanguages),
    { 
      description: 'Languages enabled for the platform', 
      category: 'localization', 
      isAdminOnly: true, 
      updatedBy: admin.id 
    }
  );
  
  console.log('Database updated with enabled languages:', validLanguages);

  return successResponse({ 
    enabledLanguages: validLanguages,
    message: 'Language settings updated successfully'
  });
});


