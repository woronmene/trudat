/**
 * Admin Role Management System
 * 
 * This file defines the complete admin role hierarchy and their specific permissions.
 * It ensures no orphaned functions and clear separation of responsibilities.
 */

export type AdminRole = 
  | 'OwnerAdmin'      // Full system access
  | 'SuperAdmin'      // Almost full access, can't modify OwnerAdmin
  | 'SystemAdmin'     // System configuration, security, maintenance
  | 'ContentAdmin'    // User management, content moderation, legal
  | 'FinanceAdmin'    // Payments, billing, financial data
  | 'AnalyticsAdmin'  // Reports, analytics, data insights
  | 'SubscriptionAdmin' // Subscription management, poll reactivation
  | 'LegalAdmin';     // Legal content, compliance

export interface RolePermissions {
  role: AdminRole;
  level: number;
  description: string;
  permissions: string[];
  canManageRoles: AdminRole[];
}

export const ADMIN_ROLES: Record<AdminRole, RolePermissions> = {
  OwnerAdmin: {
    role: 'OwnerAdmin',
    level: 100,
    description: 'Full system access and control',
    permissions: ['*'], // All permissions
    canManageRoles: ['SuperAdmin', 'SystemAdmin', 'ContentAdmin', 'FinanceAdmin', 'AnalyticsAdmin', 'SubscriptionAdmin', 'LegalAdmin']
  },
  
  SuperAdmin: {
    role: 'SuperAdmin',
    level: 90,
    description: 'Almost full access, cannot modify OwnerAdmin',
    permissions: [
      'users.manage',
      'content.moderate',
      'system.configure',
      'finance.manage',
      'analytics.view',
      'subscriptions.manage',
      'legal.manage',
      'reports.view',
      'settings.manage'
    ],
    canManageRoles: ['SystemAdmin', 'ContentAdmin', 'FinanceAdmin', 'AnalyticsAdmin', 'SubscriptionAdmin', 'LegalAdmin']
  },
  
  SystemAdmin: {
    role: 'SystemAdmin',
    level: 80,
    description: 'System configuration, security, and maintenance',
    permissions: [
      'system.configure',
      'system.maintenance',
      'security.manage',
      'feature-flags.manage',
      'cron.manage',
      'reports.view',
      'audit-logs.view'
    ],
    canManageRoles: []
  },
  
  ContentAdmin: {
    role: 'ContentAdmin',
    level: 70,
    description: 'User management, content moderation, and legal content',
    permissions: [
      'users.manage',
      'content.moderate',
      'legal.manage',
      'testimonials.manage',
      'ads.manage',
      'marketplace.manage',
      'reports.view'
    ],
    canManageRoles: []
  },
  
  FinanceAdmin: {
    role: 'FinanceAdmin',
    level: 50,
    description: 'Payments, billing, and financial data management',
    permissions: [
      'finance.manage',
      'payments.view',
      'billing.manage',
      'transactions.view',
      'reports.financial',
      'audit-logs.view'
    ],
    canManageRoles: []
  },
  
  AnalyticsAdmin: {
    role: 'AnalyticsAdmin',
    level: 40,
    description: 'Reports, analytics, and data insights',
    permissions: [
      'analytics.view',
      'reports.view',
      'user-tracking.view',
      'data.export'
    ],
    canManageRoles: []
  },
  
  SubscriptionAdmin: {
    role: 'SubscriptionAdmin',
    level: 30,
    description: 'Subscription management and poll reactivation',
    permissions: [
      'subscriptions.manage',
      'subscriptions.assign',
      'polls.reactivate',
      'polls.archive',
      'user-subscriptions.view',
      'reports.subscription'
    ],
    canManageRoles: []
  },
  
  LegalAdmin: {
    role: 'LegalAdmin',
    level: 60,
    description: 'Legal content and compliance management',
    permissions: [
      'legal.manage',
      'legal.content',
      'compliance.manage',
      'reports.legal'
    ],
    canManageRoles: []
  }
};

/**
 * Check if an admin role has a specific permission
 */
export function hasPermission(role: AdminRole, permission: string): boolean {
  const roleConfig = ADMIN_ROLES[role];
  
  // OwnerAdmin has all permissions
  if (roleConfig.permissions.includes('*')) {
    return true;
  }
  
  return roleConfig.permissions.includes(permission);
}

/**
 * Check if an admin can manage another role
 */
export function canManageRole(managerRole: AdminRole, targetRole: AdminRole): boolean {
  const managerConfig = ADMIN_ROLES[managerRole];
  return managerConfig.canManageRoles.includes(targetRole);
}

/**
 * Get all roles that can perform a specific function
 */
export function getRolesForFunction(functionName: string): AdminRole[] {
  const roles: AdminRole[] = [];
  
  for (const [role, config] of Object.entries(ADMIN_ROLES)) {
    if (config.permissions.includes('*') || config.permissions.includes(functionName)) {
      roles.push(role as AdminRole);
    }
  }
  
  return roles;
}

/**
 * Get role hierarchy for UI display
 */
export function getRoleHierarchy(): Array<{ role: AdminRole; level: number; description: string }> {
  return Object.values(ADMIN_ROLES)
    .sort((a, b) => b.level - a.level)
    .map(({ role, level, description }) => ({ role, level, description }));
}
