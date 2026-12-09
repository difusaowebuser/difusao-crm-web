'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { gql } from '@/lib/graphql';

const CREATE = /* GraphQL */ `
  mutation CreateCustomer($input: CreateCustomerInput!) {
    createCustomer(input: $input) { id }
  }
`;

export function CustomerForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    setPending(true);
    setMessage(null);
    try {
      await gql(CREATE, {
        input: {
          name: String(fd.get('name') ?? ''),
          phone: String(fd.get('phone') ?? '') || null,
          email: String(fd.get('email') ?? '') || null,
        },
      });
      form.reset();
      setMessage({ type: 'ok', text: 'Cliente cadastrado.' });
      router.refresh();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao salvar.' });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <Field label="Nome" name="name" required />
      <Field label="Telefone" name="phone" />
      <Field label="E-mail" name="email" type="email" />
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? 'Salvando…' : 'Cadastrar cliente'}
      </button>
      {message && (
        <p className={`text-sm ${message.type === 'ok' ? 'text-success' : 'text-risk'}`}>{message.text}</p>
      )}
    </form>
  );
}

function Field({
  label,
  name,
  type = 'text',
  required,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        className="w-full rounded-lg border border-line bg-white px-3 py-2 outline-none focus:border-brand"
      />
    </label>
  );
}
