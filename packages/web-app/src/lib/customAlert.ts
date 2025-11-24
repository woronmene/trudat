// Custom alert utility to replace native browser alerts
// This shows "TruDat Response:" instead of "localhost:3000 says"

export function customAlert(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info'): Promise<void> {
  return new Promise((resolve) => {
    // Create modal overlay
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50';
    
    // Create alert dialog
    const dialog = document.createElement('div');
    dialog.className = 'max-w-md w-full mx-4 p-6 rounded-lg border-2 shadow-lg bg-white';
    
    // Get styles based on type
    const getStyles = () => {
      switch (type) {
        case 'success':
          return 'border-green-200 bg-green-50 text-green-800';
        case 'error':
          return 'border-red-200 bg-red-50 text-red-800';
        case 'warning':
          return 'border-yellow-200 bg-yellow-50 text-yellow-800';
        default:
          return 'border-blue-200 bg-blue-50 text-blue-800';
      }
    };
    
    const getIcon = () => {
      switch (type) {
        case 'success':
          return '✅';
        case 'error':
          return '❌';
        case 'warning':
          return '⚠️';
        default:
          return 'ℹ️';
      }
    };
    
    dialog.className += ` ${getStyles()}`;
    
    // Create content
    dialog.innerHTML = `
      <div class="flex items-center mb-4">
        <span class="text-2xl mr-3">${getIcon()}</span>
        <h3 class="text-lg font-semibold">TruDat Response:</h3>
      </div>
      
      <div class="mb-6">
        <p class="text-sm leading-relaxed">${message}</p>
      </div>
      
      <div class="flex justify-end">
        <button 
          id="alert-ok-btn"
          class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          OK
        </button>
      </div>
    `;
    
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    
    // Handle close
    const handleClose = () => {
      document.body.removeChild(overlay);
      resolve();
    };
    
    // Add event listeners
    const okButton = dialog.querySelector('#alert-ok-btn') as HTMLButtonElement;
    okButton.addEventListener('click', handleClose);
    
    // Close on escape key
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
        document.removeEventListener('keydown', handleKeyDown);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    
    // Focus the OK button
    setTimeout(() => okButton.focus(), 100);
  });
}

// Convenience functions for different alert types
export const alertSuccess = (message: string) => customAlert(message, 'success');
export const alertError = (message: string) => customAlert(message, 'error');
export const alertWarning = (message: string) => customAlert(message, 'warning');
export const alertInfo = (message: string) => customAlert(message, 'info');

// Override global alert (use with caution)
export function overrideGlobalAlert() {
  if (typeof window !== 'undefined') {
    window.alert = (message: string) => {
      customAlert(message, 'info');
    };
  }
}
