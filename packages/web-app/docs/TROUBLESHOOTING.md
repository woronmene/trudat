# 🚨 TruDat Platform Troubleshooting Guide

## **CRITICAL ISSUES**

### **🚨 DATABASE UPDATEDAT CONVERSION ERROR**
**Status:** ✅ **RESOLVED**  
**Impact:** HIGH - Affects all marker generation and database update scripts  
**Documentation:** [TROUBLESHOOTING-DATABASE-UPDATEDAT-ISSUE.md](./TROUBLESHOOTING-DATABASE-UPDATEDAT-ISSUE.md)

**Quick Fix (MongoDB Development):**
```javascript
// ❌ BROKEN - Causes DateTime conversion error
await prisma.poll.update({
  where: { secureHash: pollSecureHash },
  data: { updatedAt: new Date() }
});

// ✅ WORKING - Use raw MongoDB commands
const updateResult = await prisma.$runCommandRaw({
  update: 'Poll',
  updates: [{
    q: { secureHash: pollSecureHash },
    u: { $set: { updatedAt: { $date: new Date().toISOString() } } }
  }]
});
```

**Production Fix (DynamoDB):**
```javascript
// ✅ WORKING - Use AWS DynamoDB DocumentClient
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

// Update with proper timestamp handling
await dynamodb.update({
  TableName: 'Polls',
  Key: { secureHash: pollSecureHash },
  UpdateExpression: 'SET markers = :markers, updatedAt = :updatedAt',
  ExpressionAttributeValues: {
    ':markers': markersObject,
    ':updatedAt': new Date().toISOString()
  }
}).promise();
```

## **COMMON ISSUES**

### **Maintenance Mode**
- **Issue:** Maintenance page accessible during normal operations
- **Solution:** Middleware blocks access to maintenance page when maintenance mode is off
- **Reference:** See [MAINTENANCE-MODE.md](./MAINTENANCE-MODE.md)
- **Status:** ✅ **RESOLVED**

### **Marker Generation Scripts**
- **Issue:** Scripts failing with DateTime conversion errors
- **Solution:** Use raw MongoDB commands for all `updatedAt` field updates
- **Reference:** See [DATABASE-UPDATEDAT-ISSUE.md](./TROUBLESHOOTING-DATABASE-UPDATEDAT-ISSUE.md)

### **Country Code Mapping**
- **Issue:** Inconsistent country codes (e.g., "JAP" instead of "Japan")
- **Solution:** Use `@trudat/shared` package for consistent mapping
- **Status:** ✅ **RESOLVED**

### **TODAY Marker Data**
- **Issue:** TODAY marker showing unfiltered data on filtered polls
- **Solution:** Pass correct filter parameters to API endpoints
- **Status:** ✅ **RESOLVED**

## **SCRIPT EXECUTION**

### **Running Marker Scripts**
```bash
# Full regeneration (all polls)
node scripts/regenerate-all-markers-comprehensive.js

# Specific poll
node scripts/regenerate-all-markers-comprehensive.js --poll=PollNumber

# Primary markers only
node scripts/pry-markers.js --all

# Backfill markers
node scripts/backfill-markers.js --all
```

### **Database Connection Issues**

**Development (MongoDB):**
- Ensure MongoDB is running
- Check connection string in `.env.local`
- Verify Prisma client is properly initialized

**Production (DynamoDB):**
- Ensure AWS credentials are configured
- Check DynamoDB table permissions
- Verify table names match production schema
- Monitor DynamoDB throttling and capacity

## **PRODUCTION DEPLOYMENT (DynamoDB)**

### **Cronjob Scripts for DynamoDB**

**Key Considerations:**
- **No Prisma ORM** - Use AWS DynamoDB DocumentClient directly
- **No raw MongoDB commands** - Use DynamoDB UpdateExpression
- **Proper timestamp handling** - Use ISO strings for consistency
- **Batch operations** - Use DynamoDB batch operations for efficiency

**Updated Script Pattern:**
```javascript
// ✅ PRODUCTION - DynamoDB approach
const AWS = require('aws-sdk');
const dynamodb = new AWS.DynamoDB.DocumentClient();

async function updatePollMarkers(pollSecureHash, markersObject) {
  try {
    const result = await dynamodb.update({
      TableName: process.env.DYNAMODB_POLLS_TABLE || 'Polls',
      Key: { secureHash: pollSecureHash },
      UpdateExpression: 'SET markers = :markers, updatedAt = :updatedAt',
      ExpressionAttributeValues: {
        ':markers': markersObject,
        ':updatedAt': new Date().toISOString()
      },
      ReturnValues: 'UPDATED_NEW'
    }).promise();
    
    console.log('✅ DynamoDB update completed:', result);
    return result;
  } catch (error) {
    console.error('❌ DynamoDB update failed:', error);
    throw error;
  }
}
```

**Batch Operations for Multiple Polls:**
```javascript
// ✅ PRODUCTION - Batch update approach
async function batchUpdatePolls(updates) {
  const batchRequests = updates.map(update => ({
    PutRequest: {
      Item: {
        secureHash: update.secureHash,
        markers: update.markers,
        updatedAt: new Date().toISOString(),
        // ... other fields
      }
    }
  }));

  // DynamoDB batch write (max 25 items per batch)
  const chunks = [];
  for (let i = 0; i < batchRequests.length; i += 25) {
    chunks.push(batchRequests.slice(i, i + 25));
  }

  for (const chunk of chunks) {
    await dynamodb.batchWrite({
      RequestItems: {
        [process.env.DYNAMODB_POLLS_TABLE || 'Polls']: chunk
      }
    }).promise();
  }
}
```

### **Environment Configuration**

**Required Environment Variables:**
```bash
# Production DynamoDB
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
DYNAMODB_POLLS_TABLE=Polls
DYNAMODB_VOTES_TABLE=Votes
DYNAMODB_USERS_TABLE=Users
```

**AWS IAM Permissions Required:**
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Query",
        "dynamodb:Scan",
        "dynamodb:BatchGetItem",
        "dynamodb:BatchWriteItem"
      ],
      "Resource": [
        "arn:aws:dynamodb:*:*:table/Polls",
        "arn:aws:dynamodb:*:*:table/Votes",
        "arn:aws:dynamodb:*:*:table/Users"
      ]
    }
  ]
}
```

### **Script Migration Checklist**

Before deploying cronjobs to production:

- [ ] **Replace Prisma calls** with DynamoDB DocumentClient
- [ ] **Remove MongoDB-specific code** (raw commands, etc.)
- [ ] **Update environment variables** for DynamoDB tables
- [ ] **Test AWS credentials** and permissions
- [ ] **Verify table schemas** match expected structure
- [ ] **Implement proper error handling** for DynamoDB
- [ ] **Add retry logic** for throttling scenarios
- [ ] **Monitor CloudWatch logs** for errors

## **EMERGENCY PROCEDURES**

### **If Scripts Fail with DateTime Errors:**

**Development (MongoDB):**
1. **STOP** the failing script immediately
2. **Check** [DATABASE-UPDATEDAT-ISSUE.md](./TROUBLESHOOTING-DATABASE-UPDATEDAT-ISSUE.md)
3. **Apply** the raw MongoDB fix
4. **Re-run** the script

**Production (DynamoDB):**
1. **STOP** the failing script immediately
2. **Check** AWS CloudWatch logs for detailed error messages
3. **Verify** DynamoDB table permissions and capacity
4. **Apply** the DynamoDB DocumentClient fix
5. **Re-run** the script with proper error handling

### **If Markers Are Missing:**
1. **Check** if markers exist in database
2. **Run** marker regeneration script
3. **Verify** script uses raw MongoDB approach
4. **Monitor** for DateTime conversion errors

## **MONITORING**

### **Key Log Messages to Watch:**
- `✅ Database update completed` - Success
- `❌ Error generating key dates` - Failure
- `PrismaClientKnownRequestError` - DateTime conversion error
- `Failed to convert` - DateTime conversion error

### **Success Indicators:**

**Development (MongoDB):**
- Script completes without errors
- Markers appear in TimeBar
- No DateTime conversion errors in logs
- Database updates show `{ n: 1, nModified: 1, ok: 1 }`

**Production (DynamoDB):**
- Script completes without errors
- Markers appear in TimeBar
- No AWS credential or permission errors
- DynamoDB updates show `{ Attributes: {...} }` in response
- CloudWatch logs show successful operations
- No throttling or capacity errors

## **CONTACT & SUPPORT**

For critical issues:
1. **Check** this troubleshooting guide first
2. **Review** the specific issue documentation
3. **Apply** the documented solutions
4. **Test** in development before production

---

**Last Updated:** January 2025  
**Version:** 1.0
