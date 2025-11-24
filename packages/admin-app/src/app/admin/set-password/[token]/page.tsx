"use client";
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';

function strengthMessage(pw: string): string {
  const lengthOk = pw.length >= 12;
  const upperOk = /[A-Z]/.test(pw);
  const lowerOk = /[a-z]/.test(pw);
  const numberOk = /[0-9]/.test(pw);
  const specialOk = /[^A-Za-z0-9]/.test(pw);
  const ok = [lengthOk, upperOk, lowerOk, numberOk, specialOk].filter(Boolean).length;
  if (ok === 5) return 'Strong';
  if (ok >= 3) return 'Medium';
  return 'Weak';
}

export default function SetPasswordPage() {
  const params = useParams();
  const router = useRouter();
  const token = (params?.token as string) || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/admin-users?action=set-password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.error || 'Failed to set password');
      setSuccess(true);
      setTimeout(() => router.push('/login'), 1000);
    } catch (e: any) {
      setError(e?.message || 'Failed to set password');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-6 max-w-lg mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Set Admin Password</h1>
      <form onSubmit={onSubmit} className="space-y-3 border p-4 rounded">
        <div className="flex flex-col">
          <label className="text-sm">New Password</label>
          <input className="border rounded p-2" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          <span className="text-xs text-gray-500">Strength: {strengthMessage(password)} (12+ chars, upper, lower, number, special)</span>
        </div>
        <div className="flex flex-col">
          <label className="text-sm">Confirm Password</label>
          <input className="border rounded p-2" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} required />
        </div>
        <button disabled={submitting} className="bg-black text-white px-4 py-2 rounded disabled:opacity-50">
          {submitting ? 'Setting...' : 'Set Password'}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-green-600">Password set. Redirecting to login...</p>}
      </form>
    </div>
  );
}


