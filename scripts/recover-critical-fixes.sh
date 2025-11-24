#!/bin/bash

# Critical Fixes Recovery Script
# This script helps recover from issues with the critical fixes implementation

set -e

echo "🔧 TruDat Critical Fixes Recovery Script"
echo "========================================"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "Please run this script from the TruDat root directory"
    exit 1
fi

print_status "Starting critical fixes recovery process..."

# Step 1: Check Prisma Schema
print_status "Step 1: Checking Prisma schema..."
if grep -q "uniqueVoterCount" packages/shared/prisma/schema.prisma && grep -q "countryCode3" packages/shared/prisma/schema.prisma; then
    print_success "Prisma schema contains required fields"
else
    print_error "Prisma schema is missing required fields!"
    print_status "Please add the following to packages/shared/prisma/schema.prisma:"
    echo "  uniqueVoterCount   Int            @default(0)"
    echo "  countryCode3 String?"
    echo "  @@index([uniqueVoterCount])"
    echo "  @@index([countryCode3])"
    exit 1
fi

# Step 2: Regenerate Prisma Client
print_status "Step 2: Regenerating Prisma client..."
cd packages/shared
if npx prisma generate; then
    print_success "Prisma client regenerated successfully"
else
    print_error "Failed to regenerate Prisma client"
    exit 1
fi
cd ../..

# Step 3: Check if migration script exists
print_status "Step 3: Checking migration script..."
if [ -f "packages/web-app/src/scripts/recalculatePollCounts.ts" ]; then
    print_success "Migration script found"
else
    print_error "Migration script not found!"
    print_status "Please ensure packages/web-app/src/scripts/recalculatePollCounts.ts exists"
    exit 1
fi

# Step 4: Run migration script
print_status "Step 4: Running poll counts recalculation..."
cd packages/web-app
if npx tsx src/scripts/recalculatePollCounts.ts; then
    print_success "Poll counts recalculation completed"
else
    print_warning "Migration script had issues, but continuing..."
fi
cd ../..

# Step 5: Check critical files
print_status "Step 5: Checking critical files..."

# Check TimeBar files
if [ -f "packages/web-app/src/components/polls/TimeBar.tsx" ]; then
    if grep -q "todayDataFromDB" packages/web-app/src/components/polls/TimeBar.tsx; then
        print_success "Web TimeBar optimized"
    else
        print_warning "Web TimeBar may not be optimized"
    fi
else
    print_error "Web TimeBar file not found!"
fi

if [ -f "packages/web-app/src/components/polls/TimeBar-TB1.tsx" ]; then
    if grep -q "todayDataFromDB" packages/web-app/src/components/polls/TimeBar-TB1.tsx; then
        print_success "Web TimeBar-TB1 optimized"
    else
        print_warning "Web TimeBar-TB1 may not be optimized"
    fi
else
    print_error "Web TimeBar-TB1 file not found!"
fi

if [ -f "packages/mobile-app/src/components/polls/TimeBar.tsx" ]; then
    if grep -q "todayDataFromDB" packages/mobile-app/src/components/polls/TimeBar.tsx; then
        print_success "Mobile TimeBar optimized"
    else
        print_warning "Mobile TimeBar may not be optimized"
    fi
else
    print_error "Mobile TimeBar file not found!"
fi

# Step 6: Check vote endpoints
print_status "Step 6: Checking vote endpoints..."
if [ -f "packages/web-app/src/app/api/public/polls/[pollNumber]/vote/route.ts" ]; then
    if grep -q "checkVotePassesFilter" packages/web-app/src/app/api/public/polls/[pollNumber]/vote/route.ts; then
        print_success "Public vote endpoint updated"
    else
        print_warning "Public vote endpoint may not be updated"
    fi
else
    print_error "Public vote endpoint not found!"
fi

# Step 7: Test API endpoints
print_status "Step 7: Testing API endpoints..."
if command -v curl &> /dev/null; then
    # Test if web app is running
    if curl -s http://localhost:3002/api/health > /dev/null 2>&1; then
        print_success "Web app API is accessible"
    else
        print_warning "Web app API is not accessible (may not be running)"
    fi
else
    print_warning "curl not available, skipping API tests"
fi

# Step 8: Check documentation
print_status "Step 8: Checking documentation..."
if [ -f "CRITICAL_FIXES_DOCUMENTATION.md" ]; then
    print_success "Documentation file exists"
else
    print_warning "Documentation file not found"
fi

# Final status
echo ""
print_status "Recovery process completed!"
echo ""
print_success "✅ Critical fixes should now be working properly"
print_status "📋 Next steps:"
echo "  1. Test filtered polls to ensure correct vote counts"
echo "  2. Verify TimeBar TODAY markers use database values"
echo "  3. Check that no unnecessary API calls are made"
echo "  4. Review CRITICAL_FIXES_DOCUMENTATION.md for detailed information"
echo ""
print_status "🔍 If issues persist, check the documentation for detailed recovery procedures"
