import { AdminUser } from '@prisma/client';
import Link from 'next/link';

interface QuickActionsProps {
  admin: AdminUser;
}

export default function QuickActions({ admin }: QuickActionsProps) {
  // For now, show all actions for OwnerAdmin role
  const canAccessAll = admin.role === 'OwnerAdmin';

  const actions = [
    {
      title: 'View Users',
      href: '/admin/users',
      icon: '👥',
      show: canAccessAll
    },
    {
      title: 'View Polls',
      href: '/admin/content',
      icon: '📊',
      show: canAccessAll
    },
    {
      title: 'View Comments',
      href: '/admin/moderation',
      icon: '💬',
      show: canAccessAll
    },
    {
      title: 'System Settings',
      href: '/admin/settings',
      icon: '⚙️',
      show: canAccessAll
    }
  ];

  return (
    <div style={{ backgroundColor: '#374151', padding: '1.5rem', borderRadius: '0.5rem', border: '1px solid #4b5563', color: 'white' }}>
      <h2 style={{ fontSize: '1.125rem', fontWeight: '600', color: 'white', marginBottom: '1rem' }}>Quick Actions</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
        {actions.map((action) => {
          if (!action.show) return null;
          
          return (
            <Link
              key={action.href}
              href={action.href}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '1rem',
                backgroundColor: '#4b5563',
                borderRadius: '0.5rem',
                textDecoration: 'none',
                color: 'white',
                transition: 'background-color 0.2s'
              }}
            >
              <span style={{ fontSize: '1.5rem', marginRight: '0.75rem' }}>{action.icon}</span>
              <span style={{ fontSize: '0.875rem', fontWeight: '500' }}>{action.title}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
} 
