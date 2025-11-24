export type Language = 'English' | 'Spanish' | 'French' | 'German' | 'Chinese' | 'Italian' | 'Pidgin' | 'Swahili' | 'Portuguese' | 'Russian' | 'Japanese' | 'Korean' | 'Arabic' | 'Hebrew';

export interface TranslationKey {
  key: string;
  description: string;
  example?: string;
}

export interface TranslationValue {
  singular?: string;
  plural?: string;
  value: string;
}

export interface Translations {
  [key: string]: {
    [lang in Language]: TranslationValue;
  };
}

// Define translation keys with descriptions
export const translationKeys: { [key: string]: TranslationKey } = {
  'comments.reply': {
    key: 'comments.reply',
    description: 'Button text for replying to a comment',
    example: 'Reply'
  },
  'comments.replies': {
    key: 'comments.replies',
    description: 'Plural form of replies',
    example: 'replies'
  },
  'comments.replySingular': {
    key: 'comments.replySingular',
    description: 'Singular form of reply',
    example: 'reply'
  },
  'comments.loadMore': {
    key: 'comments.loadMore',
    description: 'Button text for loading more comments',
    example: 'Load More'
  },
  'comments.viewAll': {
    key: 'comments.viewAll',
    description: 'Button text for viewing all comments',
    example: 'View All'
  },
  'comments.showLess': {
    key: 'comments.showLess',
    description: 'Button text for showing fewer comments',
    example: 'Show Less'
  },
  'comments.loginToComment': {
    key: 'comments.loginToComment',
    description: 'Text shown when user needs to login to comment',
    example: 'Login to comment'
  },
  'comments.title': {
    key: 'comments.title',
    description: 'Title for comments section',
    example: 'Comments'
  },
  'comments.placeholder': {
    key: 'comments.placeholder',
    description: 'Placeholder text for comment input',
    example: 'Write a comment...'
  },
  'comments.submit': {
    key: 'comments.submit',
    description: 'Button text for submitting a comment',
    example: 'Submit'
  },
  'comments.anonymous': {
    key: 'comments.anonymous',
    description: 'Text shown for anonymous users',
    example: 'Anonymous'
  },
  'comments.cancel': {
    key: 'comments.cancel',
    description: 'Button text for canceling a comment',
    example: 'Cancel'
  },
  'poll.upgradeRequired': {
    key: 'poll.upgradeRequired',
    description: 'Title for upgrade required message',
    example: 'Upgrade Required'
  },
  'poll.close': {
    key: 'poll.close',
    description: 'Button text for closing a poll',
    example: 'Close'
  },
  'poll.viewPlans': {
    key: 'poll.viewPlans',
    description: 'Button text for viewing subscription plans',
    example: 'View Plans'
  },
  'poll.upgradeToRemoveAds': {
    key: 'poll.upgradeToRemoveAds',
    description: 'Text for upgrading to remove ads',
    example: 'Upgrade to remove ads'
  },
  'poll.status.active': {
    key: 'poll.status.active',
    description: 'Text for active poll status',
    example: 'Active'
  },
  'poll.status.closed': {
    key: 'poll.status.closed',
    description: 'Text for closed poll status',
    example: 'Closed'
  },
  'poll.edit': {
    key: 'poll.edit',
    description: 'Button text for editing a poll',
    example: 'Edit'
  },
  'poll.delete': {
    key: 'poll.delete',
    description: 'Button text for deleting a poll',
    example: 'Delete'
  },
  'poll.share': {
    key: 'poll.share',
    description: 'Button text for sharing a poll',
    example: 'Share'
  },
  'poll.upgradeToShare': {
    key: 'poll.upgradeToShare',
    description: 'Text for upgrading to share polls',
    example: 'Upgrade to share'
  },
  'poll.geoData': {
    key: 'poll.geoData',
    description: 'Button text for viewing geographical data',
    example: 'Geographic Data'
  },
  'poll.analytics': {
    key: 'poll.analytics',
    description: 'Button text for viewing analytics',
    example: 'Analytics'
  },
  'poll.votes': {
    key: 'poll.votes',
    description: 'Text for vote count',
    example: 'votes'
  },
  'poll.comments': {
    key: 'poll.comments',
    description: 'Text for comment count',
    example: 'comments'
  },
  'poll.makeLive': {
    key: 'poll.makeLive',
    description: 'Button text for making a poll live',
    example: 'Make Live'
  },
  'poll.archive': {
    key: 'poll.archive',
    description: 'Button text for archiving a poll',
    example: 'Archive'
  },
  'poll.advertisement': {
    key: 'poll.advertisement',
    description: 'Text indicating advertisement',
    example: 'Advertisement'
  },
  'nav.overview': {
    key: 'nav.overview',
    description: 'Navigation text for overview',
    example: 'Overview'
  },
  'polls.trending': {
    key: 'polls.trending',
    description: 'Navigation text for trending polls',
    example: 'Trending'
  },
  'nav.settings': {
    key: 'nav.settings',
    description: 'Navigation text for settings',
    example: 'Settings'
  },
  'home.search.placeholder': {
    key: 'home.search.placeholder',
    description: 'Placeholder text for search input',
    example: 'Search polls...'
  },
  'header.home': {
    key: 'header.home',
    description: 'Header text for home link',
    example: 'Home'
  },
  'header.dashboard': {
    key: 'header.dashboard',
    description: 'Header text for dashboard link',
    example: 'Dashboard'
  },
  'header.login': {
    key: 'header.login',
    description: 'Header text for login link',
    example: 'Login'
  },
  'home.error.loading': {
    key: 'home.error.loading',
    description: 'Error message when loading polls fails',
    example: 'Error loading polls'
  },
  'home.error.tryAgain': {
    key: 'home.error.tryAgain',
    description: 'Button text to retry loading polls',
    example: 'Try Again'
  },
  'home.title': {
    key: 'home.title',
    description: 'Title of the home page',
    example: 'Welcome to TruDat'
  },
  'home.subtitle': {
    key: 'home.subtitle',
    description: 'Subtitle of the home page',
    example: 'Share your opinion and make a difference'
  },
  'home.noPolls': {
    key: 'home.noPolls',
    description: 'Message shown when no polls are available',
    example: 'No polls available'
  },
  'nav.helpUsImprove': {
    key: 'nav.helpUsImprove',
    description: 'Button text for helping to improve the platform',
    example: 'Help Us Improve'
  },
  'search.placeholder': {
    key: 'search.placeholder',
    description: 'Placeholder text for search input',
    example: 'Search polls...'
  },
  'search.resultsFor': {
    key: 'search.resultsFor',
    description: 'Text showing search results for a query',
    example: 'Search results for "%{query}"'
  },
  'search.foundResults': {
    key: 'search.foundResults',
    description: 'Text showing number of results found',
    example: 'Found %{count} results'
  },
  'search.noResults': {
    key: 'search.noResults',
    description: 'Text shown when no results are found',
    example: 'No results found'
  },
  'pagination.previous': {
    key: 'pagination.previous',
    description: 'Button text for going to the previous page',
    example: 'Previous'
  },
  'pagination.next': {
    key: 'pagination.next',
    description: 'Button text for going to the next page',
    example: 'Next'
  },
  'pagination.pageInfo': {
    key: 'pagination.pageInfo',
    description: 'Text showing current page and total pages',
    example: 'Page %{current} of %{total}'
  },
  'header.profile': {
    key: 'header.profile',
    description: 'Header text for profile link',
    example: 'Profile'
  },
  'header.logout': {
    key: 'header.logout',
    description: 'Button text for logging out',
    example: 'Logout'
  },
  'poll.create': {
    key: 'poll.create',
    description: 'Button text for creating a poll',
    example: 'Create Poll'
  },
  'navigation.dashboard': {
    key: 'navigation.dashboard',
    description: 'Navigation text for dashboard',
    example: 'Dashboard'
  },
  'navigation.createPoll': {
    key: 'navigation.createPoll',
    description: 'Navigation text for creating a poll',
    example: 'Create Poll'
  },
  'navigation.myPolls': {
    key: 'navigation.myPolls',
    description: 'Navigation text for my polls',
    example: 'My Polls'
  },
  'navigation.analytics': {
    key: 'navigation.analytics',
    description: 'Navigation text for analytics',
    example: 'Analytics'
  },
  'navigation.settings': {
    key: 'navigation.settings',
    description: 'Navigation text for settings',
    example: 'Settings'
  },
  'auth.session.mobile.exists': {
    key: 'auth.session.mobile.exists',
    description: 'Error message when user tries to log in on mobile while already logged in on another mobile device',
    example: 'You are already logged in on another mobile device. Please log out from the other device first.'
  },
  'auth.session.web.exists': {
    key: 'auth.session.web.exists',
    description: 'Error message when user tries to log in on web while already logged in on another web browser',
    example: 'You are already logged in on another web browser. Please log out from the other browser first.'
  },
  'poll.status.draft': {
    key: 'poll.status.draft',
    description: 'Text for draft poll status',
    example: 'Draft'
  },
  'poll.status.live': {
    key: 'poll.status.live',
    description: 'Text for live poll status',
    example: 'Live'
  },
  'poll.status.ended': {
    key: 'poll.status.ended',
    description: 'Text for ended poll status',
    example: 'Ended'
  },
  'poll.status.archived': {
    key: 'poll.status.archived',
    description: 'Text for archived poll status',
    example: 'Archived'
  },
  'poll.anonymous': {
    key: 'poll.anonymous',
    description: 'Text for anonymous poll status',
    example: 'Anonymous'
  },
  'poll.{id}.title': {
    key: 'poll.{id}.title',
    description: 'Title of a poll with ID',
    example: 'Poll Title'
  },
  'poll.{id}.description': {
    key: 'poll.{id}.description',
    description: 'Description of a poll with ID',
    example: 'Poll Description'
  },
  'common.unknown': {
    key: 'common.unknown',
    description: 'Text for unknown status',
    example: 'Unknown'
  },
  'poll.totalVotes': {
    key: 'poll.totalVotes',
    description: 'Text for total votes',
    example: 'Total votes: {{count}}'
  },
  'notifications.welcome': {
    key: 'notifications.welcome',
    description: 'Welcome notification message for new users',
    example: '🎉 Welcome to TruDat! Your email has been successfully verified. Complete your profile, verify your phone number, and start creating amazing polls to engage with your community!'
  },
  'notifications.noNotifications': {
    key: 'notifications.noNotifications',
    description: 'Text shown when there are no notifications',
    example: 'No notifications'
  },
  'notifications.markAllAsRead': {
    key: 'notifications.markAllAsRead',
    description: 'Button text for marking all notifications as read',
    example: 'Mark all as read'
  },
  'notifications.markAsRead': {
    key: 'notifications.markAsRead',
    description: 'Button text for marking a notification as read',
    example: 'Mark as read'
  },
  'notifications.delete': {
    key: 'notifications.delete',
    description: 'Button text for deleting a notification',
    example: 'Delete'
  },
  'notifications.save': {
    key: 'notifications.save',
    description: 'Button text for saving a notification',
    example: 'Save'
  },
  'notifications.unsave': {
    key: 'notifications.unsave',
    description: 'Button text for unsaving a notification',
    example: 'Remove from saved'
  },
  'notifications.filter.all': {
    key: 'notifications.filter.all',
    description: 'Filter option for all notifications',
    example: 'All'
  },
  'notifications.filter.unread': {
    key: 'notifications.filter.unread',
    description: 'Filter option for unread notifications',
    example: 'Unread'
  },
  'notifications.filter.saved': {
    key: 'notifications.filter.saved',
    description: 'Filter option for saved notifications',
    example: 'Saved'
  },
  'notifications.title': {
    key: 'notifications.title',
    description: 'Title for notifications page',
    example: 'Notifications'
  },
  'notifications.unreadCount': {
    key: 'notifications.unreadCount',
    description: 'Text showing unread notification count',
    example: 'You have {count} unread notification{plural}'
  },
  'notifications.birthday.title': {
    key: 'notifications.birthday.title',
    description: 'Title for birthday notification',
    example: 'Happy Birthday!'
  },
  'notifications.birthday.message': {
    key: 'notifications.birthday.message',
    description: 'Birthday notification message with user name',
    example: 'Happy Birthday {userName}!'
  },
  'notifications.birthday.signature': {
    key: 'notifications.birthday.signature',
    description: 'Signature for birthday notification',
    example: 'TruDat'
  },
  // About Us page translations
  'aboutUs.title': {
    key: 'aboutUs.title',
    description: 'Title for About Us page',
    example: 'About Us'
  },
  'aboutUs.description': {
    key: 'aboutUs.description',
    description: 'Description for About Us page',
    example: 'Learn more about TruDat'
  },
  'aboutUs.whatIsTruDat.title': {
    key: 'aboutUs.whatIsTruDat.title',
    description: 'Title for What is TruDat?',
    example: 'What is TruDat?'
  },
  'aboutUs.truDatMeaning.title': {
    key: 'aboutUs.truDatMeaning.title',
    description: 'Title for Tru Dat',
    example: 'Tru Dat'
  },
  'aboutUs.truDatMeaning.content': {
    key: 'aboutUs.truDatMeaning.content',
    description: 'Content for Tru Dat',
    example: 'A Jamaican Patois expression meaning "that\'s true" - representing our commitment to authenticity and truth in community voices.'
  },
  'aboutUs.trueData.title': {
    key: 'aboutUs.trueData.title',
    description: 'Title for True Data',
    example: 'True Data'
  },
  'aboutUs.trueData.content': {
    key: 'aboutUs.trueData.content',
    description: 'Content for True Data',
    example: 'Derived from "true data" - reflecting our dedication to providing accurate, verified information from real people.'
  },
  'aboutUs.mission.title': {
    key: 'aboutUs.mission.title',
    description: 'Title for Our Mission',
    example: 'Our Mission'
  },
  'aboutUs.mission.content': {
    key: 'aboutUs.mission.content',
    description: 'Content for Our Mission',
    example: 'At TruDat, we believe in the power of collective voices. Our platform is built to give people a voice, whether it\'s for organizing protests, conducting surveys, or simply understanding community sentiment. We empower individuals and organizations to make data-driven decisions based on real, verified feedback from their communities.'
  },
  // Legal pages translations
  'legal.privacyPolicy.title': {
    key: 'legal.privacyPolicy.title',
    description: 'Title for Privacy Policy',
    example: 'Privacy Policy'
  },
  'legal.termsOfService.title': {
    key: 'legal.termsOfService.title',
    description: 'Title for Terms of Service',
    example: 'Terms of Service'
  },
  'legal.dataProtection.title': {
    key: 'legal.dataProtection.title',
    description: 'Title for Data Protection',
    example: 'Data Protection'
  },
  'analytics.filterCreatedSuccess': {
    key: 'analytics.filterCreatedSuccess',
    description: 'Success message when a filter is created successfully',
    example: 'Filter created successfully!'
  },
  'analytics.filterTooltipViewData': {
    key: 'analytics.filterTooltipViewData',
    description: 'Tooltip text for filter buttons showing country data',
    example: 'View data for {country}'
  },
  'analytics.filterTooltipViewGlobal': {
    key: 'analytics.filterTooltipViewGlobal',
    description: 'Tooltip text for global filter button',
    example: 'View global data'
  },
  'analytics.selectFilterToRemove': {
    key: 'analytics.selectFilterToRemove',
    description: 'Text for filter removal dropdown when in remove mode',
    example: 'Select filter to remove...'
  },
  'analytics.locationFiltered': {
    key: 'analytics.locationFiltered',
    description: 'Tooltip text when location button is disabled due to active location filter',
    example: 'Not Required'
  }
};

// Define translations with proper structure
export const translations: Translations = {
  'comments.reply': {
    English: { value: 'Reply' },
    Spanish: { value: 'Responder' },
    French: { value: 'Répondre' },
    German: { value: 'Antworten' },
    Chinese: { value: '回复' },
    Italian: { value: 'Rispondi' },
    Pidgin: { value: 'Reply' },
    Swahili: { value: 'Jibu' },
    Portuguese: { value: 'Responder' },
    Russian: { value: 'Ответить' },
    Japanese: { value: '返信' },
    Korean: { value: '답장' },
    Arabic: { value: 'الرد' }
  },
  'comments.replies': {
    English: { value: 'replies' },
    Spanish: { value: 'respuestas' },
    French: { value: 'réponses' },
    German: { value: 'Antworten' },
    Chinese: { value: '回复' },
    Italian: { value: 'risposte' },
    Pidgin: { value: 'replies' },
    Swahili: { value: 'majibu' },
    Portuguese: { value: 'respostas' },
    Russian: { value: 'ответов' },
    Japanese: { value: '返信' },
    Korean: { value: '답장' },
    Arabic: { value: 'الردود' }
  },
  'comments.replySingular': {
    English: { value: 'reply' },
    Spanish: { value: 'respuesta' },
    French: { value: 'réponse' },
    German: { value: 'Antwort' },
    Chinese: { value: '回复' },
    Italian: { value: 'risposta' },
    Pidgin: { value: 'reply' },
    Swahili: { value: 'jibu' },
    Portuguese: { value: 'resposta' },
    Russian: { value: 'ответ' },
    Japanese: { value: '返信' },
    Korean: { value: '답장' },
    Arabic: { value: 'الرد' }
  },
  'comments.loadMore': {
    English: { value: 'Load More' },
    Spanish: { value: 'Cargar Más' },
    French: { value: 'Charger Plus' },
    German: { value: 'Mehr laden' },
    Chinese: { value: '加载更多' },
    Italian: { value: 'Carica altro' },
    Pidgin: { value: 'Load More' },
    Swahili: { value: 'Pakia zaidi' },
    Portuguese: { value: 'Carregar mais' },
    Russian: { value: 'Загрузить еще' },
    Japanese: { value: 'もっと読み込む' },
    Korean: { value: '더 보기' },
    Arabic: { value: 'تحميل أكثر' }
  },
  'comments.viewAll': {
    English: { value: 'View All' },
    Spanish: { value: 'Ver Todo' },
    French: { value: 'Voir Tout' },
    German: { value: 'Alle anzeigen' },
    Chinese: { value: '查看全部' },
    Italian: { value: 'Visualizza tutto' },
    Pidgin: { value: 'View All' },
    Swahili: { value: 'Onyesha yote' },
    Portuguese: { value: 'Ver todos' },
    Russian: { value: 'Просмотреть все' },
    Japanese: { value: 'すべて表示' },
    Korean: { value: '전체 보기' },
    Arabic: { value: 'إظهار الكل' }
  },
  'comments.showLess': {
    English: { value: 'Show Less' },
    Spanish: { value: 'Mostrar Menos' },
    French: { value: 'Afficher Moins' },
    German: { value: 'Weniger anzeigen' },
    Chinese: { value: '显示更少' },
    Italian: { value: 'Mostra meno' },
    Pidgin: { value: 'Show Less' },
    Swahili: { value: 'Onyesha kidogo' },
    Portuguese: { value: 'Mostrar menos' },
    Russian: { value: 'Показать меньше' },
    Japanese: { value: '少なく表示' },
    Korean: { value: '간단히 보기' },
    Arabic: { value: 'إخفاء الكثير' }
  },
  'comments.loginToComment': {
    English: { value: 'Login to comment' },
    Spanish: { value: 'Inicia sesión para comentar' },
    French: { value: 'Connectez-vous pour commenter' },
    German: { value: 'Zum Kommentieren anmelden' },
    Chinese: { value: '登录以评论' },
    Italian: { value: 'Accedi per commentare' },
    Pidgin: { value: 'Login to comment' },
    Swahili: { value: 'Ingia ili kutoa maoni' },
    Portuguese: { value: 'Faça login para comentar' },
    Russian: { value: 'Войдите, чтобы оставить комментарий' },
    Japanese: { value: 'コメントするにはログインしてください' },
    Korean: { value: '댓글을 남기려면 로그인하세요' },
    Arabic: { value: 'تسجيل الدخول لترك تعليق' }
  },
  'comments.title': {
    English: { value: 'Comments' },
    Spanish: { value: 'Comentarios' },
    French: { value: 'Commentaires' },
    German: { value: 'Kommentare' },
    Chinese: { value: '评论' },
    Italian: { value: 'Commenti' },
    Pidgin: { value: 'Comments' },
    Swahili: { value: 'Maoni' },
    Portuguese: { value: 'Comentários' },
    Russian: { value: 'Комментарии' },
    Japanese: { value: 'コメント' },
    Korean: { value: '댓글' },
    Arabic: { value: 'التعليقات' }
  },
  'comments.placeholder': {
    English: { value: 'Write a comment...' },
    Spanish: { value: 'Escribe un comentario...' },
    French: { value: 'Écrire un commentaire...' },
    German: { value: 'Schreibe einen Kommentar...' },
    Chinese: { value: '写评论...' },
    Italian: { value: 'Scrivi un commento...' },
    Pidgin: { value: 'Write comment...' },
    Swahili: { value: 'Andika maoni...' },
    Portuguese: { value: 'Escreva um comentário...' },
    Russian: { value: 'Написать комментарий...' },
    Japanese: { value: 'コメントを書く...' },
    Korean: { value: '댓글을 작성하세요...' },
    Arabic: { value: 'اكتب تعليق...' }
  },
  'comments.submit': {
    English: { value: 'Submit' },
    Spanish: { value: 'Enviar' },
    French: { value: 'Envoyer' },
    German: { value: 'Absenden' },
    Chinese: { value: '提交' },
    Italian: { value: 'Invia' },
    Pidgin: { value: 'Submit' },
    Swahili: { value: 'Tuma' },
    Portuguese: { value: 'Enviar' },
    Russian: { value: 'Отправить' },
    Japanese: { value: '送信' },
    Korean: { value: '제출' },
    Arabic: { value: 'إرسال' }
  },
  'comments.anonymous': {
    English: { value: 'Anonymous' },
    Spanish: { value: 'Anónimo' },
    French: { value: 'Anonyme' },
    German: { value: 'Anonym' },
    Chinese: { value: '匿名' },
    Italian: { value: 'Anonimo' },
    Pidgin: { value: 'Anonymous' },
    Swahili: { value: 'Bila jina' },
    Portuguese: { value: 'Anônimo' },
    Russian: { value: 'Анонимный' },
    Japanese: { value: '匿名' },
    Korean: { value: '익명' },
    Arabic: { value: 'غير معروف' }
  },
  'comments.cancel': {
    English: { value: 'Cancel' },
    Spanish: { value: 'Cancelar' },
    French: { value: 'Annuler' },
    German: { value: 'Abbrechen' },
    Chinese: { value: '取消' },
    Italian: { value: 'Annulla' },
    Pidgin: { value: 'Cancel' },
    Swahili: { value: 'Ghairi' },
    Portuguese: { value: 'Cancelar' },
    Russian: { value: 'Отмена' },
    Japanese: { value: 'キャンセル' },
    Korean: { value: '취소' },
    Arabic: { value: 'إلغاء' }
  },
  'poll.upgradeRequired': {
    English: { value: 'Upgrade Required' },
    Spanish: { value: 'Actualización Requerida' },
    French: { value: 'Mise à niveau requise' },
    German: { value: 'Upgrade erforderlich' },
    Chinese: { value: '需要升级' },
    Italian: { value: 'Aggiornamento richiesto' },
    Pidgin: { value: 'Upgrade Required' },
    Swahili: { value: 'Uboreshaji Unahitajika' },
    Portuguese: { value: 'Atualização Necessária' },
    Russian: { value: 'Требуется обновление' },
    Japanese: { value: 'アップグレードが必要です' },
    Korean: { value: '업그레이드가 필요합니다' },
    Arabic: { value: 'يجب الترقية' }
  },
  'poll.close': {
    English: { value: 'Close' },
    Spanish: { value: 'Cerrar' },
    French: { value: 'Fermer' },
    German: { value: 'Schließen' },
    Chinese: { value: '关闭' },
    Italian: { value: 'Chiudi' },
    Pidgin: { value: 'Close' },
    Swahili: { value: 'Funga' },
    Portuguese: { value: 'Fechar' },
    Russian: { value: 'Закрыть' },
    Japanese: { value: '閉じる' },
    Korean: { value: '닫기' },
    Arabic: { value: 'إغلاق' }
  },
  'poll.viewPlans': {
    English: { value: 'View Plans' },
    Spanish: { value: 'Ver Planes' },
    French: { value: 'Voir les forfaits' },
    German: { value: 'Pläne anzeigen' },
    Chinese: { value: '查看套餐' },
    Italian: { value: 'Vedi piani' },
    Pidgin: { value: 'View Plans' },
    Swahili: { value: 'Angalia Mipango' },
    Portuguese: { value: 'Ver Planos' },
    Russian: { value: 'Посмотреть тарифы' },
    Japanese: { value: 'プランを表示' },
    Korean: { value: '요금제 보기' },
    Arabic: { value: 'إظهار الخطط' }
  },
  'poll.upgradeToRemoveAds': {
    English: { value: 'Upgrade to remove ads' },
    Spanish: { value: 'Actualiza para quitar anuncios' },
    French: { value: 'Mettez à niveau pour supprimer les publicités' },
    German: { value: 'Upgrade um Werbung zu entfernen' },
    Chinese: { value: '升级以移除广告' },
    Italian: { value: 'Aggiorna per rimuovere gli annunci' },
    Pidgin: { value: 'Upgrade to remove ads' },
    Swahili: { value: 'Boresha kuondoa matangazo' },
    Portuguese: { value: 'Atualize para remover anúncios' },
    Russian: { value: 'Обновите, чтобы убрать рекламу' },
    Japanese: { value: '広告を削除するにはアップグレードしてください' },
    Korean: { value: '광고를 제거하려면 업그레이드하세요' },
    Arabic: { value: 'ترقية لإزالة الإعلانات' }
  },
  'poll.status.active': {
    English: { value: 'Active' },
    Spanish: { value: 'Activo' },
    French: { value: 'Actif' },
    German: { value: 'Aktiv' },
    Chinese: { value: '活跃' },
    Italian: { value: 'Attivo' },
    Pidgin: { value: 'Active' },
    Swahili: { value: 'Inafanya kazi' },
    Portuguese: { value: 'Ativo' },
    Russian: { value: 'Активный' },
    Japanese: { value: 'アクティブ' },
    Korean: { value: '활성' },
    Arabic: { value: 'نشط' }
  },
  'poll.status.closed': {
    English: { value: 'Closed' },
    Spanish: { value: 'Cerrado' },
    French: { value: 'Fermé' },
    German: { value: 'Geschlossen' },
    Chinese: { value: '已关闭' },
    Italian: { value: 'Chiuso' },
    Pidgin: { value: 'Closed' },
    Swahili: { value: 'Imefungwa' },
    Portuguese: { value: 'Fechado' },
    Russian: { value: 'Закрыто' },
    Japanese: { value: '終了' },
    Korean: { value: '종료' },
    Arabic: { value: 'مغلق' }
  },
  'poll.edit': {
    English: { value: 'Edit' },
    Spanish: { value: 'Editar' },
    French: { value: 'Modifier' },
    German: { value: 'Bearbeiten' },
    Chinese: { value: '编辑' },
    Italian: { value: 'Modifica' },
    Pidgin: { value: 'Edit' },
    Swahili: { value: 'Hariri' },
    Portuguese: { value: 'Editar' },
    Russian: { value: 'Редактировать' },
    Japanese: { value: '編集' },
    Korean: { value: '편집' },
    Arabic: { value: 'تعديل' }
  },
  'poll.delete': {
    English: { value: 'Delete' },
    Spanish: { value: 'Eliminar' },
    French: { value: 'Supprimer' },
    German: { value: 'Löschen' },
    Chinese: { value: '删除' },
    Italian: { value: 'Elimina' },
    Pidgin: { value: 'Delete' },
    Swahili: { value: 'Futa' },
    Portuguese: { value: 'Excluir' },
    Russian: { value: 'Удалить' },
    Japanese: { value: '削除' },
    Korean: { value: '삭제' },
    Arabic: { value: 'حذف' }
  },
  'poll.share': {
    English: { value: 'Share' },
    Spanish: { value: 'Compartir' },
    French: { value: 'Partager' },
    German: { value: 'Teilen' },
    Chinese: { value: '分享' },
    Italian: { value: 'Condividi' },
    Pidgin: { value: 'Share' },
    Swahili: { value: 'Shiriki' },
    Portuguese: { value: 'Compartilhar' },
    Russian: { value: 'Поделиться' },
    Japanese: { value: '共有' },
    Korean: { value: '공유' },
    Arabic: { value: 'مشاركة' }
  },
  'poll.upgradeToShare': {
    English: { value: 'Upgrade to share' },
    Spanish: { value: 'Actualiza para compartir' },
    French: { value: 'Mettez à niveau pour partager' },
    German: { value: 'Upgrade um zu teilen' },
    Chinese: { value: '升级以分享' },
    Italian: { value: 'Aggiorna per condividere' },
    Pidgin: { value: 'Upgrade to share' },
    Swahili: { value: 'Boresha kushiriki' },
    Portuguese: { value: 'Atualize para compartilhar' },
    Russian: { value: 'Обновите, чтобы поделиться' },
    Japanese: { value: '共有するにはアップグレードしてください' },
    Korean: { value: '공유하려면 업그레이드하세요' },
    Arabic: { value: 'ترقية لمشاركة' }
  },
  'poll.geoData': {
    English: { value: 'Geographic Data' },
    Spanish: { value: 'Datos Geográficos' },
    French: { value: 'Données Géographiques' },
    German: { value: 'Geografische Daten' },
    Chinese: { value: '地理数据' },
    Italian: { value: 'Dati Geografici' },
    Pidgin: { value: 'Geographic Data' },
    Swahili: { value: 'Data ya Kijiografia' },
    Portuguese: { value: 'Dados Geográficos' },
    Russian: { value: 'Географические данные' },
    Japanese: { value: '地理データ' },
    Korean: { value: '지리 데이터' },
    Arabic: { value: 'البيانات الجغرافية' }
  },
  'poll.analytics': {
    English: { value: 'Analytics' },
    Spanish: { value: 'Analíticas' },
    French: { value: 'Analytique' },
    German: { value: 'Analytik' },
    Chinese: { value: '分析' },
    Italian: { value: 'Analisi' },
    Pidgin: { value: 'Analytics' },
    Swahili: { value: 'Uchambuzi' },
    Portuguese: { value: 'Análises' },
    Russian: { value: 'Аналитика' },
    Japanese: { value: '分析' },
    Korean: { value: '분석' },
    Arabic: { value: 'تحليل' }
  },
  'poll.votes': {
    English: { value: 'votes' },
    Spanish: { value: 'votos' },
    French: { value: 'votes' },
    German: { value: 'Stimmen' },
    Chinese: { value: '票' },
    Italian: { value: 'voti' },
    Pidgin: { value: 'votes' },
    Swahili: { value: 'kura' },
    Portuguese: { value: 'votos' },
    Russian: { value: 'голосов' },
    Japanese: { value: '票' },
    Korean: { value: '표' },
    Arabic: { value: 'أصوات' },
    // Hindi: { value: 'वोट' } // Commented out - not in allowed language types
  },
  'poll.comments': {
    English: { value: 'comments' },
    Spanish: { value: 'comentarios' },
    French: { value: 'commentaires' },
    German: { value: 'Kommentare' },
    Chinese: { value: '评论' },
    Italian: { value: 'commenti' },
    Pidgin: { value: 'comments' },
    Swahili: { value: 'maoni' },
    Portuguese: { value: 'comentários' },
    Russian: { value: 'комментариев' },
    Japanese: { value: 'コメント' },
    Korean: { value: '댓글' },
    Arabic: { value: 'تعليقات' }
  },
  'poll.makeLive': {
    English: { value: 'Make Live' },
    Spanish: { value: 'Activar' },
    French: { value: 'Mettre en direct' },
    German: { value: 'Aktivieren' },
    Chinese: { value: '上线' },
    Italian: { value: 'Attiva' },
    Pidgin: { value: 'Make Live' },
    Swahili: { value: 'Weka Live' },
    Portuguese: { value: 'Ativar' },
    Russian: { value: 'Опубликовать' },
    Japanese: { value: '公開する' },
    Korean: { value: '공개하기' },
    Arabic: { value: 'إصدار حي' }
  },
  'poll.archive': {
    English: { value: 'Archive' },
    Spanish: { value: 'Archivar' },
    French: { value: 'Archiver' },
    German: { value: 'Archivieren' },
    Chinese: { value: '存档' },
    Italian: { value: 'Archivia' },
    Pidgin: { value: 'Archive' },
    Swahili: { value: 'Hifadhi' },
    Portuguese: { value: 'Arquivar' },
    Russian: { value: 'Архивировать' },
    Japanese: { value: 'アーカイブ' },
    Korean: { value: '보관' },
    Arabic: { value: 'إرشاد' }
  },
  'poll.advertisement': {
    English: { value: 'Advertisement' },
    Spanish: { value: 'Anuncio' },
    French: { value: 'Publicité' },
    German: { value: 'Werbung' },
    Chinese: { value: '广告' },
    Italian: { value: 'Pubblicità' },
    Pidgin: { value: 'Advertisement' },
    Swahili: { value: 'Tangazo' },
    Portuguese: { value: 'Anúncio' },
    Russian: { value: 'Реклама' },
    Japanese: { value: '広告' },
    Korean: { value: '광고' },
    Arabic: { value: 'إعلان' }
  },
  'nav.overview': {
    English: { value: 'Overview' },
    Spanish: { value: 'Resumen' },
    French: { value: 'Aperçu' },
    German: { value: 'Übersicht' },
    Chinese: { value: '概览' },
    Italian: { value: 'Panoramica' },
    Pidgin: { value: 'Overview' },
    Swahili: { value: 'Muhtasari' },
    Portuguese: { value: 'Visão Geral' },
    Russian: { value: 'Обзор' },
    Japanese: { value: '概要' },
    Korean: { value: '개요' },
    Arabic: { value: 'ملخص' }
  },
  'polls.trending': {
    English: { value: 'Trending' },
    Spanish: { value: 'Tendencias' },
    French: { value: 'Tendances' },
    German: { value: 'Trending' },
    Chinese: { value: '热门' },
    Italian: { value: 'In tendenza' },
    Pidgin: { value: 'Trending' },
    Swahili: { value: 'Zinazovuma' },
    Portuguese: { value: 'Em Alta' },
    Russian: { value: 'В тренде' },
    Japanese: { value: 'トレンド' },
    Korean: { value: '인기' },
    Arabic: { value: 'متزايد' }
  },
  'nav.settings': {
    English: { value: 'Settings' },
    Spanish: { value: 'Ajustes' },
    French: { value: 'Paramètres' },
    German: { value: 'Einstellungen' },
    Chinese: { value: '设置' },
    Italian: { value: 'Impostazioni' },
    Pidgin: { value: 'Settings' },
    Swahili: { value: 'Mipangilio' },
    Portuguese: { value: 'Configurações' },
    Russian: { value: 'Настройки' },
    Japanese: { value: '設定' },
    Korean: { value: '설정' },
    Arabic: { value: 'الإعدادات' }
  },
  'home.search.placeholder': {
    English: { value: 'Search polls...' },
    Spanish: { value: 'Buscar encuestas...' },
    French: { value: 'Rechercher des sondages...' },
    German: { value: 'Umfragen suchen...' },
    Chinese: { value: '搜索投票...' },
    Italian: { value: 'Cerca sondaggi...' },
    Pidgin: { value: 'Search polls...' },
    Swahili: { value: 'Tafuta kura...' },
    Portuguese: { value: 'Pesquisar enquetes...' },
    Russian: { value: 'Поиск опросов...' },
    Japanese: { value: '投票を検索...' },
    Korean: { value: '투표 검색...' },
    Arabic: { value: 'بحث عن الاستطلاعات...' }
  },
  'header.home': {
    English: { value: 'Home' },
    Spanish: { value: 'Inicio' },
    French: { value: 'Accueil' },
    German: { value: 'Startseite' },
    Chinese: { value: '首页' },
    Italian: { value: 'Home' },
    Pidgin: { value: 'Home' },
    Swahili: { value: 'Nyumbani' },
    Portuguese: { value: 'Início' },
    Russian: { value: 'Главная' },
    Japanese: { value: 'ホーム' },
    Korean: { value: '홈' },
    Arabic: { value: 'الرئيسية' }
  },
  'header.dashboard': {
    English: { value: 'Dashboard' },
    Spanish: { value: 'Panel' },
    French: { value: 'Tableau de bord' },
    German: { value: 'Dashboard' },
    Chinese: { value: '仪表板' },
    Italian: { value: 'Dashboard' },
    Pidgin: { value: 'Dashboard' },
    Swahili: { value: 'Dashibodi' },
    Portuguese: { value: 'Painel' },
    Russian: { value: 'Панель управления' },
    Japanese: { value: 'ダッシュボード' },
    Korean: { value: '대시보드' },
    Arabic: { value: 'لوحة التحكم' }
  },
  'header.login': {
    English: { value: 'Login' },
    Spanish: { value: 'Iniciar sesión' },
    French: { value: 'Connexion' },
    German: { value: 'Anmelden' },
    Chinese: { value: '登录' },
    Italian: { value: 'Accedi' },
    Pidgin: { value: 'Login' },
    Swahili: { value: 'Ingia' },
    Portuguese: { value: 'Entrar' },
    Russian: { value: 'Войти' },
    Japanese: { value: 'ログイン' },
    Korean: { value: '로그인' },
    Arabic: { value: 'تسجيل الدخول' }
  },
  'home.error.loading': {
    English: { value: 'Error loading polls:' },
    Spanish: { value: 'Error al cargar encuestas:' },
    French: { value: 'Erreur lors du chargement des sondages:' },
    German: { value: 'Fehler beim Laden der Umfragen:' },
    Chinese: { value: '加载投票时出错：' },
    Italian: { value: 'Errore durante il caricamento dei sondaggi:' },
    Pidgin: { value: 'Error for loading polls:' },
    Swahili: { value: 'Hitilafu katika kupakia kura:' },
    Portuguese: { value: 'Erro ao carregar enquetes:' },
    Russian: { value: 'Ошибка при загрузке опросов:' },
    Japanese: { value: '投票の読み込みエラー：' },
    Korean: { value: '투표 로딩 오류:' },
    Arabic: { value: 'خطأ في تحميل الاستطلاعات:' }
  },
  'home.error.tryAgain': {
    English: { value: 'Try Again' },
    Spanish: { value: 'Intentar de nuevo' },
    French: { value: 'Réessayer' },
    German: { value: 'Erneut versuchen' },
    Chinese: { value: '重试' },
    Italian: { value: 'Riprova' },
    Pidgin: { value: 'Try Again' },
    Swahili: { value: 'Jaribu tena' },
    Portuguese: { value: 'Tentar novamente' },
    Russian: { value: 'Попробовать снова' },
    Japanese: { value: '再試行' },
    Korean: { value: '다시 시도' },
    Arabic: { value: 'حاول مرة أخرى' }
  },
  'home.subtitle': {
    English: { value: 'Transforming insights into impact' },
    Spanish: { value: 'Transformando ideas en impacto' },
    French: { value: 'Transformer les idées en impact' },
    German: { value: 'Erkenntnisse in Wirkung verwandeln' },
    Chinese: { value: '将见解转化为影响' },
    Italian: { value: 'Trasformare le idee in impatto' },
    Pidgin: { value: 'Transforming insights into impact' },
    Swahili: { value: 'Kubadilisha maarifa kuwa athari' },
    Portuguese: { value: 'Transformando ideias em impacto' },
    Russian: { value: 'Преобразование идей в воздействие' },
    Japanese: { value: '洞察を影響力に変える' },
    Korean: { value: '통찰력을 영향력으로 전환' },
    Arabic: { value: 'تحويل الإدراكات إلى تأثير' }
  },
  'home.noPolls': {
    English: { value: 'No polls available' },
    Spanish: { value: 'No hay encuestas disponibles' },
    French: { value: 'Aucun sondage disponible' },
    German: { value: 'Keine Umfragen verfügbar' },
    Chinese: { value: '暂无可用投票' },
    Italian: { value: 'Nessun sondaggio disponibile' },
    Pidgin: { value: 'No polls available' },
    Swahili: { value: 'Hakuna kura zinazopatikana' },
    Portuguese: { value: 'Nenhuma enquete disponível' },
    Russian: { value: 'Нет доступных опросов' },
    Japanese: { value: '利用可能な投票はありません' },
    Korean: { value: '사용 가능한 투표가 없습니다' },
    Arabic: { value: 'لا توجد استطلاعات متاحة' }
  },
  'nav.helpUsImprove': {
    English: { value: 'Help Us Improve' },
    Spanish: { value: 'Ayúdanos a mejorar' },
    French: { value: 'Aidez-nous à améliorer' },
    German: { value: 'Hilf uns zu verbessern' },
    Chinese: { value: '帮助我们改进' },
    Italian: { value: 'Aiutaci a migliorare' },
    Pidgin: { value: 'Help Us Improve' },
    Swahili: { value: 'Tusaidie kuboresha' },
    Portuguese: { value: 'Ajude-nos a melhorar' },
    Russian: { value: 'Помогите нам улучшить' },
    Japanese: { value: '改善にご協力ください' },
    Korean: { value: '개선에 도움을 주세요' },
    Arabic: { value: 'مساعدتنا على تحسين' }
  },
  'home.title': {
    English: { value: 'Beyond Polls, More Than Words' },
    Spanish: { value: 'Más Que Palabras, Más Que Encuestas' },
    French: { value: 'Plus Que Des Mots, Plus Que Des Sondages' },
    German: { value: 'Mehr Als Worte, Mehr Als Umfragen' },
    Chinese: { value: '超越言语，超越投票' },
    Italian: { value: 'Più Che Parole, Più Che Sondaggi' },
    Pidgin: { value: 'Beyond Polls, More Than Words' },
    Swahili: { value: 'Zaidi Ya Maneno, Zaidi Ya Kura' },
    Portuguese: { value: 'Mais Que Palavras, Mais Que Enquetes' },
    Russian: { value: 'Больше Чем Слова, Больше Чем Опросы' },
    Japanese: { value: '言葉以上のもの、投票以上のもの' },
    Korean: { value: '단어 이상의 것, 투표 이상의 것' },
    Arabic: { value: 'بعد الاستطلاعات، أكثر مما هو عليه الكلمات' }
  },
  'search.placeholder': {
    English: { value: 'Search polls...' },
    Spanish: { value: 'Buscar encuestas...' },
    French: { value: 'Rechercher des sondages...' },
    German: { value: 'Umfragen suchen...' },
    Chinese: { value: '搜索投票...' },
    Italian: { value: 'Cerca sondaggi...' },
    Pidgin: { value: 'Search polls...' },
    Swahili: { value: 'Tafuta uchaguzi...' },
    Portuguese: { value: 'Pesquisar enquetes...' },
    Russian: { value: 'Поиск опросов...' },
    Japanese: { value: '投票を検索...' },
    Korean: { value: '투표 검색...' },
    Arabic: { value: 'البحث عن استطلاعات...' }
  },
  'search.resultsFor': {
    English: { value: 'Search results for "%{query}"' },
    Spanish: { value: 'Resultados de búsqueda para "%{query}"' },
    French: { value: 'Résultats de recherche pour "%{query}"' },
    German: { value: 'Suchergebnisse für "%{query}"' },
    Chinese: { value: '"%{query}"的搜索结果' },
    Italian: { value: 'Risultati della ricerca per "%{query}"' },
    Pidgin: { value: 'Search results for "%{query}"' },
    Swahili: { value: 'Matokeo ya utafutaji kwa "%{query}"' },
    Portuguese: { value: 'Resultados da pesquisa para "%{query}"' },
    Russian: { value: 'Результаты поиска для "%{query}"' },
    Japanese: { value: '"%{query}"の検索結果' },
    Korean: { value: '"%{query}"에 대한 검색 결과' },
    Arabic: { value: 'نتائج البحث عن "%{query}"' }
  },
  'search.foundResults': {
    English: { value: 'Found %{count} results' },
    Spanish: { value: 'Se encontraron %{count} resultados' },
    French: { value: '%{count} résultats trouvés' },
    German: { value: '%{count} Ergebnisse gefunden' },
    Chinese: { value: '找到%{count}个结果' },
    Italian: { value: 'Trovati %{count} risultati' },
    Pidgin: { value: 'Found %{count} results' },
    Swahili: { value: 'Imepatikana matokeo %{count}' },
    Portuguese: { value: 'Encontrados %{count} resultados' },
    Russian: { value: 'Найдено %{count} результатов' },
    Japanese: { value: '%{count}件の結果が見つかりました' },
    Korean: { value: '%{count}개의 결과를 찾았습니다' },
    Arabic: { value: 'تم العثور على %{count} نتيجة' }
  },
  'search.noResults': {
    English: { value: 'No results found' },
    Spanish: { value: 'No se encontraron resultados' },
    French: { value: 'Aucun résultat trouvé' },
    German: { value: 'Keine Ergebnisse gefunden' },
    Chinese: { value: '未找到结果' },
    Italian: { value: 'Nessun risultato trovato' },
    Pidgin: { value: 'No results found' },
    Swahili: { value: 'Hakuna matokeo yaliyopatikana' },
    Portuguese: { value: 'Nenhum resultado encontrado' },
    Russian: { value: 'Результаты не найдены' },
    Japanese: { value: '結果が見つかりませんでした' },
    Korean: { value: '검색 결과가 없습니다' },
    Arabic: { value: 'لم يتم العثور على نتائج' }
  },
  'pagination.previous': {
    English: { value: 'Previous' },
    Spanish: { value: 'Anterior' },
    French: { value: 'Précédent' },
    German: { value: 'Zurück' },
    Chinese: { value: '上一页' },
    Italian: { value: 'Precedente' },
    Pidgin: { value: 'Previous' },
    Swahili: { value: 'Iliyopita' },
    Portuguese: { value: 'Anterior' },
    Russian: { value: 'Назад' },
    Japanese: { value: '前へ' },
    Korean: { value: '이전' },
    Arabic: { value: 'السابق' }
  },
  'pagination.next': {
    English: { value: 'Next' },
    Spanish: { value: 'Siguiente' },
    French: { value: 'Suivant' },
    German: { value: 'Weiter' },
    Chinese: { value: '下一页' },
    Italian: { value: 'Successivo' },
    Pidgin: { value: 'Next' },
    Swahili: { value: 'Ifuatayo' },
    Portuguese: { value: 'Próximo' },
    Russian: { value: 'Далее' },
    Japanese: { value: '次へ' },
    Korean: { value: '다음' },
    Arabic: { value: 'التالي' }
  },
  'pagination.pageInfo': {
    English: { value: 'Page %{current} of %{total}' },
    Spanish: { value: 'Página %{current} de %{total}' },
    French: { value: 'Page %{current} sur %{total}' },
    German: { value: 'Seite %{current} von %{total}' },
    Chinese: { value: '第 %{current} 页，共 %{total} 页' },
    Italian: { value: 'Pagina %{current} di %{total}' },
    Pidgin: { value: 'Page %{current} of %{total}' },
    Swahili: { value: 'Ukurasa %{current} kati ya %{total}' },
    Portuguese: { value: 'Página %{current} de %{total}' },
    Russian: { value: 'Страница %{current} из %{total}' },
    Japanese: { value: '%{current} / %{total} ページ' },
    Korean: { value: '%{current} / %{total} 페이지' },
    Arabic: { value: 'صفحة %{current} من %{total}' }
  },
  'header.profile': {
    English: { value: 'Profile' },
    Spanish: { value: 'Perfil' },
    French: { value: 'Profil' },
    German: { value: 'Profil' },
    Chinese: { value: '个人资料' },
    Italian: { value: 'Profilo' },
    Pidgin: { value: 'Profile' },
    Swahili: { value: 'Wasifu' },
    Portuguese: { value: 'Perfil' },
    Russian: { value: 'Профиль' },
    Japanese: { value: 'プロフィール' },
    Korean: { value: '프로필' },
    Arabic: { value: 'الملف الشخصي' }
  },
  'header.logout': {
    English: { value: 'Logout' },
    Spanish: { value: 'Cerrar sesión' },
    French: { value: 'Déconnexion' },
    German: { value: 'Abmelden' },
    Chinese: { value: '退出登录' },
    Italian: { value: 'Esci' },
    Pidgin: { value: 'Logout' },
    Swahili: { value: 'Toka' },
    Portuguese: { value: 'Sair' },
    Russian: { value: 'Выйти' },
    Japanese: { value: 'ログアウト' },
    Korean: { value: '로그아웃' },
    Arabic: { value: 'تسجيل الخروج' }
  },
  'poll.create': {
    English: { value: 'Create Poll' },
    Spanish: { value: 'Crear encuesta' },
    French: { value: 'Créer un sondage' },
    German: { value: 'Umfrage erstellen' },
    Chinese: { value: '创建投票' },
    Italian: { value: 'Crea sondaggio' },
    Pidgin: { value: 'Create Poll' },
    Swahili: { value: 'Unda Kura' },
    Portuguese: { value: 'Criar enquete' },
    Russian: { value: 'Создать опрос' },
    Japanese: { value: '投票を作成' },
    Korean: { value: '투표 만들기' },
    Arabic: { value: 'إنشاء استطلاع' }
  },
  'navigation.dashboard': {
    English: { value: 'Dashboard' },
    Spanish: { value: 'Panel' },
    French: { value: 'Tableau de bord' },
    German: { value: 'Dashboard' },
    Chinese: { value: '仪表板' },
    Italian: { value: 'Dashboard' },
    Pidgin: { value: 'Dashboard' },
    Swahili: { value: 'Dashibodi' },
    Portuguese: { value: 'Painel' },
    Russian: { value: 'Панель управления' },
    Japanese: { value: 'ダッシュボード' },
    Korean: { value: '대시보드' },
    Arabic: { value: 'لوحة التحكم' }
  },
  'navigation.createPoll': {
    English: { value: 'Create Poll' },
    Spanish: { value: 'Crear encuesta' },
    French: { value: 'Créer un sondage' },
    German: { value: 'Umfrage erstellen' },
    Chinese: { value: '创建投票' },
    Italian: { value: 'Crea sondaggio' },
    Pidgin: { value: 'Create Poll' },
    Swahili: { value: 'Unda Kura' },
    Portuguese: { value: 'Criar enquete' },
    Russian: { value: 'Создать опрос' },
    Japanese: { value: '投票を作成' },
    Korean: { value: '투표 만들기' },
    Arabic: { value: 'إنشاء استطلاع' }
  },
  'navigation.myPolls': {
    English: { value: 'My Polls' },
    Spanish: { value: 'Mis encuestas' },
    French: { value: 'Mes sondages' },
    German: { value: 'Meine Umfragen' },
    Chinese: { value: '我的投票' },
    Italian: { value: 'I miei sondaggi' },
    Pidgin: { value: 'My Polls' },
    Swahili: { value: 'Mimi kura' },
    Portuguese: { value: 'Minhas enquetes' },
    Russian: { value: 'Мои опросы' },
    Japanese: { value: '私の投票' },
    Korean: { value: '내 투표' },
    Arabic: { value: 'إستطلاعاتي' }
  },
  'navigation.analytics': {
    English: { value: 'Analytics' },
    Spanish: { value: 'Analíticas' },
    French: { value: 'Analytique' },
    German: { value: 'Analytik' },
    Chinese: { value: '分析' },
    Italian: { value: 'Analisi' },
    Pidgin: { value: 'Analytics' },
    Swahili: { value: 'Uchambuzi' },
    Portuguese: { value: 'Análises' },
    Russian: { value: 'Аналитика' },
    Japanese: { value: '分析' },
    Korean: { value: '분석' },
    Arabic: { value: 'تحليل' }
  },
  'navigation.settings': {
    English: { value: 'Settings' },
    Spanish: { value: 'Ajustes' },
    French: { value: 'Paramètres' },
    German: { value: 'Einstellungen' },
    Chinese: { value: '设置' },
    Italian: { value: 'Impostazioni' },
    Pidgin: { value: 'Settings' },
    Swahili: { value: 'Mipangilio' },
    Portuguese: { value: 'Configurações' },
    Russian: { value: 'Настройки' },
    Japanese: { value: '設定' },
    Korean: { value: '설정' },
    Arabic: { value: 'الإعدادات' }
  },
  'auth.session.mobile.exists': {
    English: { value: 'You are already logged in on another mobile device. Please log out from the other device first.' },
    Spanish: { value: 'Ya has iniciado sesión en otro dispositivo móvil. Por favor, cierra sesión del otro dispositivo primero.' },
    French: { value: 'Vous êtes déjà connecté sur un autre appareil mobile. Veuillez d\'abord vous déconnecter de l\'autre appareil.' },
    German: { value: 'Sie sind bereits auf einem anderen Mobilgerät angemeldet. Bitte melden Sie sich zuerst vom anderen Gerät ab.' },
    Chinese: { value: '您已在其他移动设备上登录。请先从其他设备退出登录。' },
    Italian: { value: 'Sei già connesso su un altro dispositivo mobile. Per favore disconnettiti prima dall\'altro dispositivo.' },
    Pidgin: { value: 'You are already logged in on another mobile device. Please log out from the other device first.' },
    Swahili: { value: 'Umeingia tayari kwenye kifaa kingine cha rununu. Tafadhali ondoka kutoka kwenye kifaa kingine kwanza.' },
    Portuguese: { value: 'Você já está logado em outro dispositivo móvel. Por favor, faça logout do outro dispositivo primeiro.' },
    Russian: { value: 'Вы уже вошли в систему на другом мобильном устройстве. Пожалуйста, сначала выйдите из другого устройства.' },
    Japanese: { value: '他のモバイルデバイスで既にログインしています。他のデバイスから先にログアウトしてください。' },
    Korean: { value: '다른 모바일 기기에서 이미 로그인되어 있습니다. 다른 기기에서 먼저 로그아웃해 주세요.' },
    Arabic: { value: 'أنت مسجل الدخول بالفعل على جهاز محمول آخر. يرجى تسجيل الخروج من الجهاز الآخر أولاً.' },
    Hindi: { value: 'आप पहले से ही किसी अन्य मोबाइल डिवाइस पर लॉग इन हैं। कृपया पहले अन्य डिवाइस से लॉग आउट करें।' }
  },
  'auth.session.web.exists': {
    English: { value: 'You are already logged in on another web browser. Please log out from the other browser first.' },
    Spanish: { value: 'Ya has iniciado sesión en otro navegador web. Por favor, cierra sesión del otro navegador primero.' },
    French: { value: 'Vous êtes déjà connecté sur un autre navigateur web. Veuillez d\'abord vous déconnecter de l\'autre navigateur.' },
    German: { value: 'Sie sind bereits in einem anderen Webbrowser angemeldet. Bitte melden Sie sich zuerst vom anderen Browser ab.' },
    Chinese: { value: '您已在其他网络浏览器上登录。请先从其他浏览器退出登录。' },
    Italian: { value: 'Sei già connesso su un altro browser web. Per favore disconnettiti prima dall\'altro browser.' },
    Pidgin: { value: 'You are already logged in on another web browser. Please log out from the other browser first.' },
    Swahili: { value: 'Umeingia tayari kwenye kivinjari kingine cha mtandao. Tafadhali ondoka kutoka kwenye kivinjari kingine kwanza.' },
    Portuguese: { value: 'Você já está logado em outro navegador web. Por favor, faça logout do outro navegador primeiro.' },
    Russian: { value: 'Вы уже вошли в систему в другом веб-браузере. Пожалуйста, сначала выйдите из другого браузера.' },
    Japanese: { value: '他のウェブブラウザで既にログインしています。他のブラウザから先にログアウトしてください。' },
    Korean: { value: '다른 웹 브라우저에서 이미 로그인되어 있습니다. 다른 브라우저에서 먼저 로그아웃해 주세요.' },
    Arabic: { value: 'أنت مسجل الدخول بالفعل على متصفح ويب آخر. يرجى تسجيل الخروج من المتصفح الآخر أولاً.' },
    Hindi: { value: 'आप पहले से ही किसी अन्य वेब ब्राउज़र पर लॉग इन हैं। कृपया पहले अन्य ब्राउज़र से लॉग आउट करें।' }
  },
  'poll.anonymous': {
    English: { value: 'Anonymous' },
    Spanish: { value: 'Anónimo' },
    French: { value: 'Anonyme' },
    German: { value: 'Anonym' },
    Chinese: { value: '匿名' },
    Italian: { value: 'Anonimo' },
    Pidgin: { value: 'Anonymous' },
    Swahili: { value: 'Bila jina' },
    Portuguese: { value: 'Anônimo' },
    Russian: { value: 'Анонимный' },
    Japanese: { value: '匿名' },
    Korean: { value: '익명' },
    Arabic: { value: 'غير معروف' },
    Hindi: { value: 'अनाम' }
  },
  'poll.{id}.title': {
    English: { value: 'Poll Title' },
    Spanish: { value: 'Título de la encuesta' },
    French: { value: 'Titre du sondage' },
    German: { value: 'Umfrage Titel' },
    Chinese: { value: '投票标题' },
    Italian: { value: 'Titolo della domanda' },
    Pidgin: { value: 'Poll Title' },
    Swahili: { value: 'Jina la kura' },
    Portuguese: { value: 'Título da Enquete' },
    Russian: { value: 'Название опроса' },
    Japanese: { value: '投票タイトル' },
    Korean: { value: '투표 제목' },
    Arabic: { value: 'عنوان الاستطلاع' }
  },
  'poll.{id}.description': {
    English: { value: 'Poll Description' },
    Spanish: { value: 'Descripción de la encuesta' },
    French: { value: 'Description du sondage' },
    German: { value: 'Umfrage Beschreibung' },
    Chinese: { value: '投票描述' },
    Italian: { value: 'Descrizione della domanda' },
    Pidgin: { value: 'Poll Description' },
    Swahili: { value: 'Maelezo ya kura' },
    Portuguese: { value: 'Descrição da Enquete' },
    Russian: { value: 'Описание опроса' },
    Japanese: { value: '投票説明' },
    Korean: { value: '투표 설명' },
    Arabic: { value: 'وصف الاستطلاع' }
  },
  'common.unknown': {
    English: { value: 'Unknown' },
    Spanish: { value: 'Desconocido' },
    French: { value: 'Inconnu' },
    German: { value: 'Unbekannt' },
    Chinese: { value: '未知' },
    Italian: { value: 'Sconosciuto' },
    Pidgin: { value: 'Unknown' },
    Swahili: { value: 'Haijulikani' },
    Portuguese: { value: 'Desconhecido' },
    Russian: { value: 'Неизвестно' },
    Japanese: { value: '不明' },
    Korean: { value: '알 수 없음' },
    Arabic: { value: 'غير معروف' },
    Hindi: { value: 'अज्ञात' }
  },
  'poll.totalVotes': {
    English: { value: 'Total votes: {{count}}' },
    Spanish: { value: 'Total de votos: {{count}}' },
    French: { value: 'Total des votes: {{count}}' },
    German: { value: 'Gesamtstimmen: {{count}}' },
    Chinese: { value: '总票数：{{count}}' },
    Japanese: { value: '総投票数：{{count}}' },
    Korean: { value: '총 투표수: {{count}}' },
    Russian: { value: 'Всего голосов: {{count}}' },
    Arabic: { value: 'إجمالي الأصوات: {{count}}' },
    Hindi: { value: 'कुल वोट: {{count}}' }
  },
  'notifications.welcome': {
    English: { value: '🎉 Welcome to TruDat! Your email has been successfully verified. Complete your profile, verify your phone number, and start creating amazing polls to engage with your community!' },
    Spanish: { value: '🎉 ¡Bienvenido a TruDat! Su correo electrónico ha sido verificado exitosamente. Complete su perfil, verifique su número de teléfono y comience a crear encuestas increíbles para interactuar con su comunidad!' },
    French: { value: '🎉 Bienvenue sur TruDat ! Votre e-mail a été vérifié avec succès. Complétez votre profil, vérifiez votre numéro de téléphone et commencez à créer des sondages incroyables pour interagir avec votre communauté !' },
    German: { value: '🎉 Willkommen bei TruDat! Ihre E-Mail wurde erfolgreich bestätigt. Vervollständigen Sie Ihr Profil, überprüfen Sie Ihre Telefonnummer und beginnen Sie mit der Erstellung großartiger Umfragen, um mit Ihrer Community zu interagieren!' },
    Chinese: { value: '🎉 欢迎来到TruDat！您的电子邮件已成功验证。请完成您的个人资料，验证您的手机号码，并开始创建令人惊叹的投票，与您的社区互动！' },
    Italian: { value: '🎉 Benvenuto su TruDat! La tua email è stata verificata con successo. Completa il tuo profilo, verifica il tuo numero di telefono e inizia a creare sondaggi incredibili per interagire con la tua comunità!' },
    Pidgin: { value: '🎉 Welcome to TruDat! Your email has been successfully verified. Complete your profile, verify your phone number, and start creating amazing polls to engage with your community!' },
    Swahili: { value: '�� Karibu Tena TruDat! Baraka kwa ajabu kwa baraka yako. Kumbuka namba yako ya simu, na kuanza kuunda sondages kubwa kutoka kwa kifungo cha familia!' },
    Portuguese: { value: '🎉 Bem-vindo ao TruDat! Seu e-mail foi verificado com sucesso. Complete seu perfil, verifique seu número de telefone e comece a criar sondagens incríveis para interagir com sua comunidade!' },
    Russian: { value: '🎉 Добро пожаловать в TruDat! Ваш электронный адрес был успешно подтвержден. Завершите свой профиль, подтвердите свой номер телефона и начните создавать удивительные опросы, чтобы взаимодействовать с вашей сообществом!' },
    Japanese: { value: '🎉 TruDatへようこそ！メールアドレスが正常に確認されました。プロフィールを完成させ、電話番号を確認し、コミュニティとのインタラクションを始めましょう！' },
    Korean: { value: '🎉 TruDat에 오신 것을 환영합니다! 이메일이 성공적으로 확인되었습니다. 프로필을 완성하고 전화번호를 확인하고 커뮤니티와의 상호작용을 시작하세요!' },
    Arabic: { value: '🎉 مرحبًا بك في TruDat! تم التحقق بنجاح من عنوان بريدك الإلكتروني. أكمل ملفك الشخصي، تأكد رقم هاتفك، وابدأ إنشاء استطلاعات مذهلة لتتفاعل مع مجتمعك!' }
  },
  'notifications.noNotifications': {
    English: { value: 'No notifications' },
    Spanish: { value: 'No hay notificaciones' },
    French: { value: 'Aucune notification' },
    German: { value: 'Keine Benachrichtigungen' },
    Chinese: { value: '没有通知' },
    Italian: { value: 'Nessuna notifica' },
    Pidgin: { value: 'No notifications' },
    Swahili: { value: 'Hakuna maoni' },
    Portuguese: { value: 'Nenhuma notificação' },
    Russian: { value: 'Нет уведомлений' },
    Japanese: { value: '通知がありません' },
    Korean: { value: '알림이 없습니다' },
    Arabic: { value: 'لا توجد إشعارات' }
  },
  'notifications.markAllAsRead': {
    English: { value: 'Mark all as read' },
    Spanish: { value: 'Marcar todo como leído' },
    French: { value: 'Marquer tout comme lu' },
    German: { value: 'Alles als gelesen markieren' },
    Chinese: { value: '全部标记为已读' },
    Italian: { value: 'Segna tutto come letto' },
    Pidgin: { value: 'Mark all as read' },
    Swahili: { value: 'Mark all as read' },
    Portuguese: { value: 'Marcar tudo como lido' },
    Russian: { value: 'Отметить все как прочитанное' },
    Japanese: { value: 'すべてを既読にする' },
    Korean: { value: '모든 것을 읽음으로 표시' },
    Arabic: { value: 'تصنيف الكل كمقروء' }
  },
  'notifications.markAsRead': {
    English: { value: 'Mark as read' },
    Spanish: { value: 'Marcar como leído' },
    French: { value: 'Marquer comme lu' },
    German: { value: 'Als gelesen markieren' },
    Chinese: { value: '标记为已读' },
    Italian: { value: 'Segna come letto' },
    Pidgin: { value: 'Mark as read' },
    Swahili: { value: 'Mark as read' },
    Portuguese: { value: 'Marcar como lido' },
    Russian: { value: 'Отметить как прочитанное' },
    Japanese: { value: '既読にする' },
    Korean: { value: '읽음으로 표시' },
    Arabic: { value: 'تصنيف كمقروء' }
  },
  'notifications.delete': {
    English: { value: 'Delete' },
    Spanish: { value: 'Eliminar' },
    French: { value: 'Supprimer' },
    German: { value: 'Löschen' },
    Chinese: { value: '删除' },
    Italian: { value: 'Elimina' },
    Pidgin: { value: 'Delete' },
    Swahili: { value: 'Futa' },
    Portuguese: { value: 'Excluir' },
    Russian: { value: 'Удалить' },
    Japanese: { value: '削除' },
    Korean: { value: '삭제' },
    Arabic: { value: 'حذف' }
  },
  'notifications.save': {
    English: { value: 'Save' },
    Spanish: { value: 'Guardar' },
    French: { value: 'Enregistrer' },
    German: { value: 'Speichern' },
    Chinese: { value: '保存' },
    Italian: { value: 'Salvare' },
    Pidgin: { value: 'Save' },
    Swahili: { value: 'Sasisha' },
    Portuguese: { value: 'Salvar' },
    Russian: { value: 'Сохранить' },
    Japanese: { value: '保存' },
    Korean: { value: '저장' },
    Arabic: { value: 'حفظ' }
  },
  'notifications.unsave': {
    English: { value: 'Remove from saved' },
    Spanish: { value: 'Eliminar de guardados' },
    French: { value: 'Supprimer des sauvegardés' },
    German: { value: 'Entfernen von gespeicherten' },
    Chinese: { value: '从已保存中移除' },
    Italian: { value: 'Rimuovere da salvati' },
    Pidgin: { value: 'Remove from saved' },
    Swahili: { value: 'Futa' },
    Portuguese: { value: 'Remover dos salvos' },
    Russian: { value: 'Удалить из сохраненных' },
    Japanese: { value: '保存から削除' },
    Korean: { value: '저장에서 제거' },
    Arabic: { value: 'حذف من المحفوظ' }
  },
  'notifications.filter.all': {
    English: { value: 'All' },
    Spanish: { value: 'Todas' },
    French: { value: 'Toutes' },
    German: { value: 'Alle' },
    Chinese: { value: '全部' },
    Italian: { value: 'Tutte' },
    Pidgin: { value: 'All' },
    Swahili: { value: 'Wote' },
    Portuguese: { value: 'Todas' },
    Russian: { value: 'Все' },
    Japanese: { value: 'すべて' },
    Korean: { value: '모든' },
    Arabic: { value: 'كل' }
  },
  'notifications.filter.unread': {
    English: { value: 'Unread' },
    Spanish: { value: 'No leídos' },
    French: { value: 'Non lus' },
    German: { value: 'Nicht gelesen' },
    Chinese: { value: '未读' },
    Italian: { value: 'Non letti' },
    Pidgin: { value: 'Unread' },
    Swahili: { value: 'Hakuna kura' },
    Portuguese: { value: 'Não lidos' },
    Russian: { value: 'Непрочитанные' },
    Japanese: { value: '未読' },
    Korean: { value: '읽지 않은' },
    Arabic: { value: 'غير مقروء' }
  },
  'notifications.filter.saved': {
    English: { value: 'Saved' },
    Spanish: { value: 'Guardados' },
    French: { value: 'Sauvegardés' },
    German: { value: 'Gespeichert' },
    Chinese: { value: '已保存' },
    Italian: { value: 'Salvati' },
    Pidgin: { value: 'Saved' },
    Swahili: { value: 'Imepatikana' },
    Portuguese: { value: 'Salvos' },
    Russian: { value: 'Сохраненные' },
    Japanese: { value: '保存済み' },
    Korean: { value: '저장됨' },
    Arabic: { value: 'محفوظ' }
  },
  'notifications.title': {
    English: { value: 'Notifications' },
    Spanish: { value: 'Notificaciones' },
    French: { value: 'Notifications' },
    German: { value: 'Benachrichtigungen' },
    Chinese: { value: '通知' },
    Italian: { value: 'Notifiche' },
    Pidgin: { value: 'Notifications' },
    Swahili: { value: 'Maoni' },
    Portuguese: { value: 'Notificações' },
    Russian: { value: 'Уведомления' },
    Japanese: { value: '通知' },
    Korean: { value: '알림' },
    Arabic: { value: 'إشعارات' }
  },
  'notifications.unreadCount': {
    English: { value: 'You have {count} unread notification{plural}' },
    Spanish: { value: 'Tienes {count} notificación no leída{plural}' },
    French: { value: 'Vous avez {count} notification non lue{plural}' },
    German: { value: 'Sie haben {count} ungelesene Benachrichtigung{plural}' },
    Chinese: { value: '您有 {count} 未读通知{plural}' },
    Italian: { value: 'Hai {count} notifica non letta{plural}' },
    Pidgin: { value: 'You have {count} unread notification{plural}' },
    Swahili: { value: 'Una {count} maoni hakupatikana' },
    Portuguese: { value: 'Você tem {count} notificação não lida{plural}' },
    Russian: { value: 'У вас {count} непрочитанное уведомление{plural}' },
    Japanese: { value: 'あなたには {count} 未読通知があります{plural}' },
    Korean: { value: '당신에게는 {count} 읽지 않은 알림이 있습니다{plural}' },
    Arabic: { value: 'لديك {count} إشعار غير مقروء{plural}' }
  },
  'notifications.birthday.title': {
    English: { value: 'Happy Birthday!' },
    Spanish: { value: '¡Feliz Cumpleaños!' },
    French: { value: 'Joyeux Anniversaire !' },
    German: { value: 'Alles Gute zum Geburtstag!' },
    Chinese: { value: '生日快乐！' },
    Italian: { value: 'Buon Compleanno!' },
    Pidgin: { value: 'Happy Birthday!' },
    Swahili: { value: 'Furaha ya Kuzaliwa!' },
    Portuguese: { value: 'Feliz Aniversário!' },
    Russian: { value: 'С Днем Рождения!' },
    Japanese: { value: 'お誕生日おめでとう！' },
    Korean: { value: '생일 축하합니다!' },
    Arabic: { value: 'عيد ميلاد سعيد!' }
  },
  'notifications.birthday.message': {
    English: { value: 'Happy Birthday {userName}!' },
    Spanish: { value: '¡Feliz Cumpleaños {userName}!' },
    French: { value: 'Joyeux Anniversaire {userName} !' },
    German: { value: 'Alles Gute zum Geburtstag {userName}!' },
    Chinese: { value: '生日快乐 {userName}！' },
    Italian: { value: 'Buon Compleanno {userName}!' },
    Pidgin: { value: 'Happy Birthday {userName}!' },
    Swahili: { value: 'Furaha ya Kuzaliwa {userName}!' },
    Portuguese: { value: 'Feliz Aniversário {userName}!' },
    Russian: { value: 'С Днем Рождения {userName}!' },
    Japanese: { value: 'お誕生日おめでとう {userName}！' },
    Korean: { value: '생일 축하합니다 {userName}!' },
    Arabic: { value: 'عيد ميلاد سعيد {userName}!' }
  },
  'notifications.birthday.signature': {
    English: { value: 'TruDat' },
    Spanish: { value: 'TruDat' },
    French: { value: 'TruDat' },
    German: { value: 'TruDat' },
    Chinese: { value: 'TruDat' },
    Italian: { value: 'TruDat' },
    Pidgin: { value: 'TruDat' },
    Swahili: { value: 'TruDat' },
    Portuguese: { value: 'TruDat' },
    Russian: { value: 'TruDat' },
    Japanese: { value: 'TruDat' },
    Korean: { value: 'TruDat' },
    Arabic: { value: 'TruDat' }
  },
  // About Us page translations
  'aboutUs.title': {
    English: { value: 'About Us' },
    Spanish: { value: 'Acerca de Nosotros' },
    French: { value: 'À Propos de Nous' },
    German: { value: 'Über Uns' },
    Chinese: { value: '关于我们' },
    Italian: { value: 'Chi Siamo' },
    Pidgin: { value: 'About Us' },
    Swahili: { value: 'Kuhusu Sisi' },
    Portuguese: { value: 'Sobre Nós' },
    Russian: { value: 'О Нас' },
    Japanese: { value: '私たちについて' },
    Korean: { value: '회사 소개' },
    Arabic: { value: 'من نحن' }
  },
  'aboutUs.description': {
    English: { value: 'Learn more about TruDat' },
    Spanish: { value: 'Conoce más sobre TruDat' },
    French: { value: 'En savoir plus sur TruDat' },
    German: { value: 'Erfahren Sie mehr über TruDat' },
    Chinese: { value: '了解更多关于TruDat' },
    Italian: { value: 'Scopri di più su TruDat' },
    Pidgin: { value: 'Learn more about TruDat' },
    Swahili: { value: 'Jifunze zaidi kuhusu TruDat' },
    Portuguese: { value: 'Saiba mais sobre TruDat' },
    Russian: { value: 'Узнайте больше о TruDat' },
    Japanese: { value: 'TruDatについて詳しく' },
    Korean: { value: 'TruDat에 대해 자세히 알아보기' },
    Arabic: { value: 'تعرف على المزيد حول TruDat' }
  },
  'aboutUs.whatIsTruDat.title': {
    English: { value: 'What is TruDat?' },
    Spanish: { value: '¿Qué es TruDat?' },
    French: { value: 'Qu\'est-ce que TruDat?' },
    German: { value: 'Was ist TruDat?' },
    Chinese: { value: '什么是TruDat？' },
    Italian: { value: 'Cos\'è TruDat?' },
    Pidgin: { value: 'What is TruDat?' },
    Swahili: { value: 'TruDat ni nini?' },
    Portuguese: { value: 'O que é TruDat?' },
    Russian: { value: 'Что такое TruDat?' },
    Japanese: { value: 'TruDatとは？' },
    Korean: { value: 'TruDat란 무엇인가요?' },
    Arabic: { value: 'ما هو TruDat؟' }
  },
  'aboutUs.truDatMeaning.title': {
    English: { value: 'Tru Dat' },
    Spanish: { value: 'Tru Dat' },
    French: { value: 'Tru Dat' },
    German: { value: 'Tru Dat' },
    Chinese: { value: 'Tru Dat' },
    Italian: { value: 'Tru Dat' },
    Pidgin: { value: 'Tru Dat' },
    Swahili: { value: 'Tru Dat' },
    Portuguese: { value: 'Tru Dat' },
    Russian: { value: 'Tru Dat' },
    Japanese: { value: 'Tru Dat' },
    Korean: { value: 'Tru Dat' },
    Arabic: { value: 'Tru Dat' }
  },
  'aboutUs.truDatMeaning.content': {
    English: { value: 'A Jamaican Patois expression meaning "that\'s true" - representing our commitment to authenticity and truth in community voices.' },
    Spanish: { value: 'Una expresión jamaicana que significa "eso es verdad" - representando nuestro compromiso con la autenticidad y la verdad en las voces de la comunidad.' },
    French: { value: 'Une expression jamaïcaine signifiant "c\'est vrai" - représentant notre engagement envers l\'authenticité et la vérité dans les voix de la communauté.' },
    German: { value: 'Ein jamaikanischer Ausdruck, der "das ist wahr" bedeutet - repräsentiert unser Engagement für Authentizität und Wahrheit in den Stimmen der Gemeinschaft.' },
    Chinese: { value: '牙买加方言表达，意为"这是真的" - 代表我们对社区声音真实性和真理的承诺。' },
    Italian: { value: 'Un\'espressione giamaicana che significa "è vero" - rappresenta il nostro impegno per l\'autenticità e la verità nelle voci della comunità.' },
    Pidgin: { value: 'A Jamaican Patois expression meaning "that\'s true" - representing our commitment to authenticity and truth in community voices.' },
    Swahili: { value: 'Usemi wa Kijamaika unaomaanisha "hilo ni kweli" - kuwakilisha ahadi yetu ya uhalisi na ukweli katika sauti za jamii.' },
    Portuguese: { value: 'Uma expressão jamaicana que significa "isso é verdade" - representando nosso compromisso com a autenticidade e a verdade nas vozes da comunidade.' },
    Russian: { value: 'Ямайское выражение, означающее "это правда" - представляет нашу приверженность аутентичности и правде в голосах сообщества.' },
    Japanese: { value: '「それは本当だ」を意味するジャマイカの表現 - コミュニティの声における真実性と真実への私たちの取り組みを表しています。' },
    Korean: { value: '"그것은 사실이다"를 의미하는 자메이카 표현 - 커뮤니티의 목소리에서 진정성과 진실에 대한 우리의 약속을 나타냅니다.' },
    Arabic: { value: 'تعبير جامايكي يعني "هذا صحيح" - يمثل التزامنا بالأصالة والحقيقة في أصوات المجتمع.' }
  },
  'aboutUs.trueData.title': {
    English: { value: 'True Data' },
    Spanish: { value: 'Datos Verdaderos' },
    French: { value: 'Vraies Données' },
    German: { value: 'Wahre Daten' },
    Chinese: { value: '真实数据' },
    Italian: { value: 'Dati Veri' },
    Pidgin: { value: 'True Data' },
    Swahili: { value: 'Data ya Kweli' },
    Portuguese: { value: 'Dados Verdadeiros' },
    Russian: { value: 'Правдивые Данные' },
    Japanese: { value: '真のデータ' },
    Korean: { value: '진실한 데이터' },
    Arabic: { value: 'البيانات الحقيقية' }
  },
  'aboutUs.trueData.content': {
    English: { value: 'Derived from "true data" - reflecting our dedication to providing accurate, verified information from real people.' },
    Spanish: { value: 'Derivado de "datos verdaderos" - reflejando nuestra dedicación a proporcionar información precisa y verificada de personas reales.' },
    French: { value: 'Dérivé de "vraies données" - reflétant notre dévouement à fournir des informations précises et vérifiées de vraies personnes.' },
    German: { value: 'Abgeleitet von "wahren Daten" - spiegelt unsere Hingabe wider, genaue, verifizierte Informationen von echten Menschen zu liefern.' },
    Chinese: { value: '源自"真实数据" - 反映我们致力于提供来自真实人群的准确、经过验证的信息。' },
    Italian: { value: 'Derivato da "dati veri" - riflette la nostra dedizione nel fornire informazioni accurate e verificate da persone reali.' },
    Pidgin: { value: 'Derived from "true data" - reflecting our dedication to providing accurate, verified information from real people.' },
    Swahili: { value: 'Inatokana na "data ya kweli" - ikionyesha ujitoleo wetu wa kutoa habari sahihi, iliyothibitishwa kutoka kwa watu wa kweli.' },
    Portuguese: { value: 'Derivado de "dados verdadeiros" - refletindo nossa dedicação em fornecer informações precisas e verificadas de pessoas reais.' },
    Russian: { value: 'Происходит от "правдивых данных" - отражает нашу преданность предоставлению точной, проверенной информации от реальных людей.' },
    Japanese: { value: '「真のデータ」に由来 - 実際の人々からの正確で検証された情報を提供することへの私たちの献身を反映しています。' },
    Korean: { value: '"진실한 데이터"에서 유래 - 실제 사람들로부터 정확하고 검증된 정보를 제공하는 것에 대한 우리의 헌신을 반영합니다.' },
    Arabic: { value: 'مشتق من "البيانات الحقيقية" - يعكس تفانينا في توفير معلومات دقيقة ومتحقق منها من أشخاص حقيقيين.' }
  },
  'aboutUs.mission.title': {
    English: { value: 'Our Mission' },
    Spanish: { value: 'Nuestra Misión' },
    French: { value: 'Notre Mission' },
    German: { value: 'Unsere Mission' },
    Chinese: { value: '我们的使命' },
    Italian: { value: 'La Nostra Missione' },
    Pidgin: { value: 'Our Mission' },
    Swahili: { value: 'Dhamira Yetu' },
    Portuguese: { value: 'Nossa Missão' },
    Russian: { value: 'Наша Миссия' },
    Japanese: { value: '私たちの使命' },
    Korean: { value: '우리의 사명' },
    Arabic: { value: 'مهمتنا' }
  },
  'aboutUs.mission.content': {
    English: { value: 'At TruDat, we believe in the power of collective voices. Our platform is built to give people a voice, whether it\'s for organizing protests, conducting surveys, or simply understanding community sentiment. We empower individuals and organizations to make data-driven decisions based on real, verified feedback from their communities.' },
    Spanish: { value: 'En TruDat, creemos en el poder de las voces colectivas. Nuestra plataforma está construida para dar voz a las personas, ya sea para organizar protestas, realizar encuestas, o simplemente entender el sentimiento de la comunidad. Empoderamos a individuos y organizaciones para tomar decisiones basadas en datos basadas en retroalimentación real y verificada de sus comunidades.' },
    French: { value: 'Chez TruDat, nous croyons au pouvoir des voix collectives. Notre plateforme est construite pour donner une voix aux gens, que ce soit pour organiser des protestations, mener des sondages, ou simplement comprendre le sentiment de la communauté. Nous donnons aux individus et aux organisations les moyens de prendre des décisions basées sur les données basées sur des commentaires réels et vérifiés de leurs communautés.' },
    German: { value: 'Bei TruDat glauben wir an die Kraft kollektiver Stimmen. Unsere Plattform ist darauf ausgerichtet, Menschen eine Stimme zu geben, sei es für die Organisation von Protesten, die Durchführung von Umfragen oder einfach das Verständnis des Gemeinschaftsgefühls. Wir befähigen Einzelpersonen und Organisationen, datengestützte Entscheidungen auf der Grundlage echter, verifizierter Rückmeldungen aus ihren Gemeinschaften zu treffen.' },
    Chinese: { value: '在TruDat，我们相信集体声音的力量。我们的平台旨在为人们提供发声的机会，无论是组织抗议、进行调查，还是简单地了解社区情绪。我们使个人和组织能够基于来自其社区的真实、经过验证的反馈做出数据驱动的决策。' },
    Italian: { value: 'In TruDat, crediamo nel potere delle voci collettive. La nostra piattaforma è costruita per dare voce alle persone, sia per organizzare proteste, condurre sondaggi, o semplicemente capire il sentimento della comunità. Diamo potere a individui e organizzazioni per prendere decisioni basate sui dati basate su feedback reale e verificato dalle loro comunità.' },
    Pidgin: { value: 'At TruDat, we believe in the power of collective voices. Our platform is built to give people a voice, whether it\'s for organizing protests, conducting surveys, or simply understanding community sentiment. We empower individuals and organizations to make data-driven decisions based on real, verified feedback from their communities.' },
    Swahili: { value: 'Katika TruDat, tunaamini katika nguvu ya sauti za pamoja. Jukwaa letu limejengwa kutoa sauti kwa watu, iwe ni kwa ajili ya kupanga maandamano, kufanya uchunguzi, au tu kuelewa hisia za jamii. Tunawapa nguvu watu binafsi na mashirika kufanya maamuzi yanayotegemea data kulingana na maoni halisi, yaliyothibitishwa kutoka kwa jamii zao.' },
    Portuguese: { value: 'Na TruDat, acreditamos no poder das vozes coletivas. Nossa plataforma é construída para dar voz às pessoas, seja para organizar protestos, realizar pesquisas, ou simplesmente entender o sentimento da comunidade. Capacitamos indivíduos e organizações a tomar decisões baseadas em dados baseadas em feedback real e verificado de suas comunidades.' },
    Russian: { value: 'В TruDat мы верим в силу коллективных голосов. Наша платформа создана для того, чтобы дать людям голос, будь то для организации протестов, проведения опросов или просто понимания настроений сообщества. Мы даем возможность отдельным лицам и организациям принимать решения, основанные на данных, на основе реальных, проверенных отзывов от их сообществ.' },
    Japanese: { value: 'TruDatでは、集合的な声の力を信じています。私たちのプラットフォームは、抗議の組織化、調査の実施、または単にコミュニティの感情を理解するために、人々に声を与えるために構築されています。私たちは個人や組織が、コミュニティからの実際の検証されたフィードバックに基づいてデータ駆動の決定を下すことを可能にします。' },
    Korean: { value: 'TruDat에서는 집단적 목소리의 힘을 믿습니다. 우리 플랫폼은 시위 조직, 설문조사 실시, 또는 단순히 커뮤니티 감정 이해를 위해 사람들에게 목소리를 주기 위해 구축되었습니다. 우리는 개인과 조직이 커뮤니티로부터의 실제 검증된 피드백을 기반으로 데이터 기반 결정을 내릴 수 있도록 권한을 부여합니다.' },
    Arabic: { value: 'في TruDat، نؤمن بقوة الأصوات الجماعية. تم بناء منصتنا لإعطاء الناس صوتًا، سواء كان ذلك لتنظيم الاحتجاجات، أو إجراء الاستطلاعات، أو ببساطة فهم مشاعر المجتمع. نحن نمكن الأفراد والمنظمات من اتخاذ قرارات مدفوعة بالبيانات بناءً على التغذية الراجعة الحقيقية والمتحقق منها من مجتمعاتهم.' }
  },
  // Legal pages translations
  'legal.privacyPolicy.title': {
    English: { value: 'Privacy Policy' },
    Spanish: { value: 'Política de Privacidad' },
    French: { value: 'Politique de Confidentialité' },
    German: { value: 'Datenschutzrichtlinie' },
    Chinese: { value: '隐私政策' },
    Italian: { value: 'Informativa sulla Privacy' },
    Pidgin: { value: 'Privacy Policy' },
    Swahili: { value: 'Sera ya Faragha' },
    Portuguese: { value: 'Política de Privacidade' },
    Russian: { value: 'Политика Конфиденциальности' },
    Japanese: { value: 'プライバシーポリシー' },
    Korean: { value: '개인정보 처리방침' },
    Arabic: { value: 'سياسة الخصوصية' }
  },
  'legal.termsOfService.title': {
    English: { value: 'Terms of Service' },
    Spanish: { value: 'Términos de Servicio' },
    French: { value: 'Conditions d\'Utilisation' },
    German: { value: 'Nutzungsbedingungen' },
    Chinese: { value: '服务条款' },
    Italian: { value: 'Termini di Servizio' },
    Pidgin: { value: 'Terms of Service' },
    Swahili: { value: 'Sheria za Huduma' },
    Portuguese: { value: 'Termos de Serviço' },
    Russian: { value: 'Условия Использования' },
    Japanese: { value: '利用規約' },
    Korean: { value: '서비스 약관' },
    Arabic: { value: 'شروط الخدمة' }
  },
  'legal.dataProtection.title': {
    English: { value: 'Data Protection' },
    Spanish: { value: 'Protección de Datos' },
    French: { value: 'Protection des Données' },
    German: { value: 'Datenschutz' },
    Chinese: { value: '数据保护' },
    Italian: { value: 'Protezione dei Dati' },
    Pidgin: { value: 'Data Protection' },
    Swahili: { value: 'Ulinzi wa Data' },
    Portuguese: { value: 'Proteção de Dados' },
    Russian: { value: 'Защита Данных' },
    Japanese: { value: 'データ保護' },
    Korean: { value: '데이터 보호' },
    Arabic: { value: 'حماية البيانات' }
  },

  // Advanced Analysis Page Translations
  'analytics.geographicDistribution': {
    English: { value: 'Geographic Distribution' },
    Spanish: { value: 'Distribución Geográfica' },
    French: { value: 'Distribution Géographique' },
    German: { value: 'Geografische Verteilung' },
    Chinese: { value: '地理分布' },
    Italian: { value: 'Distribuzione Geografica' },
    Pidgin: { value: 'Geographic Distribution' },
    Swahili: { value: 'Usambazaji wa Kijiografia' },
    Portuguese: { value: 'Distribuição Geográfica' },
    Russian: { value: 'Географическое Распределение' },
    Japanese: { value: '地理的分布' },
    Korean: { value: '지리적 분포' },
    Arabic: { value: 'التوزيع الجغرافي' },
    Hindi: { value: 'भौगोलिक वितरण' }
  },

  'analytics.requestFilter': {
    English: { value: 'Request Filter' },
    Spanish: { value: 'Solicitar Filtro' },
    French: { value: 'Demander un Filtre' },
    German: { value: 'Filter Anfordern' },
    Chinese: { value: '请求过滤器' },
    Italian: { value: 'Richiedi Filtro' },
    Pidgin: { value: 'Request Filter' },
    Swahili: { value: 'Omba Kichujio' },
    Portuguese: { value: 'Solicitar Filtro' },
    Russian: { value: 'Запросить Фильтр' },
    Japanese: { value: 'フィルターを要求' },
    Korean: { value: '필터 요청' },
    Arabic: { value: 'طلب مرشح' },
    Hindi: { value: 'फिल्टर अनुरोध' }
  },

  'analytics.filterRequest': {
    English: { value: 'Filter Request' },
    Spanish: { value: 'Solicitud de Filtro' },
    French: { value: 'Demande de Filtre' },
    German: { value: 'Filter-Anfrage' },
    Chinese: { value: '过滤器请求' },
    Italian: { value: 'Richiesta Filtro' },
    Pidgin: { value: 'Filter Request' },
    Swahili: { value: 'Ombi la Kichujio' },
    Portuguese: { value: 'Solicitação de Filtro' },
    Russian: { value: 'Запрос Фильтра' },
    Japanese: { value: 'フィルター要求' },
    Korean: { value: '필터 요청' },
    Arabic: { value: 'طلب المرشح' },
    Hindi: { value: 'फिल्टर अनुरोध' }
  },

  'analytics.filterCreatedSuccess': {
    English: { value: 'Filter created successfully!' },
    Spanish: { value: '¡Filtro creado exitosamente!' },
    French: { value: 'Filtre créé avec succès !' },
    German: { value: 'Filter erfolgreich erstellt!' },
    Chinese: { value: '过滤器创建成功！' },
    Italian: { value: 'Filtro creato con successo!' },
    Pidgin: { value: 'Filter don create well well!' },
    Swahili: { value: 'Kichujio kimeundwa kwa mafanikio!' },
    Portuguese: { value: 'Filtro criado com sucesso!' },
    Russian: { value: 'Фильтр успешно создан!' },
    Japanese: { value: 'フィルターが正常に作成されました！' },
    Korean: { value: '필터가 성공적으로 생성되었습니다!' },
    Arabic: { value: 'تم إنشاء المرشح بنجاح!' },
    Hindi: { value: 'फिल्टर सफलतापूर्वक बनाया गया!' }
  },

  'analytics.filterTooltipViewData': {
    English: { value: 'View data for {country}' },
    Spanish: { value: 'Ver datos de {country}' },
    French: { value: 'Voir les données de {country}' },
    German: { value: 'Daten für {country} anzeigen' },
    Chinese: { value: '查看{country}的数据' },
    Italian: { value: 'Visualizza dati per {country}' },
    Pidgin: { value: 'See data for {country}' },
    Swahili: { value: 'Ona data ya {country}' },
    Portuguese: { value: 'Ver dados de {country}' },
    Russian: { value: 'Просмотр данных для {country}' },
    Japanese: { value: '{country}のデータを表示' },
    Korean: { value: '{country}의 데이터 보기' },
    Arabic: { value: 'عرض بيانات {country}' },
    Hindi: { value: '{country} के लिए डेटा देखें' }
  },

  'analytics.filterTooltipViewGlobal': {
    English: { value: 'View global data' },
    Spanish: { value: 'Ver datos globales' },
    French: { value: 'Voir les données mondiales' },
    German: { value: 'Globale Daten anzeigen' },
    Chinese: { value: '查看全球数据' },
    Italian: { value: 'Visualizza dati globali' },
    Pidgin: { value: 'See global data' },
    Swahili: { value: 'Ona data ya ulimwengu' },
    Portuguese: { value: 'Ver dados globais' },
    Russian: { value: 'Просмотр глобальных данных' },
    Japanese: { value: 'グローバルデータを表示' },
    Korean: { value: '글로벌 데이터 보기' },
    Arabic: { value: 'عرض البيانات العالمية' },
    Hindi: { value: 'वैश्विक डेटा देखें' }
  },

  'analytics.selectFilter': {
    English: { value: 'Select a filter...' },
    Spanish: { value: 'Selecciona un filtro...' },
    French: { value: 'Sélectionnez un filtre...' },
    German: { value: 'Wählen Sie einen Filter...' },
    Chinese: { value: '选择一个过滤器...' },
    Italian: { value: 'Seleziona un filtro...' },
    Pidgin: { value: 'Select a filter...' },
    Swahili: { value: 'Chagua kichujio...' },
    Portuguese: { value: 'Selecione um filtro...' },
    Russian: { value: 'Выберите фильтр...' },
    Japanese: { value: 'フィルターを選択...' },
    Korean: { value: '필터 선택...' },
    Arabic: { value: 'اختر مرشح...' },
    Hindi: { value: 'एक फिल्टर चुनें...' }
  },

  'analytics.selectFilterToRemove': {
    English: { value: 'Select filter to remove...' },
    Spanish: { value: 'Selecciona filtro a eliminar...' },
    French: { value: 'Sélectionnez le filtre à supprimer...' },
    German: { value: 'Wählen Sie Filter zum Entfernen...' },
    Chinese: { value: '选择要删除的过滤器...' },
    Italian: { value: 'Seleziona filtro da rimuovere...' },
    Pidgin: { value: 'Select filter to remove...' },
    Swahili: { value: 'Chagua kichujio cha kuondoa...' },
    Portuguese: { value: 'Selecione filtro para remover...' },
    Russian: { value: 'Выберите фильтр для удаления...' },
    Japanese: { value: '削除するフィルターを選択...' },
    Korean: { value: '제거할 필터 선택...' },
    Arabic: { value: 'اختر المرشح لإزالته...' },
    Hindi: { value: 'हटाने के लिए फिल्टर चुनें...' }
  },
  'analytics.locationFiltered': {
    English: { value: 'Not Required' },
    Spanish: { value: 'No Requerido' },
    French: { value: 'Non Requis' },
    German: { value: 'Nicht Erforderlich' },
    Chinese: { value: '不需要' },
    Italian: { value: 'Non Richiesto' },
    Pidgin: { value: 'No Need' },
    Swahili: { value: 'Haifai' },
    Portuguese: { value: 'Não Necessário' },
    Russian: { value: 'Не Требуется' },
    Japanese: { value: '不要' },
    Korean: { value: '불필요' },
    Arabic: { value: 'غير مطلوب' },
    Hindi: { value: 'आवश्यक नहीं' }
  },

  'analytics.createFilter': {
    English: { value: 'Create Filter' },
    Spanish: { value: 'Crear Filtro' },
    French: { value: 'Créer un Filtre' },
    German: { value: 'Filter Erstellen' },
    Chinese: { value: '创建过滤器' },
    Italian: { value: 'Crea Filtro' },
    Pidgin: { value: 'Create Filter' },
    Swahili: { value: 'Unda Kichujio' },
    Portuguese: { value: 'Criar Filtro' },
    Russian: { value: 'Создать Фильтр' },
    Japanese: { value: 'フィルターを作成' },
    Korean: { value: '필터 생성' },
    Arabic: { value: 'إنشاء مرشح' },
    Hindi: { value: 'फिल्टर बनाएं' }
  },

  'analytics.creating': {
    English: { value: 'Creating...' },
    Spanish: { value: 'Creando...' },
    French: { value: 'Création...' },
    German: { value: 'Erstellen...' },
    Chinese: { value: '创建中...' },
    Italian: { value: 'Creazione...' },
    Pidgin: { value: 'Creating...' },
    Swahili: { value: 'Inaunda...' },
    Portuguese: { value: 'Criando...' },
    Russian: { value: 'Создание...' },
    Japanese: { value: '作成中...' },
    Korean: { value: '생성 중...' },
    Arabic: { value: 'جاري الإنشاء...' },
    Hindi: { value: 'बनाया जा रहा है...' }
  },

  'analytics.removeFilter': {
    English: { value: 'Remove Filter' },
    Spanish: { value: 'Eliminar Filtro' },
    French: { value: 'Supprimer le Filtre' },
    German: { value: 'Filter Entfernen' },
    Chinese: { value: '删除过滤器' },
    Italian: { value: 'Rimuovi Filtro' },
    Pidgin: { value: 'Remove Filter' },
    Swahili: { value: 'Ondoa Kichujio' },
    Portuguese: { value: 'Remover Filtro' },
    Russian: { value: 'Удалить Фильтр' },
    Japanese: { value: 'フィルターを削除' },
    Korean: { value: '필터 제거' },
    Arabic: { value: 'إزالة المرشح' },
    Hindi: { value: 'फिल्टर हटाएं' }
  },

  'analytics.availableFilters': {
    English: { value: 'Available Filters' },
    Spanish: { value: 'Filtros Disponibles' },
    French: { value: 'Filtres Disponibles' },
    German: { value: 'Verfügbare Filter' },
    Chinese: { value: '可用过滤器' },
    Italian: { value: 'Filtri Disponibili' },
    Pidgin: { value: 'Available Filters' },
    Swahili: { value: 'Vichujio Vinavyopatikana' },
    Portuguese: { value: 'Filtros Disponíveis' },
    Russian: { value: 'Доступные Фильтры' },
    Japanese: { value: '利用可能なフィルター' },
    Korean: { value: '사용 가능한 필터' },
    Arabic: { value: 'المرشحات المتاحة' },
    Hindi: { value: 'उपलब्ध फिल्टर' }
  },

  'analytics.noFilterAvailable': {
    English: { value: 'No filter available' },
    Spanish: { value: 'No hay filtro disponible' },
    French: { value: 'Aucun filtre disponible' },
    German: { value: 'Kein Filter verfügbar' },
    Chinese: { value: '没有可用的过滤器' },
    Italian: { value: 'Nessun filtro disponibile' },
    Pidgin: { value: 'No filter available' },
    Swahili: { value: 'Hakuna kichujio kinachopatikana' },
    Portuguese: { value: 'Nenhum filtro disponível' },
    Russian: { value: 'Нет доступных фильтров' },
    Japanese: { value: '利用可能なフィルターがありません' },
    Korean: { value: '사용 가능한 필터가 없습니다' },
    Arabic: { value: 'لا يوجد مرشح متاح' },
    Hindi: { value: 'कोई फिल्टर उपलब्ध नहीं' }
  },

  'analytics.noFilter': {
    English: { value: 'No filter' },
    Spanish: { value: 'Sin filtro' },
    French: { value: 'Aucun filtre' },
    German: { value: 'Kein Filter' },
    Chinese: { value: '无过滤器' },
    Italian: { value: 'Nessun filtro' },
    Pidgin: { value: 'No filter' },
    Swahili: { value: 'Hakuna kichujio' },
    Portuguese: { value: 'Sem filtro' },
    Russian: { value: 'Нет фильтра' },
    Japanese: { value: 'フィルターなし' },
    Korean: { value: '필터 없음' },
    Arabic: { value: 'لا يوجد مرشح' },
    Hindi: { value: 'कोई फिल्टर नहीं' }
  },

  // Tooltip Translations
  'analytics.tooltip.filterCreationInProgress': {
    English: { value: 'Filter creation in progress' },
    Spanish: { value: 'Creación de filtro en progreso' },
    French: { value: 'Création de filtre en cours' },
    German: { value: 'Filter-Erstellung läuft' },
    Chinese: { value: '过滤器创建中' },
    Italian: { value: 'Creazione filtro in corso' },
    Pidgin: { value: 'Filter creation in progress' },
    Swahili: { value: 'Uundaji wa kichujio unaendelea' },
    Portuguese: { value: 'Criação de filtro em andamento' },
    Russian: { value: 'Создание фильтра в процессе' },
    Japanese: { value: 'フィルター作成中' },
    Korean: { value: '필터 생성 중' },
    Arabic: { value: 'إنشاء المرشح قيد التقدم' },
    Hindi: { value: 'फिल्टर निर्माण प्रगति में' }
  },

  'analytics.tooltip.clickToCreateFilter': {
    English: { value: 'Click to create selected filter' },
    Spanish: { value: 'Haz clic para crear el filtro seleccionado' },
    French: { value: 'Cliquez pour créer le filtre sélectionné' },
    German: { value: 'Klicken Sie, um den ausgewählten Filter zu erstellen' },
    Chinese: { value: '点击创建选定的过滤器' },
    Italian: { value: 'Clicca per creare il filtro selezionato' },
    Pidgin: { value: 'Click to create selected filter' },
    Swahili: { value: 'Bonyeza ili uunde kichujio kilichochaguliwa' },
    Portuguese: { value: 'Clique para criar o filtro selecionado' },
    Russian: { value: 'Нажмите, чтобы создать выбранный фильтр' },
    Japanese: { value: '選択したフィルターを作成するにはクリック' },
    Korean: { value: '선택한 필터를 생성하려면 클릭' },
    Arabic: { value: 'انقر لإنشاء المرشح المحدد' },
    Hindi: { value: 'चयनित फिल्टर बनाने के लिए क्लिक करें' }
  },

  'analytics.tooltip.removeFilterToAddNew': {
    English: { value: 'To add a new filter, you must remove a filter from this row' },
    Spanish: { value: 'Para agregar un nuevo filtro, debes eliminar un filtro de esta fila' },
    French: { value: 'Pour ajouter un nouveau filtre, vous devez supprimer un filtre de cette ligne' },
    German: { value: 'Um einen neuen Filter hinzuzufügen, müssen Sie einen Filter aus dieser Zeile entfernen' },
    Chinese: { value: '要添加新过滤器，您必须从此行中删除一个过滤器' },
    Italian: { value: 'Per aggiungere un nuovo filtro, devi rimuovere un filtro da questa riga' },
    Pidgin: { value: 'To add a new filter, you must remove a filter from this row' },
    Swahili: { value: 'Ili uongeze kichujio kipya, lazima uondoe kichujio kutoka kwenye safu hii' },
    Portuguese: { value: 'Para adicionar um novo filtro, você deve remover um filtro desta linha' },
    Russian: { value: 'Чтобы добавить новый фильтр, вы должны удалить фильтр из этой строки' },
    Japanese: { value: '新しいフィルターを追加するには、この行からフィルターを削除する必要があります' },
    Korean: { value: '새 필터를 추가하려면 이 행에서 필터를 제거해야 합니다' },
    Arabic: { value: 'لإضافة مرشح جديد، يجب عليك إزالة مرشح من هذا الصف' },
    Hindi: { value: 'नया फिल्टर जोड़ने के लिए, आपको इस पंक्ति से एक फिल्टर हटाना होगा' }
  },

  'analytics.tooltip.selectNewFilter': {
    English: { value: 'Select new filter from filter section' },
    Spanish: { value: 'Selecciona un nuevo filtro de la sección de filtros' },
    French: { value: 'Sélectionnez un nouveau filtre dans la section des filtres' },
    German: { value: 'Wählen Sie einen neuen Filter aus dem Filter-Bereich' },
    Chinese: { value: '从过滤器部分选择新过滤器' },
    Italian: { value: 'Seleziona un nuovo filtro dalla sezione filtri' },
    Pidgin: { value: 'Select new filter from filter section' },
    Swahili: { value: 'Chagua kichujio kipya kutoka kwenye sehemu ya vichujio' },
    Portuguese: { value: 'Selecione um novo filtro da seção de filtros' },
    Russian: { value: 'Выберите новый фильтр из раздела фильтров' },
    Japanese: { value: 'フィルターセクションから新しいフィルターを選択' },
    Korean: { value: '필터 섹션에서 새 필터 선택' },
    Arabic: { value: 'اختر مرشح جديد من قسم المرشحات' },
    Hindi: { value: 'फिल्टर सेक्शन से नया फिल्टर चुनें' }
  },

  'analytics.tooltip.availableFilterGlobal': {
    English: { value: 'available filter: Global' },
    Spanish: { value: 'filtro disponible: Global' },
    French: { value: 'filtre disponible: Global' },
    German: { value: 'verfügbarer Filter: Global' },
    Chinese: { value: '可用过滤器：全局' },
    Italian: { value: 'filtro disponibile: Globale' },
    Pidgin: { value: 'available filter: Global' },
    Swahili: { value: 'kichujio kinachopatikana: Kimataifa' },
    Portuguese: { value: 'filtro disponível: Global' },
    Russian: { value: 'доступный фильтр: Глобальный' },
    Japanese: { value: '利用可能なフィルター：グローバル' },
    Korean: { value: '사용 가능한 필터: 전역' },
    Arabic: { value: 'مرشح متاح: عام' },
    Hindi: { value: 'उपलब्ध फिल्टर: वैश्विक' }
  },

  'analytics.tooltip.availableFilter': {
    English: { value: 'available filter' },
    Spanish: { value: 'filtro disponible' },
    French: { value: 'filtre disponible' },
    German: { value: 'verfügbarer Filter' },
    Chinese: { value: '可用过滤器' },
    Italian: { value: 'filtro disponibile' },
    Pidgin: { value: 'available filter' },
    Swahili: { value: 'kichujio kinachopatikana' },
    Portuguese: { value: 'filtro disponível' },
    Russian: { value: 'доступный фильтр' },
    Japanese: { value: '利用可能なフィルター' },
    Korean: { value: '사용 가능한 필터' },
    Arabic: { value: 'مرشح متاح' },
    Hindi: { value: 'उपलब्ध फिल्टर' }
  },

  'analytics.tooltip.previousMarker': {
    English: { value: 'Previous marker' },
    Spanish: { value: 'Marcador anterior' },
    French: { value: 'Marqueur précédent' },
    German: { value: 'Vorheriger Marker' },
    Chinese: { value: '上一个标记' },
    Italian: { value: 'Marcatore precedente' },
    Pidgin: { value: 'Previous marker' },
    Swahili: { value: 'Alama ya awali' },
    Portuguese: { value: 'Marcador anterior' },
    Russian: { value: 'Предыдущий маркер' },
    Japanese: { value: '前のマーカー' },
    Korean: { value: '이전 마커' },
    Arabic: { value: 'العلامة السابقة' },
    Hindi: { value: 'पिछला मार्कर' }
  },

  'analytics.tooltip.nextMarker': {
    English: { value: 'Next marker' },
    Spanish: { value: 'Siguiente marcador' },
    French: { value: 'Marqueur suivant' },
    German: { value: 'Nächster Marker' },
    Chinese: { value: '下一个标记' },
    Italian: { value: 'Marcatore successivo' },
    Pidgin: { value: 'Next marker' },
    Swahili: { value: 'Alama inayofuata' },
    Portuguese: { value: 'Próximo marcador' },
    Russian: { value: 'Следующий маркер' },
    Japanese: { value: '次のマーカー' },
    Korean: { value: '다음 마커' },
    Arabic: { value: 'العلامة التالية' },
    Hindi: { value: 'अगला मार्कर' }
  },

  'analytics.tooltip.notAvailable': {
    English: { value: 'Not available' },
    Spanish: { value: 'No disponible' },
    French: { value: 'Non disponible' },
    German: { value: 'Nicht verfügbar' },
    Chinese: { value: '不可用' },
    Italian: { value: 'Non disponibile' },
    Pidgin: { value: 'Not available' },
    Swahili: { value: 'Haipatikani' },
    Portuguese: { value: 'Não disponível' },
    Russian: { value: 'Недоступно' },
    Japanese: { value: '利用できません' },
    Korean: { value: '사용할 수 없음' },
    Arabic: { value: 'غير متاح' },
    Hindi: { value: 'उपलब्ध नहीं' }
  },

  // Loading and Error Messages
  'analytics.loading.locationData': {
    English: { value: 'Loading location data...' },
    Spanish: { value: 'Cargando datos de ubicación...' },
    French: { value: 'Chargement des données de localisation...' },
    German: { value: 'Lade Standortdaten...' },
    Chinese: { value: '正在加载位置数据...' },
    Italian: { value: 'Caricamento dati di posizione...' },
    Pidgin: { value: 'Loading location data...' },
    Swahili: { value: 'Inapakia data ya eneo...' },
    Portuguese: { value: 'Carregando dados de localização...' },
    Russian: { value: 'Загрузка данных о местоположении...' },
    Japanese: { value: '位置データを読み込み中...' },
    Korean: { value: '위치 데이터 로딩 중...' },
    Arabic: { value: 'جاري تحميل بيانات الموقع...' },
    Hindi: { value: 'स्थान डेटा लोड हो रहा है...' }
  },

  'analytics.loading.breakdown': {
    English: { value: 'Loading breakdown...' },
    Spanish: { value: 'Cargando desglose...' },
    French: { value: 'Chargement du détail...' },
    German: { value: 'Lade Aufschlüsselung...' },
    Chinese: { value: '正在加载细分...' },
    Italian: { value: 'Caricamento dettaglio...' },
    Pidgin: { value: 'Loading breakdown...' },
    Swahili: { value: 'Inapakia maelezo...' },
    Portuguese: { value: 'Carregando detalhamento...' },
    Russian: { value: 'Загрузка детализации...' },
    Japanese: { value: '内訳を読み込み中...' },
    Korean: { value: '세부사항 로딩 중...' },
    Arabic: { value: 'جاري تحميل التفاصيل...' },
    Hindi: { value: 'विवरण लोड हो रहा है...' }
  },

  'analytics.noLocationData': {
    English: { value: 'No location data available' },
    Spanish: { value: 'No hay datos de ubicación disponibles' },
    French: { value: 'Aucune donnée de localisation disponible' },
    German: { value: 'Keine Standortdaten verfügbar' },
    Chinese: { value: '没有可用的位置数据' },
    Italian: { value: 'Nessun dato di posizione disponibile' },
    Pidgin: { value: 'No location data available' },
    Swahili: { value: 'Hakuna data ya eneo inayopatikana' },
    Portuguese: { value: 'Nenhum dado de localização disponível' },
    Russian: { value: 'Нет доступных данных о местоположении' },
    Japanese: { value: '位置データが利用できません' },
    Korean: { value: '위치 데이터를 사용할 수 없습니다' },
    Arabic: { value: 'لا توجد بيانات موقع متاحة' },
    Hindi: { value: 'कोई स्थान डेटा उपलब्ध नहीं' }
  },

  'analytics.noDataAvailable': {
    English: { value: 'No data available' },
    Spanish: { value: 'No hay datos disponibles' },
    French: { value: 'Aucune donnée disponible' },
    German: { value: 'Keine Daten verfügbar' },
    Chinese: { value: '没有可用数据' },
    Italian: { value: 'Nessun dato disponibile' },
    Pidgin: { value: 'No data available' },
    Swahili: { value: 'Hakuna data inayopatikana' },
    Portuguese: { value: 'Nenhum dado disponível' },
    Russian: { value: 'Нет доступных данных' },
    Japanese: { value: 'データが利用できません' },
    Korean: { value: '사용할 수 있는 데이터가 없습니다' },
    Arabic: { value: 'لا توجد بيانات متاحة' },
    Hindi: { value: 'कोई डेटा उपलब्ध नहीं' }
  },

  'analytics.error': {
    English: { value: 'Error:' },
    Spanish: { value: 'Error:' },
    French: { value: 'Erreur:' },
    German: { value: 'Fehler:' },
    Chinese: { value: '错误：' },
    Italian: { value: 'Errore:' },
    Pidgin: { value: 'Error:' },
    Swahili: { value: 'Hitilafu:' },
    Portuguese: { value: 'Erro:' },
    Russian: { value: 'Ошибка:' },
    Japanese: { value: 'エラー：' },
    Korean: { value: '오류:' },
    Arabic: { value: 'خطأ:' },
    Hindi: { value: 'त्रुटि:' }
  },

  'analytics.retry': {
    English: { value: 'Retry' },
    Spanish: { value: 'Reintentar' },
    French: { value: 'Réessayer' },
    German: { value: 'Wiederholen' },
    Chinese: { value: '重试' },
    Italian: { value: 'Riprova' },
    Pidgin: { value: 'Retry' },
    Swahili: { value: 'Jaribu tena' },
    Portuguese: { value: 'Tentar novamente' },
    Russian: { value: 'Повторить' },
    Japanese: { value: '再試行' },
    Korean: { value: '다시 시도' },
    Arabic: { value: 'إعادة المحاولة' },
    Hindi: { value: 'पुनः प्रयास' }
  },

  // Modal Translations
  'analytics.modal.locationBreakdown': {
    English: { value: 'Location Breakdown' },
    Spanish: { value: 'Desglose de Ubicación' },
    French: { value: 'Répartition par Localisation' },
    German: { value: 'Standort-Aufschlüsselung' },
    Chinese: { value: '位置细分' },
    Italian: { value: 'Dettaglio per Posizione' },
    Pidgin: { value: 'Location Breakdown' },
    Swahili: { value: 'Maelezo ya Eneo' },
    Portuguese: { value: 'Detalhamento por Localização' },
    Russian: { value: 'Детализация по Местоположению' },
    Japanese: { value: '位置別内訳' },
    Korean: { value: '위치별 세부사항' },
    Arabic: { value: 'تفصيل الموقع' },
    Hindi: { value: 'स्थान विवरण' }
  },

  'analytics.modal.ageGroupBreakdown': {
    English: { value: 'Age Group Breakdown' },
    Spanish: { value: 'Desglose por Grupo de Edad' },
    French: { value: 'Répartition par Groupe d\'Âge' },
    German: { value: 'Altersgruppen-Aufschlüsselung' },
    Chinese: { value: '年龄组细分' },
    Italian: { value: 'Dettaglio per Fascia d\'Età' },
    Pidgin: { value: 'Age Group Breakdown' },
    Swahili: { value: 'Maelezo ya Kikundi cha Umri' },
    Portuguese: { value: 'Detalhamento por Faixa Etária' },
    Russian: { value: 'Детализация по Возрастным Группам' },
    Japanese: { value: '年齢層別内訳' },
    Korean: { value: '연령대별 세부사항' },
    Arabic: { value: 'تفصيل الفئة العمرية' },
    Hindi: { value: 'आयु समूह विवरण' }
  },

  'analytics.modal.ethnicityBreakdown': {
    English: { value: 'Ethnicity Breakdown' },
    Spanish: { value: 'Desglose por Etnia' },
    French: { value: 'Répartition par Ethnicité' },
    German: { value: 'Ethnien-Aufschlüsselung' },
    Chinese: { value: '种族细分' },
    Italian: { value: 'Dettaglio per Etnia' },
    Pidgin: { value: 'Ethnicity Breakdown' },
    Swahili: { value: 'Maelezo ya Kabila' },
    Portuguese: { value: 'Detalhamento por Etnia' },
    Russian: { value: 'Детализация по Этничности' },
    Japanese: { value: '民族別内訳' },
    Korean: { value: '민족별 세부사항' },
    Arabic: { value: 'تفصيل العرق' },
    Hindi: { value: 'जातीयता विवरण' }
  },

  'analytics.modal.geographicDistribution': {
    English: { value: 'Geographic distribution of votes' },
    Spanish: { value: 'Distribución geográfica de votos' },
    French: { value: 'Distribution géographique des votes' },
    German: { value: 'Geografische Verteilung der Stimmen' },
    Chinese: { value: '投票的地理分布' },
    Italian: { value: 'Distribuzione geografica dei voti' },
    Pidgin: { value: 'Geographic distribution of votes' },
    Swahili: { value: 'Usambazaji wa kijiografia wa kura' },
    Portuguese: { value: 'Distribuição geográfica dos votos' },
    Russian: { value: 'Географическое распределение голосов' },
    Japanese: { value: '投票の地理的分布' },
    Korean: { value: '투표의 지리적 분포' },
    Arabic: { value: 'التوزيع الجغرافي للأصوات' },
    Hindi: { value: 'वोटों का भौगोलिक वितरण' }
  },

  'analytics.modal.ageDistribution': {
    English: { value: 'Age distribution of voters' },
    Spanish: { value: 'Distribución de edad de votantes' },
    French: { value: 'Distribution d\'âge des électeurs' },
    German: { value: 'Altersverteilung der Wähler' },
    Chinese: { value: '选民年龄分布' },
    Italian: { value: 'Distribuzione dell\'età degli elettori' },
    Pidgin: { value: 'Age distribution of voters' },
    Swahili: { value: 'Usambazaji wa umri wa wapiga kura' },
    Portuguese: { value: 'Distribuição de idade dos eleitores' },
    Russian: { value: 'Возрастное распределение избирателей' },
    Japanese: { value: '有権者の年齢分布' },
    Korean: { value: '유권자의 연령 분포' },
    Arabic: { value: 'التوزيع العمري للناخبين' },
    Hindi: { value: 'मतदाताओं का आयु वितरण' }
  },

  'analytics.modal.ethnicDiversity': {
    English: { value: 'Ethnic diversity of voters' },
    Spanish: { value: 'Diversidad étnica de votantes' },
    French: { value: 'Diversité ethnique des électeurs' },
    German: { value: 'Ethnische Vielfalt der Wähler' },
    Chinese: { value: '选民的种族多样性' },
    Italian: { value: 'Diversità etnica degli elettori' },
    Pidgin: { value: 'Ethnic diversity of voters' },
    Swahili: { value: 'Utofauti wa kikabila wa wapiga kura' },
    Portuguese: { value: 'Diversidade étnica dos eleitores' },
    Russian: { value: 'Этническое разнообразие избирателей' },
    Japanese: { value: '有権者の民族的多様性' },
    Korean: { value: '유권자의 민족적 다양성' },
    Arabic: { value: 'التنوع العرقي للناخبين' },
    Hindi: { value: 'मतदाताओं की जातीय विविधता' }
  },

  'analytics.modal.voterDemographics': {
    English: { value: 'Voter demographics' },
    Spanish: { value: 'Demografía de votantes' },
    French: { value: 'Démographie des électeurs' },
    German: { value: 'Wählerdemografie' },
    Chinese: { value: '选民人口统计' },
    Italian: { value: 'Demografia degli elettori' },
    Pidgin: { value: 'Voter demographics' },
    Swahili: { value: 'Demografia ya wapiga kura' },
    Portuguese: { value: 'Demografia dos eleitores' },
    Russian: { value: 'Демография избирателей' },
    Japanese: { value: '有権者の人口統計' },
    Korean: { value: '유권자 인구통계' },
    Arabic: { value: 'التركيبة السكانية للناخبين' },
    Hindi: { value: 'मतदाता जनसांख्यिकी' }
  },

  // Modal Labels
  'analytics.modal.allGenders': {
    English: { value: 'All Genders' },
    Spanish: { value: 'Todos los Géneros' },
    French: { value: 'Tous les Genres' },
    German: { value: 'Alle Geschlechter' },
    Chinese: { value: '所有性别' },
    Italian: { value: 'Tutti i Generi' },
    Pidgin: { value: 'All Genders' },
    Swahili: { value: 'Jinsia Zote' },
    Portuguese: { value: 'Todos os Gêneros' },
    Russian: { value: 'Все Полы' },
    Japanese: { value: 'すべての性別' },
    Korean: { value: '모든 성별' },
    Arabic: { value: 'جميع الأجناس' },
    Hindi: { value: 'सभी लिंग' }
  },

  'analytics.modal.male': {
    English: { value: 'Male' },
    Spanish: { value: 'Masculino' },
    French: { value: 'Masculin' },
    German: { value: 'Männlich' },
    Chinese: { value: '男性' },
    Italian: { value: 'Maschio' },
    Pidgin: { value: 'Male' },
    Swahili: { value: 'Mwanaume' },
    Portuguese: { value: 'Masculino' },
    Russian: { value: 'Мужской' },
    Japanese: { value: '男性' },
    Korean: { value: '남성' },
    Arabic: { value: 'ذكر' },
    Hindi: { value: 'पुरुष' }
  },

  'analytics.modal.female': {
    English: { value: 'Female' },
    Spanish: { value: 'Femenino' },
    French: { value: 'Féminin' },
    German: { value: 'Weiblich' },
    Chinese: { value: '女性' },
    Italian: { value: 'Femmina' },
    Pidgin: { value: 'Female' },
    Swahili: { value: 'Mwanamke' },
    Portuguese: { value: 'Feminino' },
    Russian: { value: 'Женский' },
    Japanese: { value: '女性' },
    Korean: { value: '여성' },
    Arabic: { value: 'أنثى' },
    Hindi: { value: 'महिला' }
  },

  'analytics.modal.other': {
    English: { value: 'Other' },
    Spanish: { value: 'Otro' },
    French: { value: 'Autre' },
    German: { value: 'Andere' },
    Chinese: { value: '其他' },
    Italian: { value: 'Altro' },
    Pidgin: { value: 'Other' },
    Swahili: { value: 'Nyingine' },
    Portuguese: { value: 'Outro' },
    Russian: { value: 'Другое' },
    Japanese: { value: 'その他' },
    Korean: { value: '기타' },
    Arabic: { value: 'أخرى' },
    Hindi: { value: 'अन्य' }
  },

  'analytics.modal.totalVoters': {
    English: { value: 'Total Voters' },
    Spanish: { value: 'Total de Votantes' },
    French: { value: 'Total des Électeurs' },
    German: { value: 'Gesamte Wähler' },
    Chinese: { value: '总选民数' },
    Italian: { value: 'Totale Elettori' },
    Pidgin: { value: 'Total Voters' },
    Swahili: { value: 'Jumla ya Wapiga Kura' },
    Portuguese: { value: 'Total de Eleitores' },
    Russian: { value: 'Всего Избирателей' },
    Japanese: { value: '総有権者数' },
    Korean: { value: '총 유권자' },
    Arabic: { value: 'إجمالي الناخبين' },
    Hindi: { value: 'कुल मतदाता' }
  },

  'analytics.modal.countries': {
    English: { value: 'Countries' },
    Spanish: { value: 'Países' },
    French: { value: 'Pays' },
    German: { value: 'Länder' },
    Chinese: { value: '国家' },
    Italian: { value: 'Paesi' },
    Pidgin: { value: 'Countries' },
    Swahili: { value: 'Nchi' },
    Portuguese: { value: 'Países' },
    Russian: { value: 'Страны' },
    Japanese: { value: '国' },
    Korean: { value: '국가' },
    Arabic: { value: 'الدول' },
    Hindi: { value: 'देश' }
  },

  'analytics.modal.ageGroups': {
    English: { value: 'Age Groups' },
    Spanish: { value: 'Grupos de Edad' },
    French: { value: 'Groupes d\'Âge' },
    German: { value: 'Altersgruppen' },
    Chinese: { value: '年龄组' },
    Italian: { value: 'Fasce d\'Età' },
    Pidgin: { value: 'Age Groups' },
    Swahili: { value: 'Vikundi vya Umri' },
    Portuguese: { value: 'Faixas Etárias' },
    Russian: { value: 'Возрастные Группы' },
    Japanese: { value: '年齢層' },
    Korean: { value: '연령대' },
    Arabic: { value: 'الفئات العمرية' },
    Hindi: { value: 'आयु समूह' }
  },

  'analytics.modal.ethnicities': {
    English: { value: 'Ethnicities' },
    Spanish: { value: 'Etnias' },
    French: { value: 'Ethnies' },
    German: { value: 'Ethnien' },
    Chinese: { value: '种族' },
    Italian: { value: 'Etnie' },
    Pidgin: { value: 'Ethnicities' },
    Swahili: { value: 'Makabila' },
    Portuguese: { value: 'Etnias' },
    Russian: { value: 'Этничности' },
    Japanese: { value: '民族' },
    Korean: { value: '민족' },
    Arabic: { value: 'الأعراق' },
    Hindi: { value: 'जातीयताएं' }
  },

  'analytics.modal.queryTime': {
    English: { value: 'Query Time' },
    Spanish: { value: 'Tiempo de Consulta' },
    French: { value: 'Temps de Requête' },
    German: { value: 'Abfragezeit' },
    Chinese: { value: '查询时间' },
    Italian: { value: 'Tempo di Query' },
    Pidgin: { value: 'Query Time' },
    Swahili: { value: 'Muda wa Utafiti' },
    Portuguese: { value: 'Tempo de Consulta' },
    Russian: { value: 'Время Запроса' },
    Japanese: { value: 'クエリ時間' },
    Korean: { value: '쿼리 시간' },
    Arabic: { value: 'وقت الاستعلام' },
    Hindi: { value: 'क्वेरी समय' }
  },

  'analytics.modal.country': {
    English: { value: 'Country' },
    Spanish: { value: 'País' },
    French: { value: 'Pays' },
    German: { value: 'Land' },
    Chinese: { value: '国家' },
    Italian: { value: 'Paese' },
    Pidgin: { value: 'Country' },
    Swahili: { value: 'Nchi' },
    Portuguese: { value: 'País' },
    Russian: { value: 'Страна' },
    Japanese: { value: '国' },
    Korean: { value: '국가' },
    Arabic: { value: 'الدولة' },
    Hindi: { value: 'देश' }
  },

  'analytics.modal.ageGroup': {
    English: { value: 'Age Group' },
    Spanish: { value: 'Grupo de Edad' },
    French: { value: 'Groupe d\'Âge' },
    German: { value: 'Altersgruppe' },
    Chinese: { value: '年龄组' },
    Italian: { value: 'Fascia d\'Età' },
    Pidgin: { value: 'Age Group' },
    Swahili: { value: 'Kikundi cha Umri' },
    Portuguese: { value: 'Faixa Etária' },
    Russian: { value: 'Возрастная Группа' },
    Japanese: { value: '年齢層' },
    Korean: { value: '연령대' },
    Arabic: { value: 'الفئة العمرية' },
    Hindi: { value: 'आयु समूह' }
  },

  'analytics.modal.ethnicity': {
    English: { value: 'Ethnicity' },
    Spanish: { value: 'Etnia' },
    French: { value: 'Ethnie' },
    German: { value: 'Ethnie' },
    Chinese: { value: '种族' },
    Italian: { value: 'Etnia' },
    Pidgin: { value: 'Ethnicity' },
    Swahili: { value: 'Kabila' },
    Portuguese: { value: 'Etnia' },
    Russian: { value: 'Этничность' },
    Japanese: { value: '民族' },
    Korean: { value: '민족' },
    Arabic: { value: 'العرق' },
    Hindi: { value: 'जातीयता' }
  },

  'analytics.modal.votes': {
    English: { value: 'Votes' },
    Spanish: { value: 'Votos' },
    French: { value: 'Votes' },
    German: { value: 'Stimmen' },
    Chinese: { value: '投票' },
    Italian: { value: 'Voti' },
    Pidgin: { value: 'Votes' },
    Swahili: { value: 'Kura' },
    Portuguese: { value: 'Votos' },
    Russian: { value: 'Голоса' },
    Japanese: { value: '投票' },
    Korean: { value: '투표' },
    Arabic: { value: 'الأصوات' },
    // Hindi: { value: 'वोट' } // Commented out - not in allowed language types
  },

  'analytics.modal.percentage': {
    English: { value: 'Percentage' },
    Spanish: { value: 'Porcentaje' },
    French: { value: 'Pourcentage' },
    German: { value: 'Prozentsatz' },
    Chinese: { value: '百分比' },
    Italian: { value: 'Percentuale' },
    Pidgin: { value: 'Percentage' },
    Swahili: { value: 'Asilimia' },
    Portuguese: { value: 'Porcentagem' },
    Russian: { value: 'Процент' },
    Japanese: { value: 'パーセンテージ' },
    Korean: { value: '백분율' },
    Arabic: { value: 'النسبة المئوية' },
    Hindi: { value: 'प्रतिशत' }
  },

  // Alert Messages
  'analytics.alert.mustBeLoggedIn': {
    English: { value: 'You must be logged in to create filters' },
    Spanish: { value: 'Debes iniciar sesión para crear filtros' },
    French: { value: 'Vous devez être connecté pour créer des filtres' },
    German: { value: 'Sie müssen angemeldet sein, um Filter zu erstellen' },
    Chinese: { value: '您必须登录才能创建过滤器' },
    Italian: { value: 'Devi essere connesso per creare filtri' },
    Pidgin: { value: 'You must be logged in to create filters' },
    Swahili: { value: 'Lazima uingie ili uunde vichujio' },
    Portuguese: { value: 'Você deve estar logado para criar filtros' },
    Russian: { value: 'Вы должны войти в систему, чтобы создавать фильтры' },
    Japanese: { value: 'フィルターを作成するにはログインする必要があります' },
    Korean: { value: '필터를 생성하려면 로그인해야 합니다' },
    Arabic: { value: 'يجب عليك تسجيل الدخول لإنشاء المرشحات' },
    Hindi: { value: 'फिल्टर बनाने के लिए आपको लॉग इन होना होगा' }
  },

  'analytics.alert.created': {
    English: { value: 'Created!' },
    Spanish: { value: '¡Creado!' },
    French: { value: 'Créé!' },
    German: { value: 'Erstellt!' },
    Chinese: { value: '已创建！' },
    Italian: { value: 'Creato!' },
    Pidgin: { value: 'Created!' },
    Swahili: { value: 'Imeundwa!' },
    Portuguese: { value: 'Criado!' },
    Russian: { value: 'Создано!' },
    Japanese: { value: '作成されました！' },
    Korean: { value: '생성되었습니다!' },
    Arabic: { value: 'تم الإنشاء!' },
    Hindi: { value: 'बनाया गया!' }
  },

  'analytics.alert.filterCreatedSuccessfully': {
    English: { value: 'Filter created successfully!' },
    Spanish: { value: '¡Filtro creado exitosamente!' },
    French: { value: 'Filtre créé avec succès!' },
    German: { value: 'Filter erfolgreich erstellt!' },
    Chinese: { value: '过滤器创建成功！' },
    Italian: { value: 'Filtro creato con successo!' },
    Pidgin: { value: 'Filter created successfully!' },
    Swahili: { value: 'Kichujio kimeundwa kwa mafanikio!' },
    Portuguese: { value: 'Filtro criado com sucesso!' },
    Russian: { value: 'Фильтр успешно создан!' },
    Japanese: { value: 'フィルターが正常に作成されました！' },
    Korean: { value: '필터가 성공적으로 생성되었습니다!' },
    Arabic: { value: 'تم إنشاء المرشح بنجاح!' },
    Hindi: { value: 'फिल्टर सफलतापूर्वक बनाया गया!' }
  },

  'analytics.alert.failedToCreateFilter': {
    English: { value: 'Failed to create filter' },
    Spanish: { value: 'Error al crear filtro' },
    French: { value: 'Échec de la création du filtre' },
    German: { value: 'Filter-Erstellung fehlgeschlagen' },
    Chinese: { value: '创建过滤器失败' },
    Italian: { value: 'Impossibile creare il filtro' },
    Pidgin: { value: 'Failed to create filter' },
    Swahili: { value: 'Imeshindwa kuunda kichujio' },
    Portuguese: { value: 'Falha ao criar filtro' },
    Russian: { value: 'Не удалось создать фильтр' },
    Japanese: { value: 'フィルターの作成に失敗しました' },
    Korean: { value: '필터 생성에 실패했습니다' },
    Arabic: { value: 'فشل في إنشاء المرشح' },
    Hindi: { value: 'फिल्टर बनाने में विफल' }
  },

  'analytics.alert.invalidFilterFormat': {
    English: { value: 'Invalid filter format. Please try again.' },
    Spanish: { value: 'Formato de filtro inválido. Inténtalo de nuevo.' },
    French: { value: 'Format de filtre invalide. Veuillez réessayer.' },
    German: { value: 'Ungültiges Filter-Format. Bitte versuchen Sie es erneut.' },
    Chinese: { value: '过滤器格式无效。请重试。' },
    Italian: { value: 'Formato filtro non valido. Riprova.' },
    Pidgin: { value: 'Invalid filter format. Please try again.' },
    Swahili: { value: 'Umbizo la kichujio si sahihi. Jaribu tena.' },
    Portuguese: { value: 'Formato de filtro inválido. Tente novamente.' },
    Russian: { value: 'Неверный формат фильтра. Попробуйте снова.' },
    Japanese: { value: '無効なフィルター形式です。再試行してください。' },
    Korean: { value: '잘못된 필터 형식입니다. 다시 시도해주세요.' },
    Arabic: { value: 'تنسيق المرشح غير صالح. يرجى المحاولة مرة أخرى.' },
    Hindi: { value: 'अमान्य फिल्टर प्रारूप। कृपया फिर से कोशिश करें।' }
  }
}; 