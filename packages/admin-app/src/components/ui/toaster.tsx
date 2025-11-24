'use client';

import { Toaster as HotToaster } from 'react-hot-toast';

export function Toaster({ position = 'top-right' }: { position?: string }) {
  return (
    <HotToaster
      position={position as any}
      containerStyle={{ zIndex: 1000000000 }}
      toastOptions={{
        duration: 4000,
        style: {
          background: '#363636',
          color: '#fff',
          zIndex: 1000000000,
        },
        success: {
          duration: 3000,
          iconTheme: {
            primary: '#4ade80',
            secondary: '#fff',
          },
        },
        error: {
          duration: 5000,
          iconTheme: {
            primary: '#ef4444',
            secondary: '#fff',
          },
        },
      }}
    />
  );
} 
