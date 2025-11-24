import { NextResponse } from 'next/server';
import { getSystemSetting, upsertSystemSetting } from '@/lib/mongo';

export async function GET() {
  try {
    // Test database connection
    const testKey = 'test_connection';
    const testValue = 'connection_works_' + Date.now();
    
    // Try to save a test value
    await upsertSystemSetting(testKey, testValue, {
      description: 'Test connection',
      category: 'test',
      isAdminOnly: true,
      updatedBy: 'test'
    });
    
    // Try to read it back
    const retrieved = await getSystemSetting(testKey);
    
    // Check current enabled_languages
    const currentLanguages = await getSystemSetting('enabled_languages');
    
    return NextResponse.json({
      success: true,
      testValue,
      retrieved,
      connectionWorks: retrieved === testValue,
      currentLanguages: currentLanguages ? JSON.parse(currentLanguages) : 'NOT_FOUND',
      databaseUrl: process.env.DATABASE_URL ? 'SET' : 'NOT_SET'
    });
    
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      databaseUrl: process.env.DATABASE_URL ? 'SET' : 'NOT_SET'
    }, { status: 500 });
  }
}
