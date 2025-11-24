"use client";
import { useAdminAuth } from '@/contexts/AdminAuthContext';

export default function PaymentReportsPage() {
  const { admin, loading: authLoading } = useAdminAuth();
  
  const allowed = admin?.role === 'OwnerAdmin' || admin?.role === 'SuperAdmin' || admin?.role === 'FinanceAdmin';
  if (!allowed) return (<div className="p-6"><h1 className="text-2xl font-semibold">Forbidden</h1><p className="text-gray-600">FinanceAdmin, SuperAdmin, or OwnerAdmin required.</p></div>);
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold">Financial Reports</h1>
      <p className="text-gray-600">Generate and view financial reports (to be integrated with billing data).</p>
    </div>
  );
}


