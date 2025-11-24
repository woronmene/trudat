import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';

export function useNotificationCount() {
  const { data: session } = useSession();
  const [unreadCount, setUnreadCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!session?.user) {
      setUnreadCount(0);
      setTotalCount(0);
      setIsLoading(false);
      return;
    }

    fetchNotificationCounts();
    
    // Poll for new notifications every 30 seconds
    const interval = setInterval(fetchNotificationCounts, 30000);
    return () => clearInterval(interval);
  }, [session?.user]);

  const fetchNotificationCounts = async () => {
    try {
      const response = await fetch('/api/notifications');
      if (!response.ok) {
        console.error('Failed to fetch notifications');
        return;
      }
      
      const data = await response.json();
      const notifications = data.notifications || [];
      const unread = notifications.filter((n: any) => !n.isRead).length;
      const total = notifications.length;
      
      setUnreadCount(unread);
      setTotalCount(total);
    } catch (error) {
      console.error('Error fetching notification counts:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshCounts = () => {
    fetchNotificationCounts();
  };

  return {
    unreadCount,
    totalCount,
    isLoading,
    refreshCounts
  };
} 