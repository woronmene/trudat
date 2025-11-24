import { getAdminSession } from '@/lib/admin-auth';
import prisma from '@/lib/prisma';

export type AdminRole = 'OwnerAdmin' | 'SuperAdmin' | 'ContentAdmin' | 'LegalAdmin' | 'FinanceAdmin' | 'SystemAdmin' | 'AnalyticsAdmin' | 'SubscriptionAdmin';

export interface SessionAdmin {
  id: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
}

export async function getSessionAdmin(): Promise<SessionAdmin | null> {
  const admin = await getAdminSession();
  if (!admin) return null;
  
  return { id: admin.id, email: admin.email, role: admin.role as AdminRole, isActive: admin.isActive };
}

export function hasAnyRole(admin: SessionAdmin | null, roles: AdminRole[]): boolean {
  if (!admin) return false;
  return roles.includes(admin.role);
}

export async function requireAnyRole(roles: AdminRole[]) {
  const admin = await getSessionAdmin();
  if (!admin) return { allowed: false as const, admin: null };
  if (!hasAnyRole(admin, roles)) return { allowed: false as const, admin };
  return { allowed: true as const, admin };
}

export async function requireAdmin() {
  // Any active admin
  const admin = await getSessionAdmin();
  if (!admin) return { allowed: false as const, admin: null };
  if (!admin.isActive) return { allowed: false as const, admin };
  return { allowed: true as const, admin };
}


