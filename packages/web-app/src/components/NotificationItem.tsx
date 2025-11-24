const getNotificationContent = (notification: Notification) => {
  switch (notification.type) {
    case 'FORUM_THREAD_CREATED':
      return {
        title: 'New Discussion Thread',
        message: notification.message,
        link: `/forums/${notification.metadata?.forumPostId}`,
        icon: <MessageSquare className="h-5 w-5" />
      };
  }
}; 