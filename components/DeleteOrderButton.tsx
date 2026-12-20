'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { gql } from '@/lib/graphql';

const DELETE_ORDER = /* GraphQL */ `
  mutation DeleteOrder($id: ID!) {
    deleteOrder(id: $id)
  }
`;

export function DeleteOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    if (!window.confirm('Excluir esta venda? Essa ação não pode ser desfeita.')) return;

    setPending(true);
    setError(null);
    try {
      await gql(DELETE_ORDER, { id: orderId });
      router.replace('/orders');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir a venda.');
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onDelete}
        disabled={pending}
        className="w-full rounded-lg border border-risk px-4 py-2 text-sm font-medium text-risk hover:bg-risk/10 disabled:opacity-60"
      >
        {pending ? 'Excluindo…' : 'Excluir pedido'}
      </button>
      {error && <p className="text-sm text-risk">{error}</p>}
    </div>
  );
}
