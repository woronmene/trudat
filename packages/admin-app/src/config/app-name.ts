import { useState, useEffect } from 'react';

export const DEFAULT_APP_NAME = 'TruDat Admin';

export function useAppName() {
  const [appName, setAppName] = useState(DEFAULT_APP_NAME);

  useEffect(() => {
    const storedAppName = localStorage.getItem('appName');
    if (storedAppName) {
      setAppName(storedAppName);
    }
  }, []);

  return appName;
}
