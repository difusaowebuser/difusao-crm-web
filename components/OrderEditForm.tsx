'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { gql } from '@/lib/graphql';
import type { Order } from '@/lib/types';

const UPDATE_ORDER = /* GraphQL */ `
  mutation UpdateOrder($input: UpdateOrderInput!) {
    updateOrder(input: $input) { id customerId customerName amountCents purchasedAt }
  }
`;

/** Converte centavos para o texto do campo, por exemplo 12345 -> "123,45". */
function centsToField(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',');
}

export function OrderEditForm({ order }: { order: Order }) {
  const router = useRouter();
  const [purchasedAt, setPurchasedAt] = useState(order.purchasedAt);
  const [amount, setAmount] = useState(centsToField(order.amountCents));
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);
  const today = new Date().toISOString().slice(0, 10);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const reais = Number(amount.replace(',', '.'));
    if (!Number.isFinite(reais)) {
      setMessage({ type: 'error', text: 'Informe um valor válido.' });
      return;
    }

    setPending(true);
    setMessage(null);
    try {
      await gql(UPDATE_ORDER, {
        input: {
          id: order.id,
          amountCents: Math.round(reais * 100),
          purchasedAt,
        },
      });
      setMessage({ type: 'ok', text: 'Venda atualizada.' });
      router.refresh();
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Erro ao salvar.' });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md space-y-4">
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Data da venda</span>
        <input
          type="date"
          required
          max={today}
          value={purchasedAt}
          onChange={(e) => setPurchasedAt(e.target.value)}
          className="w-full rounded-lg border border-line bg-white px-3 py-2 outline-none focus:border-brand"
        />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Valor (R$)</span>
        <input
          inputMode="decimal"
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="0,00"
          className="w-full rounded-lg border border-line bg-white px-3 py-2 outline-none focus:border-brand"
        />
      </label>

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? 'Salvando…' : 'Salvar alterações'}
      </button>

      {message && (
        <p className={`text-sm ${message.type === 'ok' ? 'text-success' : 'text-risk'}`}>{message.text}</p>
      )}
    </form>
  );
}
