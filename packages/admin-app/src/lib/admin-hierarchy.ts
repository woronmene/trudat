/**
 * Admin Hierarchy Management
 * 
 * This file enforces the proper admin hierarchy:
 * - Only 1 OwnerAdmin (system owner)
 * - OwnerAdmin can create/manage SuperAdmins
 * - SuperAdmins and OwnerAdmin can create other admin roles
 */

import { AdminRole } from './admin-roles';

export interface HierarchyRules {
  canCreate: AdminRole[];
  canManage: AdminRole[];
  canDelete: AdminRole[];
}

export const ADMIN_HIERARCHY: Record<AdminRole, HierarchyRules> = {
  OwnerAdmin: {
    canCreate: ['SuperAdmin', 'SystemAdmin', 'ContentAdmin', 'LegalAdmin', 'FinanceAdmin', 'SubscriptionAdmin', 'AnalyticsAdmin'],
    canManage: ['SuperAdmin', 'SystemAdmin', 'ContentAdmin', 'LegalAdmin', 'FinanceAdmin', 'SubscriptionAdmin', 'AnalyticsAdmin'],
    canDelete: ['SuperAdmin', 'SystemAdmin', 'ContentAdmin', 'LegalAdmin', 'FinanceAdmin', 'SubscriptionAdmin', 'AnalyticsAdmin'],
  },
  
  SuperAdmin: {
    canCreate: ['SystemAdmin', 'ContentAdmin', 'LegalAdmin', 'FinanceAdmin', 'SubscriptionAdmin', 'AnalyticsAdmin'],
    canManage: ['SystemAdmin', 'ContentAdmin', 'LegalAdmin', 'FinanceAdmin', 'SubscriptionAdmin', 'AnalyticsAdmin'],
    canDelete: ['SystemAdmin', 'ContentAdmin', 'LegalAdmin', 'FinanceAdmin', 'SubscriptionAdmin', 'AnalyticsAdmin'],
  },
  
  // Other roles cannot create/manage admins
  SystemAdmin: {
    canCreate: [],
    canManage: [],
    canDelete: [],
  },
  
  ContentAdmin: {
    canCreate: [],
    canManage: [],
    canDelete: [],
  },
  
  LegalAdmin: {
    canCreate: [],
    canManage: [],
    canDelete: [],
  },
  
  FinanceAdmin: {
    canCreate: [],
    canManage: [],
    canDelete: [],
  },
  
  SubscriptionAdmin: {
    canCreate: [],
    canManage: [],
    canDelete: [],
  },
  
  AnalyticsAdmin: {
    canCreate: [],
    canManage: [],
    canDelete: [],
  },
};

/**
 * Check if an admin can create another admin with a specific role
 */
export function canCreateRole(adminRole: AdminRole, targetRole: AdminRole): boolean {
  const hierarchy = ADMIN_HIERARCHY[adminRole];
  return hierarchy.canCreate.includes(targetRole);
}

/**
 * Check if an admin can manage another admin with a specific role
 */
export function canManageRole(adminRole: AdminRole, targetRole: AdminRole): boolean {
  const hierarchy = ADMIN_HIERARCHY[adminRole];
  return hierarchy.canManage.includes(targetRole);
}

/**
 * Check if an admin can delete another admin with a specific role
 */
export function canDeleteRole(adminRole: AdminRole, targetRole: AdminRole): boolean {
  const hierarchy = ADMIN_HIERARCHY[adminRole];
  return hierarchy.canDelete.includes(targetRole);
}

/**
 * Get all roles that an admin can create
 */
export function getCreatableRoles(adminRole: AdminRole): AdminRole[] {
  return ADMIN_HIERARCHY[adminRole].canCreate;
}

/**
 * Get all roles that an admin can manage
 */
export function getManageableRoles(adminRole: AdminRole): AdminRole[] {
  return ADMIN_HIERARCHY[adminRole].canManage;
}

/**
 * Get all roles that an admin can delete
 */
export function getDeletableRoles(adminRole: AdminRole): AdminRole[] {
  return ADMIN_HIERARCHY[adminRole].canDelete;
}

/**
 * Validate admin hierarchy rules
 */
export function validateAdminHierarchy(adminRole: AdminRole, action: 'create' | 'manage' | 'delete', targetRole: AdminRole): boolean {
  switch (action) {
    case 'create':
      return canCreateRole(adminRole, targetRole);
    case 'manage':
      return canManageRole(adminRole, targetRole);
    case 'delete':
      return canDeleteRole(adminRole, targetRole);
    default:
      return false;
  }
}
