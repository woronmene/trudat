export type AdminRole = 'OwnerAdmin' | 'SuperAdmin' | 'ContentAdmin' | 'LegalAdmin' | 'FinanceAdmin' | 'SystemAdmin' | 'AnalyticsAdmin' | 'SubscriptionAdmin';

export interface AdminMenuItem {
  title: string;
  href: string;
  icon?: string;
  allowedRoles: AdminRole[];
  group?: 'System' | 'Content' | 'Users' | 'Commerce' | 'Reports' | 'General';
  subItems?: AdminMenuItem[];
}

export const ADMIN_MENU: AdminMenuItem[] = [
  { title: 'Dashboard', href: '/admin', icon: '📊', allowedRoles: ['OwnerAdmin','SuperAdmin','ContentAdmin','LegalAdmin','FinanceAdmin','SystemAdmin','AnalyticsAdmin','SubscriptionAdmin'], group: 'General' },
  { title: 'Users', href: '/admin/users', icon: '👥', allowedRoles: ['OwnerAdmin','SuperAdmin'], group: 'Users' },
  { title: 'User Tracking', href: '/admin/user-tracking', icon: '📍', allowedRoles: ['OwnerAdmin','SuperAdmin','SystemAdmin','AnalyticsAdmin'], group: 'Users' },

  // Content
  { title: 'Legal', href: '/admin/legal', icon: '⚖️', allowedRoles: ['OwnerAdmin','SuperAdmin','LegalAdmin'], group: 'Content' },
  { title: 'Subscription Benefits', href: '/admin/subscription-benefits', icon: '🎁', allowedRoles: ['OwnerAdmin','SuperAdmin','ContentAdmin'], group: 'Content' },
  { title: 'Testimonials', href: '/admin/testimonials', icon: '💬', allowedRoles: ['OwnerAdmin','SuperAdmin','ContentAdmin'], group: 'Content' },
  { title: 'Banner Ads', href: '/admin/ads', icon: '🖼️', allowedRoles: ['OwnerAdmin','SuperAdmin','ContentAdmin'], group: 'Content' },
  { title: 'App Settings', href: '/admin/app-settings', icon: '⚙️', allowedRoles: ['OwnerAdmin','SuperAdmin','ContentAdmin'], group: 'Content' },

  // System
  { title: 'Feature Flags', href: '/admin/settings/feature-flags', icon: '🚩', allowedRoles: ['OwnerAdmin','SuperAdmin','SystemAdmin'], group: 'System' },
  { title: 'Cron Settings', href: '/admin/cron-settings', icon: '⏱️', allowedRoles: ['OwnerAdmin','SuperAdmin','SystemAdmin'], group: 'System' },
  { title: 'Maintenance Mode', href: '/admin/maintenance', icon: '🔧', allowedRoles: ['OwnerAdmin','SuperAdmin','SystemAdmin'], group: 'System' },
  { title: 'Settings', href: '/admin/settings', icon: '⚙️', allowedRoles: ['OwnerAdmin','SuperAdmin'], group: 'System' },

  // Commerce
  { title: 'Marketplace Settings', href: '/admin/marketplace-settings', icon: '🛍️', allowedRoles: ['OwnerAdmin','SuperAdmin','ContentAdmin'], group: 'Commerce' },
  { title: 'Ad Pricing', href: '/admin/settings/ad-pricing', icon: '💵', allowedRoles: ['OwnerAdmin','SuperAdmin','ContentAdmin'], group: 'Commerce' },
  { title: 'Subscription Management', href: '/admin/subscription-management', icon: '👑', allowedRoles: ['OwnerAdmin','SuperAdmin','SubscriptionAdmin'], group: 'Commerce' },
  { title: 'Poll Reactivation', href: '/admin/poll-reactivation', icon: '📦', allowedRoles: ['OwnerAdmin','SuperAdmin','SubscriptionAdmin'], group: 'Commerce' },

  // Reports
  { title: 'Audit Logs', href: '/admin/reports/audit-logs', icon: '📜', allowedRoles: ['OwnerAdmin','SuperAdmin','SystemAdmin','FinanceAdmin','LegalAdmin','AnalyticsAdmin','ContentAdmin','SubscriptionAdmin'], group: 'Reports' },

  // Notifications
  { title: 'Notifications', href: '/admin/notifications', icon: '🔔', allowedRoles: ['OwnerAdmin','SuperAdmin','SystemAdmin','ContentAdmin','LegalAdmin'], group: 'System' },
];


