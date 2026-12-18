import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

type BrowserEnvironment = {
  navigator?: {
    onLine?: boolean;
  };
  addEventListener?: (type: 'online' | 'offline', listener: () => void) => void;
  removeEventListener?: (type: 'online' | 'offline', listener: () => void) => void;
};

function getInitialOnlineStatus() {
  const browser = globalThis as BrowserEnvironment;

  return (
    Platform.OS !== 'web' ||
    browser.navigator === undefined ||
    browser.navigator.onLine !== false
  );
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(getInitialOnlineStatus);

  useEffect(() => {
    if (Platform.OS !== 'web') {
      return;
    }

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    const browser = globalThis as BrowserEnvironment;

    browser.addEventListener?.('online', handleOnline);
    browser.addEventListener?.('offline', handleOffline);

    return () => {
      browser.removeEventListener?.('online', handleOnline);
      browser.removeEventListener?.('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
