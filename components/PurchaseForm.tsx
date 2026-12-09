'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { gql } from '@/lib/graphql';
import type { Customer } from '@/lib/types';

const ADD = /* GraphQL */ `
  mutation AddPurchase($input: AddPurchaseInput!) {
    addPurchase(input: $input) { id }
  }
`;

export function PurchaseForm({ customers }: { customers: Customer[] }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const reais = Number(String(fd.get('amount') ?? '').replace(',', '.'));
    setPending(true);
    setMessage(null);
    try {
      await gql(ADD, {
        input: {
          customerId: String(fd.get('customerId') ?? ''),
          amountCents: Math.round(reais * 100),
          purchasedAt: String(fd.get('purchasedAt') ?? ''),
        },
      });
      form.reset();
      setMessage({ type: 'ok', text: 'Compra registrada.' });
      router.refresh();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao salvar.' });
    } finally {
      setPending(false);
    }
  }

  if (customers.length === 0) {
    return <p className="text-sm text-muted">Cadastre um cliente antes de registrar compras.</p>;
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Cliente</span>
        <select
          name="customerId"
          required
          className="w-full rounded-lg border border-line bg-white px-3 py-2 outline-none focus:border-brand"
        >
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Valor (R$)</span>
        <input
          name="amount"
          inputMode="decimal"
          required
          placeholder="0,00"
          className="w-full rounded-lg border border-line bg-white px-3 py-2 outline-none focus:border-brand"
        />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Data da compra</span>
        <input
          name="purchasedAt"
          type="date"
          required
          max={today}
          defaultValue={today}
          className="w-full rounded-lg border border-line bg-white px-3 py-2 outline-none focus:border-brand"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? 'Salvando…' : 'Registrar compra'}
      </button>
      {message && (
        <p className={`text-sm ${message.type === 'ok' ? 'text-success' : 'text-risk'}`}>{message.text}</p>
      )}
    </form>
  );
}
