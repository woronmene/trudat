interface ContentStatsProps {
  totalPolls: number;
  pendingPolls: number;
  totalComments: number;
  totalCategories: number;
}

export default function ContentStats({
  totalPolls,
  pendingPolls,
  totalComments,
  totalCategories
}: ContentStatsProps) {
  const stats = [
    {
      name: 'Total Polls',
      value: totalPolls,
      icon: '📊',
      change: '+8%',
      changeType: 'positive'
    },
    {
      name: 'Pending Polls',
      value: pendingPolls,
      icon: '⏳',
      change: '+3%',
      changeType: 'warning'
    },
    {
      name: 'Total Comments',
      value: totalComments,
      icon: '💬',
      change: '+5%',
      changeType: 'positive'
    },
    {
      name: 'Categories',
      value: totalCategories,
      icon: '🏷️',
      change: '+2%',
      changeType: 'positive'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {stats.map((stat) => (
        <div
          key={stat.name}
          className="bg-white p-6 rounded-lg shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.name}</p>
              <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
            </div>
            <div className="text-3xl">{stat.icon}</div>
          </div>
          <div className="mt-4">
            <span
              className={`text-sm font-medium ${
                stat.changeType === 'positive'
                  ? 'text-green-600'
                  : stat.changeType === 'warning'
                  ? 'text-yellow-600'
                  : 'text-red-600'
              }`}
            >
              {stat.change}
            </span>
            <span className="text-sm text-gray-500 ml-2">from last month</span>
          </div>
        </div>
      ))}
    </div>
  );
} 
