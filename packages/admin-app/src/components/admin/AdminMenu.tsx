import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSession } from 'next-auth/react';
import { ADMIN_MENU } from '@/config/adminMenu';

export function AdminMenu() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session as any)?.user?.adminRole || '';

  return (
    <nav className="space-y-1">
      {ADMIN_MENU.filter(item => item.allowedRoles.includes(role)).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'flex items-center px-3 py-2 text-sm font-medium rounded-md',
            pathname === item.href
              ? 'bg-gray-100 text-gray-900'
              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
          )}
        >
          <span className="truncate">{item.title}</span>
        </Link>
      ))}
    </nav>
  );
}
