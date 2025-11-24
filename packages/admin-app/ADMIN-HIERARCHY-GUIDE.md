# Admin Hierarchy Guide

## 🔐 **Admin Hierarchy Rules**

### **1. OwnerAdmin (System Owner)**
- **Only 1 OwnerAdmin** can exist in the system
- **Cannot be created** through the admin interface
- **Cannot be deleted** by anyone
- **Can create and manage** all other admin roles including SuperAdmins
- **Full system access**

### **2. SuperAdmin**
- **Can be created** only by OwnerAdmin
- **Cannot create other SuperAdmins** (only OwnerAdmin can)
- **Cannot delete other SuperAdmins** (only OwnerAdmin can)
- **Can create and manage** all other admin roles (SystemAdmin, ContentAdmin, etc.)
- **Almost full system access**

### **3. Other Admin Roles**
- **Can be created** by OwnerAdmin and SuperAdmin
- **Cannot create, manage, or delete** other admins
- **Limited to their specific permissions**

## 📋 **Role Creation Matrix**

| Creator Role | Can Create |
|-------------|------------|
| **OwnerAdmin** | SuperAdmin, SystemAdmin, ContentAdmin, LegalAdmin, FinanceAdmin, SubscriptionAdmin, AnalyticsAdmin |
| **SuperAdmin** | SystemAdmin, ContentAdmin, LegalAdmin, FinanceAdmin, SubscriptionAdmin, AnalyticsAdmin |
| **Other Roles** | None |

## 🛡️ **Security Rules**

### **Creation Rules:**
- ✅ OwnerAdmin can create SuperAdmins
- ✅ OwnerAdmin and SuperAdmin can create other admin roles
- ❌ SuperAdmin cannot create other SuperAdmins
- ❌ No one can create OwnerAdmin through the interface
- ❌ Other roles cannot create any admins

### **Management Rules:**
- ✅ OwnerAdmin can manage all roles
- ✅ SuperAdmin can manage all roles except SuperAdmin and OwnerAdmin
- ❌ Other roles cannot manage any admins

### **Deletion Rules:**
- ✅ OwnerAdmin can delete all roles except OwnerAdmin
- ✅ SuperAdmin can delete all roles except SuperAdmin and OwnerAdmin
- ❌ No one can delete OwnerAdmin
- ❌ SuperAdmin cannot delete other SuperAdmins
- ❌ Other roles cannot delete any admins

## 🎯 **Usage Examples**

### **Scenario 1: OwnerAdmin Setup**
1. OwnerAdmin logs in (seeded during setup)
2. OwnerAdmin creates SuperAdmins for trusted team members
3. SuperAdmins can then create other admin roles as needed

### **Scenario 2: SuperAdmin Operations**
1. SuperAdmin logs in
2. SuperAdmin can create ContentAdmin, SystemAdmin, etc.
3. SuperAdmin cannot create other SuperAdmins
4. SuperAdmin cannot delete other SuperAdmins

### **Scenario 3: Role Management**
1. Only OwnerAdmin and SuperAdmin can access "Manage Admins"
2. Role selection dropdown shows only roles they can create
3. All actions are validated against hierarchy rules

## 🔧 **Implementation Details**

### **Files Modified:**
- `admin-hierarchy.ts` - Hierarchy rules and validation functions
- `admin-users/route.ts` - API endpoint with hierarchy validation
- `admin-users/[id]/route.ts` - Individual admin management with hierarchy checks
- `manage-admins/page.tsx` - UI with dynamic role selection

### **Key Functions:**
- `canCreateRole()` - Check if admin can create specific role
- `canManageRole()` - Check if admin can manage specific role
- `canDeleteRole()` - Check if admin can delete specific role
- `getCreatableRoles()` - Get list of roles admin can create

## ⚠️ **Important Notes**

1. **OwnerAdmin is Immutable** - Cannot be created, modified, or deleted through the interface
2. **SuperAdmin Limitation** - Cannot create other SuperAdmins to prevent privilege escalation
3. **Hierarchy Enforcement** - All API endpoints validate hierarchy rules
4. **UI Consistency** - Role dropdowns only show available options
5. **Audit Logging** - All admin management actions are logged

## 🚀 **Getting Started**

1. **Seed OwnerAdmin** - Use the seed script to create the initial OwnerAdmin
2. **Create SuperAdmins** - OwnerAdmin creates trusted SuperAdmins
3. **Delegate Management** - SuperAdmins create other admin roles as needed
4. **Monitor Access** - Use audit logs to track admin management activities

---

**This hierarchy ensures proper security and prevents privilege escalation while allowing efficient admin management.**
