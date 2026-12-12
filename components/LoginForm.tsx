'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AUTH_KEY } from './AuthGuard';

export function LoginForm() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (password !== process.env.NEXT_PUBLIC_SYSTEM_PASSWORD) {
      setError('Senha inválida.');
      return;
    }
    window.localStorage.setItem(AUTH_KEY, 'true');
    document.cookie = 'difusao_crm_auth=true; Max-Age=86400; path=/; SameSite=Lax';
    router.replace('/');
  }

  return (
    <form onSubmit={submit} className="w-full max-w-sm space-y-5 rounded-xl border border-line bg-white p-6 shadow-sm">
      <div>
        <h1 className="text-2xl font-semibold">Entrar</h1>
        <p className="mt-1 text-sm text-muted">Informe a senha de proteção do sistema.</p>
      </div>
      <label className="block text-sm font-medium">
        Senha
        <input autoFocus required type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-md border border-line px-3 py-2 outline-none focus:border-brand" />
      </label>
      {error && <p className="text-sm text-risk">{error}</p>}
      <button type="submit" className="w-full rounded-md bg-brand px-4 py-2 font-medium text-white hover:opacity-90">Entrar</button>
    </form>
  );
}
