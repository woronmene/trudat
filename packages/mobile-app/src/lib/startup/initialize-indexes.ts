import { indexManager } from '@/lib/services/IndexManager';

// Initialize indexes on app startup
export async function initializeIndexesOnStartup(): Promise<void> {
  try {
    console.log('🚀 Initializing performance indexes on startup...');
    
    // Ensure all core indexes exist
    await indexManager.ensureCoreIndexes();
    
    console.log('✅ Startup index initialization completed');
  } catch (error) {
    console.error('❌ Startup index initialization failed:', error);
    // Don't throw - this shouldn't prevent app startup
  }
}

// Export for use in app initialization
export default initializeIndexesOnStartup; 