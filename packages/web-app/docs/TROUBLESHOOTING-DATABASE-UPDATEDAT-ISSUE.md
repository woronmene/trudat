# 🚨 CRITICAL DATABASE ISSUE: updatedAt DateTime Conversion Error

## **PROBLEM DESCRIPTION**

### **Error Message:**
```
PrismaClientKnownRequestError: Invalid `prisma.poll.findUnique()` invocation
Inconsistent column data: Failed to convert '"2025-09-21T14:01:09.821Z"' to 'DateTime' for the field 'updatedAt'.
```

### **Root Cause:**
- **Prisma ORM** expects `DateTime` objects for date fields
- **MongoDB** stores dates as BSON Date types  
- **String dates** (like `"2025-09-21T14:01:09.821Z"`) cause conversion failures
- This happens when `updatedAt` field contains string values instead of proper Date objects

## **AFFECTED SCRIPTS**

### **✅ FIXED SCRIPTS:**
1. `regenerate-all-markers-comprehensive.js` - ✅ **FIXED** (uses raw MongoDB)
2. `backfill-markers.js` - ✅ **FIXED** (uses raw MongoDB)  
3. `pry-markers.js` - ✅ **FIXED** (uses raw MongoDB)

### **⚠️ SCRIPTS AT RISK (Need Review):**
The following scripts use `prisma.update()` and may have similar issues:

**High Risk (Direct poll updates):**
- `regenerate-all-markers.js`
- `fix-single-poll.js` 
- `backfill-secondary-markers.js`
- `sec-markers.js`
- `backfill-global-markers.js`
- `simple-update.js`
- `generate-analytics.js`

**Medium Risk (Other entity updates):**
- `update-all-votes.js`
- `update-poll-votes.js`
- `reindex-all-votes.js`
- `simple-reindex.js`
- `backfill-vote-locations.js`
- `update-user-ages.js`

## **SOLUTION: Raw MongoDB Commands**

### **❌ BROKEN APPROACH:**
```javascript
// This will cause DateTime conversion error
await prisma.poll.update({
  where: { secureHash: pollSecureHash },
  data: {
    markers: markersObject,
    updatedAt: new Date() // ❌ FAILS!
  }
});
```

### **✅ WORKING APPROACH:**
```javascript
// Use raw MongoDB commands to avoid DateTime conversion issues
const updateResult = await prisma.$runCommandRaw({
  update: 'Poll',
  updates: [{
    q: { secureHash: pollSecureHash },
    u: {
      $set: {
        markers: markersObject,
        updatedAt: { $date: new Date().toISOString() } // ✅ WORKS!
      }
    }
  }]
});
```

## **WHY THIS WORKS:**

1. **`{ $date: new Date().toISOString() }`** creates proper BSON Date type
2. **MongoDB** stores it correctly as a Date object
3. **Prisma** can read it back without conversion issues
4. **No string-to-Date conversion** problems

## **IMPLEMENTATION PATTERN:**

### **For Poll Updates:**
```javascript
// Replace this pattern:
await prisma.poll.update({
  where: { secureHash: pollSecureHash },
  data: { 
    // ... other fields
    updatedAt: new Date() 
  }
});

// With this pattern:
const updateResult = await prisma.$runCommandRaw({
  update: 'Poll',
  updates: [{
    q: { secureHash: pollSecureHash },
    u: {
      $set: {
        // ... other fields
        updatedAt: { $date: new Date().toISOString() }
      }
    }
  }]
});
```

### **For Other Entity Updates:**
```javascript
// Replace this pattern:
await prisma.vote.update({
  where: { id: voteId },
  data: { 
    // ... other fields
    updatedAt: new Date() 
  }
});

// With this pattern:
const updateResult = await prisma.$runCommandRaw({
  update: 'Vote',
  updates: [{
    q: { id: voteId },
    u: {
      $set: {
        // ... other fields
        updatedAt: { $date: new Date().toISOString() }
      }
    }
  }]
});
```

## **CRONJOB IMPACT:**

### **Affected Cronjobs:**
- **Primary Marker Generation** - ✅ **FIXED**
- **Secondary Marker Generation** - ⚠️ **NEEDS REVIEW**
- **Analytics Indexing** - ⚠️ **NEEDS REVIEW**
- **Vote Processing** - ⚠️ **NEEDS REVIEW**

### **Prevention Strategy:**
1. **Always use raw MongoDB** for any script that updates `updatedAt` fields
2. **Test scripts** in development before production deployment
3. **Monitor logs** for DateTime conversion errors
4. **Use this document** as reference for all future database update operations

## **TESTING THE FIX:**

### **Before Fix:**
```bash
# This would fail with DateTime conversion error
node scripts/backfill-markers.js --all
```

### **After Fix:**
```bash
# This should work without errors
node scripts/backfill-markers.js --all
node scripts/pry-markers.js --all
node scripts/regenerate-all-markers-comprehensive.js
```

## **EMERGENCY RECOVERY:**

If you encounter this error in production:

1. **Stop the failing script**
2. **Check this document** for the correct pattern
3. **Apply the raw MongoDB fix** to the affected script
4. **Re-run the script** with the fix
5. **Monitor for success**

## **PREVENTION CHECKLIST:**

Before deploying any script that updates database records:

- [ ] Does the script update `updatedAt` fields?
- [ ] Is it using `prisma.update()` with `updatedAt: new Date()`?
- [ ] Has it been converted to use `prisma.$runCommandRaw()`?
- [ ] Has the fix been tested in development?
- [ ] Is this document referenced for the correct pattern?

## **RELATED FILES:**

- `packages/web-app/scripts/regenerate-all-markers-comprehensive.js` - ✅ **FIXED**
- `packages/web-app/scripts/backfill-markers.js` - ✅ **FIXED**
- `packages/web-app/scripts/pry-markers.js` - ✅ **FIXED**
- `packages/web-app/docs/TROUBLESHOOTING.md` - Main troubleshooting guide

## **LAST UPDATED:**
January 2025 - Critical database issue identified and resolved

---

**⚠️ IMPORTANT:** This issue affects ALL scripts that update `updatedAt` fields. Always use the raw MongoDB approach documented above to prevent DateTime conversion errors.
