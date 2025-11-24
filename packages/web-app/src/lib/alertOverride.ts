// Global alert override utility
// This replaces the native browser alert with our custom TruDat alert

import { customAlert } from './customAlert';

// Store the original alert function
const originalAlert = typeof window !== 'undefined' ? window.alert : null;

// Override the global alert function
export function overrideGlobalAlert() {
  if (typeof window !== 'undefined' && originalAlert) {
    window.alert = (message: string) => {
      customAlert(message, 'info');
    };
  }
}

// Restore the original alert function
export function restoreGlobalAlert() {
  if (typeof window !== 'undefined' && originalAlert) {
    window.alert = originalAlert;
  }
}

// Auto-override on import (optional)
if (typeof window !== 'undefined') {
  // Only override in browser environment
  overrideGlobalAlert();
}
