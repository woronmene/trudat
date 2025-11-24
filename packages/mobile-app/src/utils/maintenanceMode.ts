/**
 * Maintenance Mode Utility for Mobile App
 * Checks if the platform is in maintenance mode and handles user experience
 */

export interface MaintenanceModeStatus {
  isActive: boolean;
  message?: string;
}

/**
 * Check if the platform is in maintenance mode
 */
export async function checkMaintenanceMode(): Promise<MaintenanceModeStatus> {
  try {
    const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000'}/api/admin/maintenance-mode`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      return {
        isActive: data.isActive || false,
        message: data.message
      };
    }
  } catch (error) {
    console.error('Error checking maintenance mode:', error);
  }

  // Default to not in maintenance mode if check fails
  return { isActive: false };
}

/**
 * Check if current user can bypass maintenance mode
 */
export function canBypassMaintenanceMode(userRole?: string): boolean {
  return userRole ? ['system_admin', 'SUPER_ADMIN'].includes(userRole) : false;
}
