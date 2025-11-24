'use client';

import React, { createContext, useContext } from 'react';

interface CommentCharLimitContextType {
  maxLength: number;
}

const CommentCharLimitContext = createContext<CommentCharLimitContextType | undefined>(undefined);

export function CommentCharLimitProvider({ children }: { children: React.ReactNode }) {
  const maxLength = 340; // Maximum character limit for comments

  return (
    <CommentCharLimitContext.Provider value={{ maxLength }}>
      {children}
    </CommentCharLimitContext.Provider>
  );
}

export function useCommentCharLimit() {
  const context = useContext(CommentCharLimitContext);
  if (context === undefined) {
    throw new Error('useCommentCharLimit must be used within a CommentCharLimitProvider');
  }
  return context;
} 