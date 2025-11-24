import React, { createContext, useContext, ReactNode } from 'react';

interface UserLevelContextType {
  userLevel: string;
  setUserLevel: (level: string) => void;
}

const UserLevelContext = createContext<UserLevelContextType | undefined>(undefined);

export function UserLevelProvider({ children }: { children: ReactNode }) {
  const [userLevel, setUserLevel] = React.useState('bronze');

  return (
    <UserLevelContext.Provider value={{ userLevel, setUserLevel }}>
      {children}
    </UserLevelContext.Provider>
  );
}

export function useUserLevel() {
  const context = useContext(UserLevelContext);
  if (context === undefined) {
    throw new Error('useUserLevel must be used within a UserLevelProvider');
  }
  return context;
}