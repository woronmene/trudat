'use client';

import { useState } from 'react';
import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useRouter } from 'next/navigation';
import { ChangePasswordModal } from './ChangePasswordModal';

export function AdminHeader() {
  const { admin, logout } = useAdminAuth();
  const router = useRouter();
  const [showChangePassword, setShowChangePassword] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push('/');
  };

  const handlePasswordChangeSuccess = () => {
    // Could show a success message here
    console.log('Password changed successfully');
  };

  return (
    <header className="bg-slate-800/50 backdrop-blur-sm shadow-lg border-b border-slate-700/50">
      <div className="px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-white">TruDat Admin</h1>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-sm text-slate-300">
            Welcome, <span className="font-medium text-white">{admin?.displayName}</span>
            <span className="ml-2 px-2 py-1 bg-blue-600/20 text-blue-400 text-xs rounded-full border border-blue-500/30">
              {admin?.role}
            </span>
          </div>
          
          <button
            onClick={() => setShowChangePassword(true)}
            className="px-4 py-2 text-sm font-medium text-blue-400 bg-blue-600/20 hover:bg-blue-600/30 rounded-md transition-colors border border-blue-500/30"
          >
            Change Password
          </button>
          
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-slate-300 bg-slate-700/50 hover:bg-slate-700/70 rounded-md transition-colors border border-slate-600/50"
          >
            Logout
          </button>
        </div>
      </div>
      
      <ChangePasswordModal
        isOpen={showChangePassword}
        onClose={() => setShowChangePassword(false)}
        onSuccess={handlePasswordChangeSuccess}
      />
    </header>
  );
}
