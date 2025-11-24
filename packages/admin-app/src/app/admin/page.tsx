'use client';

import { useAdminAuth } from '@/contexts/AdminAuthContext';
import { useRouter } from 'next/navigation';
import FeatureStatusDashboard from '@/components/admin/FeatureStatusDashboard';

export default function AdminDashboard() {
  const { admin } = useAdminAuth();
  const router = useRouter();

  // Check permissions for quick actions
  const canManageUsers = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';
  const canReviewContent = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin' || admin?.role === 'LegalAdmin';
  const canModerate = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'ContentAdmin';
  const canViewAnalytics = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'AnalyticsAdmin';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
        <p className="text-slate-300 mt-2">
          Welcome to the TruDat admin panel, {admin?.displayName}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-2">System Status</h3>
          <p className="text-green-400 font-medium">✅ All systems operational</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-2">Admin Role</h3>
          <p className="text-blue-400 font-medium">{admin?.role}</p>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-2">Last Login</h3>
          <p className="text-slate-300">Just now</p>
        </div>
      </div>

      {/* Feature Status Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FeatureStatusDashboard />
        
        <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
          <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a 
              href="/admin/maintenance" 
              className="block p-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
            >
              <span className="text-white font-medium">🔧 Maintenance Mode</span>
              <p className="text-sm text-gray-400">Enable/disable maintenance mode</p>
            </a>
            <a 
              href="/admin/marketplace-settings" 
              className="block p-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
            >
              <span className="text-white font-medium">🛒 Marketplace Settings</span>
              <p className="text-sm text-gray-400">Configure marketplace parameters</p>
            </a>
            <a 
              href="/admin/settings/languages" 
              className="block p-3 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
            >
              <span className="text-white font-medium">🌐 Language Settings</span>
              <p className="text-sm text-gray-400">Manage available languages</p>
            </a>
          </div>
        </div>
      </div>

      <div className="bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg shadow-lg border border-slate-700/50">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {canManageUsers && (
            <button 
              onClick={() => router.push('/admin/users')}
              className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30 cursor-pointer"
            >
              <div className="text-2xl mb-2">👥</div>
              <div className="text-sm font-medium text-white">Manage Users</div>
            </button>
          )}
          {canReviewContent && (
            <button 
              onClick={() => router.push('/admin/content')}
              className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30 cursor-pointer"
            >
              <div className="text-2xl mb-2">📝</div>
              <div className="text-sm font-medium text-white">Review Content</div>
            </button>
          )}
          {canModerate && (
            <button 
              onClick={() => router.push('/admin/moderation')}
              className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30 cursor-pointer"
            >
              <div className="text-2xl mb-2">🛡️</div>
              <div className="text-sm font-medium text-white">Moderation</div>
            </button>
          )}
          {canViewAnalytics && (
            <button 
              onClick={() => router.push('/admin/analytics')}
              className="p-4 text-center border border-slate-600 rounded-lg hover:bg-slate-700/50 transition-colors bg-slate-800/30 cursor-pointer"
            >
              <div className="text-2xl mb-2">📊</div>
              <div className="text-sm font-medium text-white">Analytics</div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
