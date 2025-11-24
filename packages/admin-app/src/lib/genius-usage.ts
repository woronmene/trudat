import { prisma } from '@/lib/prisma';

export async function trackGeniusUsage(
  apiKey: string, 
  endpoint: string, 
  requestData: any
) {
  // geniusApiUsage and geniusApiSubscription models not implemented yet
  return;
  // try {
  //   const startTime = Date.now();
    
  //   // Record API usage
  //   await prisma.geniusApiUsage.create({
  //     data: {
  //       apiKey,
  //       endpoint,
  //       responseTime: 0, // Will be updated after response
  //       statusCode: 200,
  //       userAgent: requestData.userAgent || 'Unknown',
  //       ipAddress: requestData.ipAddress || 'Unknown',
  //       requestData: requestData
  //     }
  //   });

  //   // Update subscription usage count
  //   await prisma.geniusApiSubscription.update({
  //     where: { apiKey },
  //     data: {
  //       usedCalls: {
  //         increment: 1
  //       }
  //     }
  //   });

  //   const responseTime = Date.now() - startTime;

  //   // Update response time
  //   await prisma.geniusApiUsage.updateMany({
  //     where: {
  //       apiKey,
  //       endpoint,
  //       timestamp: {
  //         gte: new Date(startTime)
  //       }
  //     },
  //     data: {
  //       responseTime
  //     }
  //   });

  // } catch (error) {
  //   console.error('TruDat GENIUS usage tracking error:', error);
  //   // Don't throw error to avoid breaking API functionality
  // }
}

export async function getGeniusUsageStats(apiKey: string, timeframe: string = '30d') {
  // geniusApiUsage model not implemented yet
  return null;
  // try {
  //   const startDate = new Date();
  //   startDate.setDate(startDate.getDate() - parseInt(timeframe));

  //   const usage = await prisma.geniusApiUsage.findMany({
  //     where: {
  //       apiKey,
  //       timestamp: {
  //         gte: startDate
  //       }
  //     },
  //     orderBy: {
  //       timestamp: 'desc'
  //     }
  //   });

  //   const stats = {
  //     totalCalls: usage.length,
  //     averageResponseTime: usage.reduce((acc, call) => acc + call.responseTime, 0) / usage.length || 0,
  //     endpoints: usage.reduce((acc, call) => {
  //       acc[call.endpoint] = (acc[call.endpoint] || 0) + 1;
  //       return acc;
  //     }, {} as Record<string, number>),
  //     statusCodes: usage.reduce((acc, call) => {
  //       acc[call.statusCode] = (acc[call.statusCode] || 0) + 1;
  //       return acc;
  //     }, {} as Record<number, number>)
  //   };

  //   return stats;
  // } catch (error) {
  //   console.error('TruDat GENIUS usage stats error:', error);
  //   return null;
  // }
} 