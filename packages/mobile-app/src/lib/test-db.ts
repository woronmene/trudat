import { PrismaClient } from '@prisma/client';

async function testConnection() {
  const prisma = new PrismaClient();
  
  try {
    console.log('Testing database connection...');
    // Try to fetch a single user to test the connection
    const result = await prisma.user.findFirst();
    console.log('Database connection successful!');
    console.log('Connection test result:', result ? 'Found data' : 'No data found');
  } catch (error) {
    console.error('Database connection failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection(); 