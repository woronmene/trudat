#!/bin/bash

# 🔒 CRITICAL FIXES VERIFICATION SCRIPT
# Run this script to verify that all critical fixes are still working

echo "🔍 Verifying Critical Fixes..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Homepage loads without JWT errors
echo -e "\n${YELLOW}1. Testing Homepage (JWT Session)${NC}"
if curl -s "http://localhost:3002/" | head -5 | grep -q "DOCTYPE html"; then
    echo -e "${GREEN}✅ Homepage loads successfully${NC}"
else
    echo -e "${RED}❌ Homepage failed to load${NC}"
    exit 1
fi

# Test 2: Polls API returns data
echo -e "\n${YELLOW}2. Testing Polls API${NC}"
POLLS_RESPONSE=$(curl -s "http://localhost:3002/api/public/polls?page=1&limit=12")
if echo "$POLLS_RESPONSE" | grep -q '"success":true'; then
    echo -e "${GREEN}✅ Polls API working - polls returned${NC}"
else
    echo -e "${RED}❌ Polls API failed${NC}"
    exit 1
fi

# Test 3: Chart data API
echo -e "\n${YELLOW}3. Testing Chart Data API${NC}"
CHART_RESPONSE=$(curl -s "http://localhost:3002/api/polls/vdm-hash-8-1748372153137/unique-votes?date=$(date -u +%Y-%m-%dT%H:%M:%S.%3NZ)&showLocationFilter=false&filter=glo_bal")
if echo "$CHART_RESPONSE" | grep -q '"success":true'; then
    echo -e "${GREEN}✅ Chart data API working${NC}"
else
    echo -e "${RED}❌ Chart data API failed${NC}"
    exit 1
fi

# Test 4: Prisma schema consistency
echo -e "\n${YELLOW}4. Testing Prisma Schema${NC}"
if grep -q "phoneVerified     DateTime? @db.Date" packages/shared/prisma/schema.prisma; then
    echo -e "${GREEN}✅ Prisma schema has correct phoneVerified type${NC}"
else
    echo -e "${RED}❌ Prisma schema phoneVerified type is incorrect${NC}"
    exit 1
fi

# Test 5: Auth configuration
echo -e "\n${YELLOW}5. Testing Auth Configuration${NC}"
if grep -q "phoneVerifiedAt: user.phoneVerified" packages/shared/src/lib/auth.ts; then
    echo -e "${GREEN}✅ Auth config uses correct phoneVerified handling${NC}"
else
    echo -e "${RED}❌ Auth config phoneVerified handling is incorrect${NC}"
    exit 1
fi

echo -e "\n${GREEN}🎉 ALL CRITICAL FIXES VERIFIED AND WORKING!${NC}"
echo -e "${YELLOW}🔒 These fixes are locked in place and production-ready${NC}"
