'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useState, useMemo } from 'react';
import { ADMIN_MENU } from '@/config/adminMenu';

export default function AdminNav() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const role = (session?.user as any)?.adminRole as string | undefined;
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (group: string) =>
    setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));

  const can = (allowed: string[]) => !!role && allowed.includes(role);

  const groupedMenu = useMemo(() => {
    const visible = ADMIN_MENU.filter(i => can(i.allowedRoles));
    const byGroup: Record<string, typeof visible> = {};
    visible.forEach(item => {
      const group = item.group || 'General';
      if (!byGroup[group]) byGroup[group] = [] as any;
      byGroup[group].push(item);
    });
    return byGroup;
  }, [role]);

  return (
    <nav role="navigation" aria-label="Admin Navigation" style={{ width: '16rem', backgroundColor: '#1f2937', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', height: '100vh', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '1rem', borderBottom: '1px solid #374151', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}>
        <img src="/trudat-logo.png" alt="TruDat" style={{ height: 40, width: 'auto', display: 'block' }} />
        <div>
          <h1 style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'white', margin: 0 }}>Admin Panel</h1>
          {role && <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>{role}</p>}
        </div>
      </div>
      
      <div style={{ marginTop: '1rem', flex: 1, overflowY: 'auto', paddingBottom: '4rem' }}>
        {Object.entries(groupedMenu).map(([group, items]) => (
          <div key={group} style={{ marginBottom: '0.75rem' }}>
            <div style={{ padding: '0.5rem 1rem', color: '#9ca3af', fontSize: '0.75rem', textTransform: 'uppercase' }}>{group}</div>
            {items.map((item) => (
              <div key={item.href} style={{ marginBottom: '0.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  <Link
                    href={item.href}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '0.75rem 1rem',
                      color: pathname === item.href ? 'white' : '#d1d5db',
                      backgroundColor: pathname === item.href ? '#374151' : 'transparent',
                      borderRight: pathname === item.href ? '2px solid #3b82f6' : 'none',
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                      flex: 1
                    }}
                    aria-current={pathname === item.href ? 'page' : undefined}
                  >
                    <span style={{ marginRight: '0.75rem', fontSize: '1.125rem' }}>{item.icon || '•'}</span>
                    {item.title}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Sign Out Button */}
      <div style={{ width: '16rem', padding: '1rem', borderTop: '1px solid #374151', marginTop: 'auto' }}>
        <a
          href="/api/force-logout"
          onClick={async (e) => {
            try {
              // Proactively clear common NextAuth cookies
              const names = [
                'next-auth.session-token',
                'next-auth.csrf-token',
                'next-auth.callback-url',
                '__Secure-next-auth.session-token',
                '__Secure-next-auth.callback-url'
              ];
              names.forEach((name) => {
                document.cookie = `${name}=; Max-Age=0; path=/;`;
              });
            } catch {}
            // Also force a hard location change shortly after click
            setTimeout(() => { try { window.location.assign('/'); } catch {} }, 10);
          }}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            padding: '0.5rem 1rem',
            color: '#d1d5db',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
            textDecoration: 'none'
          }}
        >
          <span style={{ marginRight: '0.75rem' }}>🚪</span>
          Sign Out
        </a>
      </div>
    </nav>
  );
}
