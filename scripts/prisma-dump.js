#!/usr/bin/env node

/**
 * TruDat Prisma Database Dump Script
 * 
 * This script creates a comprehensive dump of the MongoDB database
 * using Prisma client to access all collections defined in the schema.
 * 
 * Usage:
 *   node scripts/prisma-dump.js [options]
 * 
 * Options:
 *   --output-dir <path>    Directory to save dump files (default: ./database-dumps)
 *   --compress             Compress the dump files
 *   --collections <list>   Comma-separated list of collections to dump (default: all)
 *   --exclude <list>       Comma-separated list of collections to exclude
 *   --help                 Show this help message
 */

const { PrismaClient } = require('@prisma/client');
const fs = require('fs').promises;
const path = require('path');
const zlib = require('zlib');
const { promisify } = require('util');

const gzip = promisify(zlib.gzip);

// Configuration
const DEFAULT_OUTPUT_DIR = './database-dumps';

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    outputDir: DEFAULT_OUTPUT_DIR,
    compress: false,
    collections: null,
    exclude: [],
    help: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--output-dir':
        options.outputDir = args[++i];
        break;
      case '--compress':
        options.compress = true;
        break;
      case '--collections':
        options.collections = args[++i].split(',').map(c => c.trim());
        break;
      case '--exclude':
        options.exclude = args[++i].split(',').map(c => c.trim());
        break;
      case '--help':
        options.help = true;
        break;
      default:
        console.error(`Unknown option: ${arg}`);
        process.exit(1);
    }
  }

  return options;
}

// Show help message
function showHelp() {
  console.log(`
TruDat Prisma Database Dump Script

This script creates a comprehensive dump of the MongoDB database
using Prisma client to access all collections defined in the schema.

Usage:
  node scripts/prisma-dump.js [options]

Options:
  --output-dir <path>    Directory to save dump files (default: ./database-dumps)
  --compress             Compress the dump files
  --collections <list>   Comma-separated list of collections to dump (default: all)
  --exclude <list>       Comma-separated list of collections to exclude
  --help                 Show this help message

Examples:
  # Dump all collections
  node scripts/prisma-dump.js

  # Dump specific collections with compression
  node scripts/prisma-dump.js --collections "user,poll,vote" --compress

  # Exclude certain collections
  node scripts/prisma-dump.js --exclude "session,adminLoginAttempt"

  # Use custom output directory
  node scripts/prisma-dump.js --output-dir /backups/trudat-$(date +%Y%m%d)
`);
}

// Create output directory
async function createOutputDirectory(outputDir) {
  try {
    await fs.mkdir(outputDir, { recursive: true });
    console.log(`📁 Created output directory: ${outputDir}`);
  } catch (error) {
    if (error.code !== 'EEXIST') {
      throw error;
    }
  }
}

// Get all Prisma models
function getPrismaModels() {
  return [
    'user',
    'account',
    'session',
    'verificationToken',
    'poll',
    'adminUser',
    'adminLoginAttempt',
    'adminSetting',
    'comment',
    'thread',
    'emoticon',
    'like',
    'reply',
    'category',
    'pollCategory',
    'actionBar',
    'element',
    'timeBar',
    'timeSlider',
    'analytics',
    'userSubscription',
    'subscriptionElement',
    'contentReport',
    'adminFunction',
    'forum',
    'forumBookmark',
    'forumPost',
    'forumReply',
    'forumParticipant',
    'forumInvitation',
    'forumPostLike',
    'forumPostShare',
    'forumReplyLike',
    'vote',
    'voteLocation',
    'bookmark',
    'apiCall',
    'heatMapUsage',
    'notificationPreferences',
    'userRole',
    'userPreferredCategory',
    'commentLike',
    'option',
    'pollNotification',
    'pollQualityScore',
    'adminAlert',
    'policeAdmin',
    'pollListing',
    'pollBid',
    'marketplaceTransaction',
    'sellerPaymentDetail',
    'sellerPayout',
    'pollTransferRequest',
    'adminActionLog',
    'userActivity',
    'location',
    'pollReaction',
    'bannerAd',
    'paymentIntent',
    'testimonial',
    'systemSettings',
    'featureFlag',
    'notification'
  ];
}

// Dump a single model
async function dumpModel(prisma, modelName, outputDir, compress = false) {
  console.log(`📄 Dumping model: ${modelName}`);
  
  try {
    // Get the model data
    const data = await prisma[modelName].findMany();
    
    const dumpData = {
      model: modelName,
      count: data.length,
      dumpedAt: new Date().toISOString(),
      records: data
    };

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    let outputPath = path.join(outputDir, `${modelName}-${timestamp}.json`);
    
    if (compress) {
      const jsonData = JSON.stringify(dumpData, null, 2);
      const compressed = await gzip(jsonData);
      outputPath += '.gz';
      await fs.writeFile(outputPath, compressed);
    } else {
      await fs.writeFile(outputPath, JSON.stringify(dumpData, null, 2));
    }

    console.log(`✅ Dumped ${data.length} records from ${modelName}`);
    return { model: modelName, count: data.length, status: 'success' };
    
  } catch (error) {
    console.error(`❌ Failed to dump model ${modelName}:`, error.message);
    return { model: modelName, count: 0, status: 'failed', error: error.message };
  }
}

// Create dump summary
async function createDumpSummary(outputDir, results, totalRecords, options) {
  const summary = {
    database: 'trudat',
    dumpedAt: new Date().toISOString(),
    compressed: options.compress,
    totalRecords: totalRecords,
    results: results,
    options: {
      outputDir: options.outputDir,
      compress: options.compress,
      collections: options.collections,
      exclude: options.exclude
    }
  };
  
  const summaryPath = path.join(outputDir, 'dump-summary.json');
  await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2));
  console.log('📋 Dump summary created');
}

// Main dump function
async function performDump(options) {
  const prisma = new PrismaClient();
  
  try {
    console.log('🔌 Connecting to database via Prisma...');
    await prisma.$connect();
    console.log('✅ Connected to database successfully');
    
    // Create output directory
    await createOutputDirectory(options.outputDir);
    
    // Get all models
    let models = getPrismaModels();
    
    // Filter by collections option
    if (options.collections) {
      models = models.filter(model => options.collections.includes(model));
    }
    
    // Exclude models
    if (options.exclude.length > 0) {
      models = models.filter(model => !options.exclude.includes(model));
    }
    
    console.log(`📋 Found ${models.length} models to dump:`, models);
    
    let totalRecords = 0;
    const results = [];
    
    // Dump each model
    for (const modelName of models) {
      const result = await dumpModel(prisma, modelName, options.outputDir, options.compress);
      results.push(result);
      totalRecords += result.count;
    }
    
    // Create dump summary
    await createDumpSummary(options.outputDir, results, totalRecords, options);
    
    console.log('\n🎉 Database dump completed successfully!');
    console.log(`📊 Total records dumped: ${totalRecords}`);
    console.log(`📁 Output directory: ${options.outputDir}`);
    console.log(`📋 Models processed: ${results.length}`);
    
    // Show summary
    console.log('\n📋 Dump Summary:');
    results.forEach(result => {
      const status = result.status === 'success' ? '✅' : '❌';
      console.log(`  ${status} ${result.model}: ${result.count} records`);
      if (result.error) {
        console.log(`    Error: ${result.error}`);
      }
    });
    
  } finally {
    await prisma.$disconnect();
    console.log('🔌 Database connection closed');
  }
}

// Main execution
async function main() {
  const options = parseArgs();
  
  if (options.help) {
    showHelp();
    return;
  }
  
  console.log('🚀 Starting TruDat Prisma Database Dump');
  console.log('Options:', options);
  console.log('');
  
  try {
    await performDump(options);
  } catch (error) {
    console.error('❌ Database dump failed:', error.message);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  });
}

module.exports = { performDump, parseArgs };
