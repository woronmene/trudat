import Link from 'next/link';

interface ContentActionsProps {
  canCreatePolls: boolean;
  canManageCategories: boolean;
  canManageComments: boolean;
}

export default function ContentActions({
  canCreatePolls,
  canManageCategories,
  canManageComments
}: ContentActionsProps) {
  const actions = [
    {
      name: 'Create Poll',
      href: '/admin/content/polls/create',
      icon: '📊',
      enabled: canCreatePolls
    },
    {
      name: 'Manage Categories',
      href: '/admin/content/categories',
      icon: '🏷️',
      enabled: canManageCategories
    },
    {
      name: 'Manage Comments',
      href: '/admin/content/comments',
      icon: '💬',
      enabled: canManageComments
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900">Content Actions</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {actions.map((action) => (
            <Link
              key={action.name}
              href={action.href}
              className={`relative flex items-center space-x-3 rounded-lg border border-gray-300 bg-white px-6 py-5 shadow-sm hover:border-gray-400 ${
                !action.enabled ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              onClick={(e) => {
                if (!action.enabled) {
                  e.preventDefault();
                }
              }}
            >
              <div className="flex-shrink-0">
                <span className="text-2xl">{action.icon}</span>
              </div>
              <div className="min-w-0 flex-1">
                <span className="absolute inset-0" aria-hidden="true" />
                <p className="text-sm font-medium text-gray-900">{action.name}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
} 
