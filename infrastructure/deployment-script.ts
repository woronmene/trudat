#!/usr/bin/env tsx

import { deployTruDatCDN, PRODUCTION_CONFIG, STAGING_CONFIG } from './aws-cloudfront-config';
import { TruDatCloudWatchDashboard, TruDatCloudWatchAlarms } from './monitoring/cloudwatch-setup';
import { writeFileSync, readFileSync } from 'fs';
import { join } from 'path';

// Environment configuration
const ENVIRONMENT = process.env.NODE_ENV as 'production' | 'staging' || 'staging';
const CONFIG = ENVIRONMENT === 'production' ? PRODUCTION_CONFIG : STAGING_CONFIG;

interface DeploymentResult {
  distributionId: string;
  domainName: string;
  status: string;
  dashboardCreated: boolean;
  alarmsCreated: boolean;
}

/**
 * Main deployment function
 */
async function deployTruDatCDN(): Promise<DeploymentResult> {
  console.log(`🚀 Starting TruDat CloudFront deployment for ${ENVIRONMENT}...`);
  console.log(`📍 Domain: ${CONFIG.domain}`);
  console.log(`🔗 API Domain: ${CONFIG.apiDomain}`);
  
  try {
    // Step 1: Deploy CloudFront Distribution
    console.log('\n📡 Step 1: Creating CloudFront distribution...');
    const distribution = await deployTruDatCDN(ENVIRONMENT);
    
    if (!distribution.distributionId) {
      throw new Error('Failed to create CloudFront distribution - no ID returned');
    }
    
    console.log(`✅ CloudFront distribution created successfully!`);
    console.log(`   Distribution ID: ${distribution.distributionId}`);
    console.log(`   Domain: ${distribution.domainName}`);
    console.log(`   Status: ${distribution.status}`);
    
    // Step 2: Create CloudWatch Dashboard
    console.log('\n📊 Step 2: Setting up CloudWatch monitoring...');
    const dashboard = new TruDatCloudWatchDashboard(distribution.distributionId);
    await dashboard.createTruDatDashboard();
    console.log('✅ CloudWatch dashboard created');
    
    // Step 3: Create CloudWatch Alarms
    console.log('\n🚨 Step 3: Setting up CloudWatch alarms...');
    const alarms = new TruDatCloudWatchAlarms(distribution.distributionId);
    await alarms.createTruDatAlarms();
    console.log('✅ CloudWatch alarms created');
    
    // Step 4: Update environment configuration
    console.log('\n📝 Step 4: Updating environment configuration...');
    await updateEnvironmentConfig(distribution.distributionId, distribution.domainName);
    console.log('✅ Environment configuration updated');
    
    // Step 5: Generate deployment summary
    console.log('\n📋 Step 5: Generating deployment summary...');
    const summary = generateDeploymentSummary({
      distributionId: distribution.distributionId,
      domainName: distribution.domainName,
      status: distribution.status,
      dashboardCreated: true,
      alarmsCreated: true
    });
    
    console.log('\n🎉 TruDat CloudFront deployment completed successfully!');
    console.log(summary);
    
    return {
      distributionId: distribution.distributionId,
      domainName: distribution.domainName,
      status: distribution.status,
      dashboardCreated: true,
      alarmsCreated: true
    };
    
  } catch (error) {
    console.error('\n❌ Deployment failed:', error);
    
    // Provide helpful error messages
    if (error instanceof Error) {
      if (error.message.includes('InvalidViewerCertificate')) {
        console.error('\n💡 SSL Certificate Issue:');
        console.error('   - Ensure ACM certificate exists in us-east-1');
        console.error('   - Verify certificate is validated');
        console.error('   - Check certificate ARN in configuration');
      } else if (error.message.includes('NoSuchHostedZone')) {
        console.error('\n💡 DNS Issue:');
        console.error('   - Verify Route 53 hosted zone exists');
        console.error('   - Check domain ownership');
      } else if (error.message.includes('AccessDenied')) {
        console.error('\n💡 Permission Issue:');
        console.error('   - Verify AWS credentials have CloudFront permissions');
        console.error('   - Check IAM policy includes CloudWatch permissions');
      }
    }
    
    throw error;
  }
}

/**
 * Update environment configuration with new CloudFront details
 */
async function updateEnvironmentConfig(distributionId: string, domainName: string) {
  const envFile = ENVIRONMENT === 'production' ? '.env.production' : '.env.staging';
  const envPath = join(process.cwd(), envFile);
  
  try {
    // Read existing env file
    let envContent = '';
    try {
      envContent = readFileSync(envPath, 'utf-8');
    } catch {
      console.log(`📄 Creating new ${envFile} file...`);
    }
    
    // Update or add CloudFront configuration
    const updates = [
      `CLOUDFRONT_DISTRIBUTION_ID=${distributionId}`,
      `CLOUDFRONT_DOMAIN=${domainName}`,
      `CDN_ENABLED=true`,
      `CDN_ENVIRONMENT=${ENVIRONMENT}`
    ];
    
    let updatedContent = envContent;
    
    updates.forEach(update => {
      const [key] = update.split('=');
      const existingLineRegex = new RegExp(`^${key}=.*$`, 'm');
      
      if (existingLineRegex.test(updatedContent)) {
        updatedContent = updatedContent.replace(existingLineRegex, update);
      } else {
        updatedContent += `\n${update}`;
      }
    });
    
    // Write updated env file
    writeFileSync(envPath, updatedContent.trim() + '\n');
    console.log(`   Updated ${envFile} with CloudFront configuration`);
    
  } catch (error) {
    console.warn(`⚠️  Could not update ${envFile}:`, error);
    console.log('\n📝 Manual configuration required:');
    console.log(`   Add these to your ${envFile}:`);
    console.log(`   CLOUDFRONT_DISTRIBUTION_ID=${distributionId}`);
    console.log(`   CLOUDFRONT_DOMAIN=${domainName}`);
    console.log(`   CDN_ENABLED=true`);
  }
}

/**
 * Generate deployment summary
 */
function generateDeploymentSummary(result: DeploymentResult): string {
  const dashboardUrl = `https://console.aws.amazon.com/cloudwatch/home?region=us-east-1#dashboards:name=TruDat-CloudFront-${result.distributionId}`;
  const distributionUrl = `https://console.aws.amazon.com/cloudfront/home#distribution-settings:${result.distributionId}`;
  
  return `
📊 DEPLOYMENT SUMMARY
════════════════════════════════════════════════════════

🌐 CloudFront Distribution
   ID: ${result.distributionId}
   Domain: ${result.domainName}
   Status: ${result.status}
   Console: ${distributionUrl}

📈 Monitoring
   Dashboard: ${dashboardUrl}
   Alarms: ${result.alarmsCreated ? '✅ Created' : '❌ Failed'}

🔧 Next Steps
   1. Wait for distribution to deploy (15-20 minutes)
   2. Update DNS records to point to CloudFront domain
   3. Test API endpoints with cache headers
   4. Monitor cache hit rates in CloudWatch

⚡ Performance Expectations
   - 60-80% faster global response times
   - 80%+ cache hit rate target
   - Reduced origin server load
   - Better user experience worldwide

💰 Cost Optimization
   - Monitor monthly data transfer costs
   - Review cache policies quarterly
   - Optimize TTL settings based on usage patterns

🚨 Important Notes
   - Distribution deployment takes 15-20 minutes
   - DNS propagation may take up to 48 hours
   - Monitor CloudWatch alarms for performance issues
   - Cache invalidation costs $0.005 per path

📋 Configuration Files Updated
   - ${ENVIRONMENT === 'production' ? '.env.production' : '.env.staging'}
   - CloudWatch dashboard created
   - CloudWatch alarms configured

════════════════════════════════════════════════════════
`;
}

/**
 * Validate prerequisites before deployment
 */
async function validatePrerequisites() {
  console.log('🔍 Validating deployment prerequisites...');
  
  const required = [
    'AWS_ACCESS_KEY_ID',
    'AWS_SECRET_ACCESS_KEY'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:');
    missing.forEach(key => console.error(`   - ${key}`));
    console.error('\n💡 Set these in your environment or .env file');
    process.exit(1);
  }
  
  if (ENVIRONMENT === 'production' && !CONFIG.certificateArn) {
    console.warn('⚠️  Production deployment without SSL certificate');
    console.warn('   Consider setting ACM_CERTIFICATE_ARN for HTTPS');
  }
  
  console.log('✅ Prerequisites validated');
}

/**
 * CLI argument parsing
 */
function parseArgs() {
  const args = process.argv.slice(2);
  const flags = {
    force: args.includes('--force'),
    skipValidation: args.includes('--skip-validation'),
    dryRun: args.includes('--dry-run'),
    help: args.includes('--help') || args.includes('-h')
  };
  
  if (flags.help) {
    console.log(`
TruDat CloudFront Deployment Script

Usage: npx tsx infrastructure/deployment-script.ts [options]

Options:
  --force              Skip confirmation prompts
  --skip-validation    Skip prerequisite validation
  --dry-run           Show what would be deployed without actually deploying
  --help, -h          Show this help message

Environment:
  NODE_ENV=production  Deploy to production (default: staging)
  
Examples:
  npx tsx infrastructure/deployment-script.ts
  NODE_ENV=production npx tsx infrastructure/deployment-script.ts --force
  npx tsx infrastructure/deployment-script.ts --dry-run
`);
    process.exit(0);
  }
  
  return flags;
}

/**
 * Main execution
 */
async function main() {
  const flags = parseArgs();
  
  console.log('🚀 TruDat CloudFront Deployment Script');
  console.log('═══════════════════════════════════════\n');
  
  if (flags.dryRun) {
    console.log('🔍 DRY RUN MODE - No changes will be made\n');
    console.log(`Would deploy to: ${ENVIRONMENT}`);
    console.log(`Domain: ${CONFIG.domain}`);
    console.log(`API Domain: ${CONFIG.apiDomain}`);
    console.log(`SSL Certificate: ${CONFIG.certificateArn ? 'Configured' : 'None'}`);
    return;
  }
  
  if (!flags.skipValidation) {
    await validatePrerequisites();
  }
  
  if (!flags.force) {
    console.log(`⚠️  About to deploy CloudFront for ${ENVIRONMENT} environment`);
    console.log(`   Domain: ${CONFIG.domain}`);
    console.log(`   This will create AWS resources and may incur costs.`);
    console.log(`   Press Ctrl+C to cancel or Enter to continue...`);
    
    await new Promise(resolve => {
      process.stdin.once('data', resolve);
    });
  }
  
  try {
    const result = await deployTruDatCDN();
    
    console.log('\n🎉 Deployment completed successfully!');
    console.log(`📍 Distribution ID: ${result.distributionId}`);
    
    process.exit(0);
  } catch (error) {
    console.error('\n💥 Deployment failed!');
    process.exit(1);
  }
}

// Execute if run directly
if (require.main === module) {
  main().catch(console.error);
}

export { deployTruDatCDN, validatePrerequisites, updateEnvironmentConfig }; 