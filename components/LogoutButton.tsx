'use client';

import { usePathname, useRouter } from 'next/navigation';
import { AUTH_KEY } from './AuthGuard';

export function LogoutButton() {
  const pathname = usePathname();
  const router = useRouter();
  if (pathname === '/login') return null;

  function logout() {
    window.localStorage.removeItem(AUTH_KEY);
    document.cookie = 'difusao_crm_auth=; Max-Age=0; path=/';
    router.replace('/login');
  }

  return (
    <button type="button" onClick={logout} className="rounded-md px-3 py-2 text-sm font-medium text-muted hover:bg-brand-soft hover:text-brand">
      Sair
    </button>
  );
}
