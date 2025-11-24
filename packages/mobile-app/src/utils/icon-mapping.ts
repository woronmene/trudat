// Icon mapping utility to replace lucide-react-native icons with @expo/vector-icons
import { Ionicons } from '@expo/vector-icons';

export const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  // Navigation icons
  'ArrowLeft': 'arrow-back',
  'ArrowRight': 'arrow-forward',
  'ChevronLeft': 'chevron-back',
  'ChevronRight': 'chevron-forward',
  'ChevronUp': 'chevron-up',
  'ChevronDown': 'chevron-down',
  
  // Action icons
  'Check': 'checkmark',
  'X': 'close',
  'Plus': 'add',
  'Minus': 'remove',
  'Edit': 'create',
  'Trash2': 'trash',
  'Save': 'save',
  'Download': 'download',
  'Upload': 'cloud-upload',
  'Search': 'search',
  'Filter': 'filter',
  'Settings': 'settings',
  'Menu': 'menu',
  'MoreVertical': 'ellipsis-vertical',
  'MoreHorizontal': 'ellipsis-horizontal',
  
  // Status icons
  'AlertTriangle': 'warning',
  'AlertCircle': 'alert-circle',
  'Info': 'information-circle',
  'CheckCircle': 'checkmark-circle',
  'XCircle': 'close-circle',
  'HelpCircle': 'help-circle',
  
  // Communication icons
  'MessageCircle': 'chatbubble',
  'MessageSquare': 'chatbubble-outline',
  'Mail': 'mail',
  'Phone': 'call',
  'Send': 'send',
  'Reply': 'return-up-back',
  
  // Social icons
  'ThumbsUp': 'thumbs-up',
  'ThumbsDown': 'thumbs-down',
  'Heart': 'heart',
  'Star': 'star',
  'Share': 'share',
  'Share2': 'share-social',
  'ExternalLink': 'open',
  
  // Media icons
  'Image': 'image',
  'Video': 'videocam',
  'Camera': 'camera',
  'Mic': 'mic',
  'Play': 'play',
  'Pause': 'pause',
  'Stop': 'stop',
  
  // Business icons
  'Users': 'people',
  'User': 'person',
  'UserPlus': 'person-add',
  'Shield': 'shield',
  'CreditCard': 'card',
  'DollarSign': 'cash',
  'ShoppingBag': 'bag',
  'BarChart': 'bar-chart',
  'BarChart2': 'bar-chart',
  'BarChart3': 'bar-chart',
  'TrendingUp': 'trending-up',
  'TrendingDown': 'trending-down',
  'Calendar': 'calendar',
  'Clock': 'time',
  'MapPin': 'location',
  'Globe': 'globe',
  'Map': 'map',
  
  // UI icons
  'Eye': 'eye',
  'EyeOff': 'eye-off',
  'Lock': 'lock-closed',
  'Unlock': 'lock-open',
  'Bell': 'notifications',
  'BookOpen': 'book',
  'File': 'document',
  'Folder': 'folder',
  'Home': 'home',
  'LogOut': 'log-out',
  'Palette': 'color-palette',
  'Zap': 'flash',
  'MousePointer': 'hand-left',
  'Smartphone': 'phone-portrait',
  
  // Default fallback
  'default': 'help-circle'
};

export function getIconName(iconName: string): keyof typeof Ionicons.glyphMap {
  return iconMap[iconName] || iconMap.default;
}
