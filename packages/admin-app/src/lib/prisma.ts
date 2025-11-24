// Re-export from the custom client
export { prisma, default } from './prisma-client';

// Error handling wrapper for Prisma operations
export async function withPrismaError<T>(
  operation: () => Promise<T>,
  context: string
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.error(`Prisma error in ${context}:`, error);
    throw new Error(`Database operation failed: ${error instanceof Error ? error.message : String(error)}`);
  }
} 