/**
 * Clean Admin Menu Configuration
 * 
 * This file defines the admin menu structure with proper role assignments
 * based on the new role system. No orphaned functions.
 */

import { AdminRole } from '@/lib/admin-roles';

export interface AdminMenuItem {
  title: string;
  href: string;
  icon?: string;
  allowedRoles: AdminRole[];
  group: 'System' | 'Content' | 'Users' | 'Commerce' | 'Reports' | 'General';
  subItems?: AdminMenuItem[];
  requiredPermission?: string;
}

export const ADMIN_MENU: AdminMenuItem[] = [
  // General - All admins can access dashboard
  { 
    title: 'Dashboard', 
    href: '/admin', 
    icon: '📊', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SystemAdmin', 'ContentAdmin', 'FinanceAdmin', 'AnalyticsAdmin', 'SubscriptionAdmin', 'LegalAdmin'], 
    group: 'General' 
  },

  // Users - ContentAdmin and above
  { 
    title: 'Users', 
    href: '/admin/users', 
    icon: '👥', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'ContentAdmin'], 
    group: 'Users',
    requiredPermission: 'users.manage'
  },
  { 
    title: 'Manage Admins', 
    href: '/admin/manage-admins', 
    icon: '👑', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin'], 
    group: 'Users',
    requiredPermission: 'users.manage'
  },
  { 
    title: 'User Tracking', 
    href: '/admin/user-tracking', 
    icon: '📍', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SystemAdmin', 'AnalyticsAdmin'], 
    group: 'Users',
    requiredPermission: 'user-tracking.view'
  },

  // Content - ContentAdmin and LegalAdmin
  { 
    title: 'Legal Content', 
    href: '/admin/legal', 
    icon: '⚖️', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'LegalAdmin'], 
    group: 'Content',
    requiredPermission: 'legal.manage'
  },
  { 
    title: 'Subscription Benefits', 
    href: '/admin/subscription-benefits', 
    icon: '🎁', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'ContentAdmin'], 
    group: 'Content',
    requiredPermission: 'content.manage'
  },
  { 
    title: 'Testimonials', 
    href: '/admin/testimonials', 
    icon: '💬', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'ContentAdmin'], 
    group: 'Content',
    requiredPermission: 'testimonials.manage'
  },
  { 
    title: 'Banner Ads', 
    href: '/admin/ads', 
    icon: '🖼️', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'ContentAdmin'], 
    group: 'Content',
    requiredPermission: 'ads.manage'
  },
  { 
    title: 'App Settings', 
    href: '/admin/app-settings', 
    icon: '⚙️', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'ContentAdmin'], 
    group: 'Content',
    requiredPermission: 'content.manage'
  },

  // System - SystemAdmin and above
  { 
    title: 'Feature Flags', 
    href: '/admin/settings/feature-flags', 
    icon: '🚩', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SystemAdmin'], 
    group: 'System',
    requiredPermission: 'feature-flags.manage'
  },
  { 
    title: 'Cron Settings', 
    href: '/admin/cron-settings', 
    icon: '⏱️', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SystemAdmin'], 
    group: 'System',
    requiredPermission: 'cron.manage'
  },
  { 
    title: 'Maintenance Mode', 
    href: '/admin/maintenance', 
    icon: '🔧', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SystemAdmin'], 
    group: 'System',
    requiredPermission: 'system.maintenance'
  },
  { 
    title: 'System Settings', 
    href: '/admin/settings', 
    icon: '⚙️', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin'], 
    group: 'System',
    requiredPermission: 'settings.manage'
  },

  // Commerce - Mixed roles based on function
  { 
    title: 'Marketplace Settings', 
    href: '/admin/marketplace-settings', 
    icon: '🛍️', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'ContentAdmin'], 
    group: 'Commerce',
    requiredPermission: 'marketplace.manage'
  },
  { 
    title: 'Ad Pricing', 
    href: '/admin/settings/ad-pricing', 
    icon: '💵', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'ContentAdmin'], 
    group: 'Commerce',
    requiredPermission: 'ads.manage'
  },
  
  // Subscription Management - SubscriptionAdmin specific
  { 
    title: 'Subscription Management', 
    href: '/admin/subscription-management', 
    icon: '👑', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SubscriptionAdmin'], 
    group: 'Commerce',
    requiredPermission: 'subscriptions.manage'
  },
  { 
    title: 'Poll Reactivation', 
    href: '/admin/poll-reactivation', 
    icon: '📦', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SubscriptionAdmin'], 
    group: 'Commerce',
    requiredPermission: 'polls.reactivate'
  },
  { 
    title: 'User Subscriptions', 
    href: '/admin/user-subscriptions', 
    icon: '💳', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SubscriptionAdmin'], 
    group: 'Commerce',
    requiredPermission: 'user-subscriptions.view'
  },

  // Finance - FinanceAdmin specific
  { 
    title: 'Payments', 
    href: '/admin/payments', 
    icon: '💰', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'FinanceAdmin'], 
    group: 'Commerce',
    requiredPermission: 'payments.view'
  },
  { 
    title: 'Billing', 
    href: '/admin/billing', 
    icon: '🧾', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'FinanceAdmin'], 
    group: 'Commerce',
    requiredPermission: 'billing.manage'
  },

  // Reports - Multiple roles based on data type
  { 
    title: 'Audit Logs', 
    href: '/admin/reports/audit-logs', 
    icon: '📜', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SystemAdmin', 'FinanceAdmin', 'LegalAdmin', 'AnalyticsAdmin', 'ContentAdmin', 'SubscriptionAdmin'], 
    group: 'Reports',
    requiredPermission: 'audit-logs.view'
  },
  { 
    title: 'Analytics Dashboard', 
    href: '/admin/analytics', 
    icon: '📈', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'AnalyticsAdmin'], 
    group: 'Reports',
    requiredPermission: 'analytics.view'
  },
  { 
    title: 'Financial Reports', 
    href: '/admin/reports/financial', 
    icon: '💹', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'FinanceAdmin'], 
    group: 'Reports',
    requiredPermission: 'reports.financial'
  },
  { 
    title: 'Subscription Reports', 
    href: '/admin/reports/subscriptions', 
    icon: '📊', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SubscriptionAdmin'], 
    group: 'Reports',
    requiredPermission: 'reports.subscription'
  },

  // Notifications - SystemAdmin and ContentAdmin
  { 
    title: 'Notifications', 
    href: '/admin/notifications', 
    icon: '🔔', 
    allowedRoles: ['OwnerAdmin', 'SuperAdmin', 'SystemAdmin', 'ContentAdmin', 'LegalAdmin'], 
    group: 'System',
    requiredPermission: 'notifications.manage'
  }
];

/**
 * Get menu items for a specific admin role
 */
export function getMenuForRole(role: AdminRole): AdminMenuItem[] {
  return ADMIN_MENU.filter(item => item.allowedRoles.includes(role));
}

/**
 * Get menu items grouped by category for a specific role
 */
export function getGroupedMenuForRole(role: AdminRole): Record<string, AdminMenuItem[]> {
  const menuItems = getMenuForRole(role);
  const grouped: Record<string, AdminMenuItem[]> = {};
  
  menuItems.forEach(item => {
    if (!grouped[item.group]) {
      grouped[item.group] = [];
    }
    grouped[item.group].push(item);
  });
  
  return grouped;
}
