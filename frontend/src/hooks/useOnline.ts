import { useEffect, useState } from 'react';

// True while the browser has a network connection
export function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine);

  // Follows the browser's online/offline events
  useEffect(() => {
    // Back online
    const on = () => setOnline(true);
    // Lost the connection
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  return online;
}
