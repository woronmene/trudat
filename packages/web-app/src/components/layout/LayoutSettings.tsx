import { createContext, useContext, useState, useEffect } from 'react';

export type LayoutType = 'ETSO' | 'DEFAULT' | 'LUNA';

interface LayoutSettings {
  layoutType: LayoutType;
  setLayoutType: (type: LayoutType) => void;
}

const LayoutSettingsContext = createContext<LayoutSettings | undefined>(undefined);

export function LayoutSettingsProvider({ children }: { children: React.ReactNode }) {
  const [layoutType, setLayoutType] = useState<LayoutType>('ETSO');

  useEffect(() => {
    // Load saved layout preference
    const savedLayout = localStorage.getItem('layoutType');
    if (savedLayout) {
      setLayoutType(savedLayout as LayoutType);
    }
  }, []);

  const handleSetLayoutType = (type: LayoutType) => {
    setLayoutType(type);
    localStorage.setItem('layoutType', type);
  };

  return (
    <LayoutSettingsContext.Provider value={{ layoutType, setLayoutType: handleSetLayoutType }}>
      {children}
    </LayoutSettingsContext.Provider>
  );
}

export function useLayoutSettings() {
  const context = useContext(LayoutSettingsContext);
  if (context === undefined) {
    throw new Error('useLayoutSettings must be used within a LayoutSettingsProvider');
  }
  return context;
}

// ETSO Layout Constants (Current Poll Details Page Layout)
export const ETSO_LAYOUT = {
  // Main page layout
  page: {
    background: 'bg-[#1A1C23]',
    container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8',
    layout: 'flex flex-col lg:flex-row gap-8'
  },
  
  // Main poll content area
  mainContent: {
    container: 'flex-1',
    card: 'bg-white/10 backdrop-blur-lg rounded-2xl p-3 border border-[#333333] border-[0.5px] border-opacity-50 shadow-lg hover:shadow-2xl transition-shadow duration-300'
  },
  
  // Sidebar
  sidebar: {
    container: 'lg:w-96 space-y-6',
    card: 'bg-white/10 backdrop-blur-lg rounded-2xl p-3 border border-[#333333] border-[0.5px] border-opacity-50 shadow-lg hover:shadow-2xl transition-shadow duration-300'
  },
  
  // Poll navigation/sidebar content
  pollNavigation: {
    container: 'w-full max-w-sm flex-shrink-0',
    stickyContainer: 'sticky top-24 mt-8 space-y-6',
    
    // Categories section
    categories: {
      title: 'text-sm font-semibold text-gray-400 px-1',
      container: 'bg-[#1A1A1A] border border-[#333333] rounded-lg p-2',
      buttonContainer: 'flex gap-1.5',
      button: {
        base: 'relative flex-1 px-2.5 py-1.5 rounded-md transition-all text-sm font-medium truncate',
        active: 'bg-[#4A90E2] text-white shadow-md',
        inactive: 'bg-[#2A2A2A] text-gray-300 hover:bg-[#3A3A3A] hover:text-white',
        disabled: 'bg-[#2A2A2A] text-gray-600 cursor-not-allowed group'
      }
    },
    
    // Suggested polls section
    suggestedPolls: {
      title: 'text-sm font-semibold text-gray-400 px-1',
      loading: 'flex justify-center py-3',
      spinner: 'animate-spin rounded-full h-5 w-5 border-b-2 border-[#4A90E2]',
      empty: 'bg-[#1A1A1A] border border-[#333333] rounded-lg p-4 text-center text-gray-400',
      container: 'space-y-2',
      
      // Individual suggested poll card
      pollCard: {
        container: 'block bg-[#1A1A1A] border border-[#333333] rounded-lg p-3 hover:bg-[#2A2A2A] transition-colors',
        header: 'flex items-center justify-between mb-2',
        title: 'text-sm font-medium text-white truncate',
        timestamp: 'text-xs text-gray-400 ml-2 flex-shrink-0',
        footer: 'flex items-center justify-between text-xs text-gray-400',
        userInfo: 'flex items-center',
        stats: 'flex items-center gap-2',
        stars: {
          container: 'flex items-center gap-0.5',
          star: 'w-2.5 h-2.5',
          separator: 'text-gray-500 mx-1'
        }
      }
    }
  },
  
  // Comments section
  comments: {
    container: 'space-y-6',
    header: 'flex items-center justify-between mb-6',
    title: 'text-lg font-semibold text-gray-100 tracking-tight',
    signInButton: 'py-2 px-5 rounded-lg bg-[#23293a] text-gray-100 font-semibold shadow hover:bg-[#2d3650] border border-[#2d3650] transition-all',
    
    // Comment form
    form: {
      container: 'mb-6',
      signInPrompt: 'w-full'
    },
    
    // Individual comment
    comment: {
      // Different background colors for each nesting level
      backgrounds: {
        level0: 'bg-[#20222a]', // Top level
        level1: 'bg-[#1a1d29]', // First reply level
        level2: 'bg-[#151820]', // Second reply level
        level3: 'bg-[#0f1117]'  // Third reply level
      },
      container: 'rounded-xl p-5 border border-[#23293a] shadow-sm hover:shadow-md transition-shadow mt-2',
      header: 'flex justify-between items-start mb-2',
      userInfo: 'flex items-center space-x-2',
      username: 'text-sm font-medium text-gray-300 flex items-center gap-1',
      userIcon: 'w-4 h-4 inline-block text-gray-400',
      replyIndicator: 'text-xs text-blue-400 ml-2',
      timestamp: 'text-xs text-gray-500',
      actions: 'flex items-center space-x-2',
      editButton: 'text-gray-400 hover:text-gray-300',
      deleteButton: 'text-red-400 hover:text-red-300',
      replyButton: 'text-blue-400 hover:text-blue-200 bg-[#23293a] border border-transparent hover:border-blue-600 rounded-md px-3 py-1 transition-all',
      content: 'text-gray-300 mb-3',
      
      // Edit form
      editForm: {
        textarea: 'w-full bg-[#0f1117] text-gray-100 rounded-lg p-3 min-h-[80px] border border-[#2a2f3d] focus:border-blue-500 focus:outline-none transition-colors',
        actions: 'flex justify-end space-x-2 mt-2',
        cancelButton: 'text-gray-400 hover:text-gray-200',
        saveButton: 'default'
      },
      
      // Reply form
      replyForm: 'mb-4',
      cancelReplyButton: 'mt-2 text-gray-400 hover:text-gray-200',
      
      // Replies section
      replies: {
        header: 'mt-3 pt-3 border-t border-[#2a2f3d]',
        toggleButton: 'text-blue-400 hover:text-blue-200 flex items-center gap-2',
        container: 'mt-4 space-y-2'
      }
    },
    
    // Load more button
    loadMore: {
      container: 'flex justify-center mt-6',
      button: 'min-w-[140px] py-2 px-6 rounded-lg bg-[#23293a] text-gray-100 font-semibold shadow-sm hover:bg-blue-800 hover:text-white border border-blue-800 transition-all'
    },
    
    // Empty state
    empty: 'text-gray-400 text-center py-4'
  },
  
  // Poll display
  pollDisplay: {
    analytics: 'bg-gray-800/50 rounded-lg p-3 mb-2',
    actions: 'mt-2 pt-2 border-t border-[#333333]',
    commentsSection: 'bg-[#2A2A2A] border border-[#333333] rounded-lg p-4'
  }
};

// LUNA Layout Constants (Current Homepage Poll Cards Layout)
export const LUNA_LAYOUT = {
  // Homepage container
  homepage: {
    background: 'bg-[#1A1C23]',
    titleSection: 'text-center pt-16 sm:pt-20 md:pt-24 pb-6 sm:pb-8 md:pb-12 px-4 sm:px-6',
    title: 'text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2 sm:mb-3 md:mb-4',
    subtitle: 'text-base sm:text-lg md:text-xl text-gray-400 max-w-2xl mx-auto',
    main: 'container mx-auto px-4 pb-8',
    grid: 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6'
  },
  
  // Poll card styling (current homepage cards)
  pollCard: {
    container: 'bg-[#2A2A2A] border border-[#2A2A2A] rounded-lg p-3 hover:bg-[#222222] transition-all duration-200 h-[120px] flex flex-col shadow-lg',
    whiteBorder: 'border-1px solid rgba(255,255,255,0.7)',
    content: 'flex-grow min-h-0',
    title: 'text-base font-semibold text-white line-clamp-1',
    description: 'text-xs text-gray-400 line-clamp-2 mt-1',
    footer: 'flex items-center justify-between mt-2',
    
    // Quality score stars
    stars: {
      container: 'flex items-center gap-0.5',
      star: 'w-3 h-3',
      filled: '#fff',
      unfilled: 'none',
      stroke: '#fff',
      strokeWidth: '1.5',
      opacity: '0.5'
    },
    
    // Stats (votes and comments)
    stats: {
      container: 'flex items-center space-x-2',
      item: 'flex items-center text-xs text-gray-400',
      icon: 'w-3 h-3 mr-0.5'
    }
  },
  
  // Poll card skeleton
  pollCardSkeleton: {
    container: 'bg-woolbrook-darker rounded-xl shadow-md overflow-hidden animate-pulse h-full',
    content: 'p-3 sm:p-4 h-full flex flex-col',
    title: 'h-5 sm:h-6 bg-gray-700 rounded w-3/4 mb-2 sm:mb-3',
    description: 'h-3 sm:h-4 bg-gray-700 rounded w-full mb-2 sm:mb-3',
    description2: 'h-3 sm:h-4 bg-gray-700 rounded w-2/3',
    footer: 'flex items-center justify-between mt-auto',
    stats: 'flex space-x-4',
    stat1: 'h-3 sm:h-4 bg-gray-700 rounded w-12 sm:w-16',
    stat2: 'h-3 sm:h-4 bg-gray-700 rounded w-12 sm:w-16'
  },
  
  // Ad section
  adSection: {
    container: 'mt-12 mb-8',
    wrapper: 'rounded-lg p-4 text-center',
    content: 'max-w-4xl mx-auto',
    aspect: 'aspect-[728/90] rounded overflow-hidden',
    link: 'block relative w-full h-full',
    image: 'object-cover'
  }
}; 