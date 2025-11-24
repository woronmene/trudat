interface DashboardStatsProps {
  totalUsers: number;
  totalPolls: number;
  totalComments: number;
  totalReports: number;
}

export default function DashboardStats({
  totalUsers,
  totalPolls,
  totalComments,
  totalReports
}: DashboardStatsProps) {
  const stats = [
    {
      name: 'Total Users',
      value: totalUsers,
      icon: '👥',
      change: '+12%',
      changeType: 'positive'
    },
    {
      name: 'Total Polls',
      value: totalPolls,
      icon: '📊',
      change: '+8%',
      changeType: 'positive'
    },
    {
      name: 'Total Comments',
      value: totalComments,
      icon: '💬',
      change: '+5%',
      changeType: 'positive'
    },
    {
      name: 'Total Reports',
      value: totalReports,
      icon: '⚠️',
      change: '-3%',
      changeType: 'negative'
    }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
      {stats.map((stat) => (
        <div
          key={stat.name}
          style={{
            backgroundColor: '#374151',
            padding: '1.5rem',
            borderRadius: '0.5rem',
            border: '1px solid #4b5563',
            color: 'white'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <p style={{ fontSize: '0.875rem', fontWeight: '500', color: '#9ca3af', margin: '0 0 0.5rem 0' }}>{stat.name}</p>
              <p style={{ fontSize: '1.5rem', fontWeight: '600', color: 'white', margin: '0' }}>{stat.value}</p>
            </div>
            <div style={{ fontSize: '2rem' }}>{stat.icon}</div>
          </div>
          <div style={{ marginTop: '1rem' }}>
            <span
              style={{
                fontSize: '0.875rem',
                fontWeight: '500',
                color: stat.changeType === 'positive' ? '#10b981' : '#ef4444'
              }}
            >
              {stat.change}
            </span>
            <span style={{ fontSize: '0.875rem', color: '#9ca3af', marginLeft: '0.5rem' }}>from last month</span>
          </div>
        </div>
      ))}
    </div>
  );
} 
