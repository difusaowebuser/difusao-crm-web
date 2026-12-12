'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

export const AUTH_KEY = 'difusao-crm-authenticated';

export function AuthGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(pathname === '/login');

  useEffect(() => {
    if (pathname === '/login') {
      setReady(true);
      return;
    }
    if (window.localStorage.getItem(AUTH_KEY) !== 'true') {
      router.replace('/login');
      return;
    }
    setReady(true);
  }, [pathname, router]);

  return ready ? children : null;
}
