#!/usr/bin/env node

/**
 * TruDat Database Dump Script
 * 
 * This script creates a comprehensive dump of the MongoDB database
 * including all collections and their data.
 * 
 * Usage:
 *   node scripts/database-dump.js [options]
 * 
 * Options:
 *   --output-dir <path>    Directory to save dump files (default: ./database-dumps)
 *   --format <format>      Output format: json, bson, csv (default: json)
 *   --collections <list>   Comma-separated list of collections to dump (default: all)
 *   --exclude <list>       Comma-separated list of collections to exclude
 *   --compress             Compress the dump files
 *   --include-indexes      Include database indexes in the dump
 *   --help                 Show this help message
 */

const { MongoClient } = require('mongodb');
const fs = require('fs').promises;
const path = require('path');
const { createWriteStream } = require('fs');
const { pipeline } = require('stream');
const { promisify } = require('util');
const zlib = require('zlib');
const { exec } = require('child_process');
const { promisify: promisifyExec } = require('util');

const execAsync = promisifyExec;
const pipelineAsync = promisify(pipeline);

// Configuration
const DEFAULT_OUTPUT_DIR = './database-dumps';
const DEFAULT_FORMAT = 'json';

// Parse command line arguments
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    outputDir: DEFAULT_OUTPUT_DIR,
    format: DEFAULT_FORMAT,
    collections: null,
    exclude: [],
    compress: false,
    includeIndexes: false,
    help: false
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--output-dir':
        options.outputDir = args[++i];
        break;
      case '--format':
        options.format = args[++i];
        break;
      case '--collections':
        options.collections = args[++i].split(',').map(c => c.trim());
        break;
      case '--exclude':
        options.exclude = args[++i].split(',').map(c => c.trim());
        break;
      case '--compress':
        options.compress = true;
        break;
      case '--include-indexes':
        options.includeIndexes = true;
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
TruDat Database Dump Script

This script creates a comprehensive dump of the MongoDB database
including all collections and their data.

Usage:
  node scripts/database-dump.js [options]

Options:
  --output-dir <path>    Directory to save dump files (default: ./database-dumps)
  --format <format>      Output format: json, bson, csv (default: json)
  --collections <list>   Comma-separated list of collections to dump (default: all)
  --exclude <list>       Comma-separated list of collections to exclude
  --compress             Compress the dump files
  --include-indexes      Include database indexes in the dump
  --help                 Show this help message

Examples:
  # Dump all collections to JSON files
  node scripts/database-dump.js

  # Dump specific collections with compression
  node scripts/database-dump.js --collections "users,polls,votes" --compress

  # Exclude certain collections
  node scripts/database-dump.js --exclude "sessions,logs"

  # Use custom output directory
  node scripts/database-dump.js --output-dir /backups/trudat-$(date +%Y%m%d)
`);
}

// Get database connection
async function getDatabaseConnection() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  console.log('🔌 Connecting to MongoDB...');
  const client = new MongoClient(databaseUrl);
  await client.connect();
  
  const db = client.db('trudat');
  console.log('✅ Connected to database successfully');
  
  return { client, db };
}

// Get all collection names
async function getCollectionNames(db, options) {
  const collections = await db.listCollections().toArray();
  let collectionNames = collections.map(c => c.name);

  // Filter by collections option
  if (options.collections) {
    collectionNames = collectionNames.filter(name => 
      options.collections.includes(name)
    );
  }

  // Exclude collections
  if (options.exclude.length > 0) {
    collectionNames = collectionNames.filter(name => 
      !options.exclude.includes(name)
    );
  }

  return collectionNames;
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

// Dump collection to JSON
async function dumpCollectionToJson(db, collectionName, outputPath, compress = false) {
  console.log(`📄 Dumping collection: ${collectionName}`);
  
  const collection = db.collection(collectionName);
  const documents = await collection.find({}).toArray();
  
  const data = {
    collection: collectionName,
    count: documents.length,
    dumpedAt: new Date().toISOString(),
    documents: documents
  };

  let outputStream;
  if (compress) {
    const gzip = zlib.createGzip();
    outputStream = createWriteStream(outputPath + '.gz');
    await pipelineAsync(
      require('stream').Readable.from([JSON.stringify(data, null, 2)]),
      gzip,
      outputStream
    );
  } else {
    await fs.writeFile(outputPath, JSON.stringify(data, null, 2));
  }

  console.log(`✅ Dumped ${documents.length} documents from ${collectionName}`);
  return documents.length;
}

// Dump collection to BSON (using mongodump)
async function dumpCollectionToBson(db, collectionName, outputDir) {
  console.log(`📄 Dumping collection to BSON: ${collectionName}`);
  
  const databaseUrl = process.env.DATABASE_URL;
  const dbName = 'trudat';
  
  // Extract connection details from URL
  const url = new URL(databaseUrl);
  const host = url.hostname;
  const port = url.port || '27017';
  const username = url.username;
  const password = url.password;
  
  let mongodumpCmd = `mongodump --host ${host}:${port} --db ${dbName} --collection ${collectionName} --out ${outputDir}`;
  
  if (username && password) {
    mongodumpCmd += ` --username ${username} --password ${password}`;
  }
  
  try {
    const { stdout, stderr } = await execAsync(mongodumpCmd);
    if (stderr) {
      console.warn(`⚠️  mongodump warning: ${stderr}`);
    }
    console.log(`✅ BSON dump completed for ${collectionName}`);
  } catch (error) {
    console.error(`❌ BSON dump failed for ${collectionName}:`, error.message);
    throw error;
  }
}

// Dump collection to CSV
async function dumpCollectionToCsv(db, collectionName, outputPath) {
  console.log(`📄 Dumping collection to CSV: ${collectionName}`);
  
  const collection = db.collection(collectionName);
  const documents = await collection.find({}).toArray();
  
  if (documents.length === 0) {
    await fs.writeFile(outputPath, '');
    console.log(`✅ Empty CSV created for ${collectionName}`);
    return 0;
  }

  // Get all unique keys from all documents
  const allKeys = new Set();
  documents.forEach(doc => {
    Object.keys(doc).forEach(key => allKeys.add(key));
  });
  
  const headers = Array.from(allKeys);
  const csvRows = [headers.join(',')];
  
  documents.forEach(doc => {
    const row = headers.map(header => {
      const value = doc[header];
      if (value === null || value === undefined) {
        return '';
      }
      if (typeof value === 'object') {
        return `"${JSON.stringify(value).replace(/"/g, '""')}"`;
      }
      return `"${String(value).replace(/"/g, '""')}"`;
    });
    csvRows.push(row.join(','));
  });
  
  await fs.writeFile(outputPath, csvRows.join('\n'));
  console.log(`✅ CSV dump completed for ${collectionName} (${documents.length} rows)`);
  return documents.length;
}

// Dump database indexes
async function dumpIndexes(db, outputPath) {
  console.log('📊 Dumping database indexes...');
  
  const collections = await db.listCollections().toArray();
  const indexes = {};
  
  for (const collection of collections) {
    const collectionIndexes = await db.collection(collection.name).indexes();
    indexes[collection.name] = collectionIndexes;
  }
  
  const indexData = {
    database: 'trudat',
    dumpedAt: new Date().toISOString(),
    indexes: indexes
  };
  
  await fs.writeFile(outputPath, JSON.stringify(indexData, null, 2));
  console.log('✅ Database indexes dumped');
}

// Create dump summary
async function createDumpSummary(outputDir, collections, totalDocuments, options) {
  const summary = {
    database: 'trudat',
    dumpedAt: new Date().toISOString(),
    format: options.format,
    compressed: options.compress,
    collections: collections,
    totalDocuments: totalDocuments,
    options: {
      outputDir: options.outputDir,
      format: options.format,
      collections: options.collections,
      exclude: options.exclude,
      compress: options.compress,
      includeIndexes: options.includeIndexes
    }
  };
  
  const summaryPath = path.join(outputDir, 'dump-summary.json');
  await fs.writeFile(summaryPath, JSON.stringify(summary, null, 2));
  console.log('📋 Dump summary created');
}

// Main dump function
async function performDump(options) {
  const { client, db } = await getDatabaseConnection();
  
  try {
    // Create output directory
    await createOutputDirectory(options.outputDir);
    
    // Get collection names
    const collectionNames = await getCollectionNames(db, options);
    console.log(`📋 Found ${collectionNames.length} collections to dump:`, collectionNames);
    
    let totalDocuments = 0;
    const dumpResults = [];
    
    // Dump each collection
    for (const collectionName of collectionNames) {
      try {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        let outputPath;
        let documentCount = 0;
        
        switch (options.format) {
          case 'json':
            outputPath = path.join(options.outputDir, `${collectionName}-${timestamp}.json`);
            documentCount = await dumpCollectionToJson(db, collectionName, outputPath, options.compress);
            break;
            
          case 'bson':
            await dumpCollectionToBson(db, collectionName, options.outputDir);
            documentCount = await db.collection(collectionName).countDocuments();
            break;
            
          case 'csv':
            outputPath = path.join(options.outputDir, `${collectionName}-${timestamp}.csv`);
            documentCount = await dumpCollectionToCsv(db, collectionName, outputPath);
            break;
            
          default:
            throw new Error(`Unsupported format: ${options.format}`);
        }
        
        dumpResults.push({
          collection: collectionName,
          documents: documentCount,
          status: 'success'
        });
        
        totalDocuments += documentCount;
        
      } catch (error) {
        console.error(`❌ Failed to dump collection ${collectionName}:`, error.message);
        dumpResults.push({
          collection: collectionName,
          documents: 0,
          status: 'failed',
          error: error.message
        });
      }
    }
    
    // Dump indexes if requested
    if (options.includeIndexes) {
      const indexPath = path.join(options.outputDir, `indexes-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
      await dumpIndexes(db, indexPath);
    }
    
    // Create dump summary
    await createDumpSummary(options.outputDir, dumpResults, totalDocuments, options);
    
    console.log('\n🎉 Database dump completed successfully!');
    console.log(`📊 Total documents dumped: ${totalDocuments}`);
    console.log(`📁 Output directory: ${options.outputDir}`);
    console.log(`📋 Collections processed: ${dumpResults.length}`);
    
    // Show summary
    console.log('\n📋 Dump Summary:');
    dumpResults.forEach(result => {
      const status = result.status === 'success' ? '✅' : '❌';
      console.log(`  ${status} ${result.collection}: ${result.documents} documents`);
      if (result.error) {
        console.log(`    Error: ${result.error}`);
      }
    });
    
  } finally {
    await client.close();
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
  
  console.log('🚀 Starting TruDat Database Dump');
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
