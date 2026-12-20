import Link from 'next/link';
import { DeleteOrderButton } from '@/components/DeleteOrderButton';
import { OrderEditForm } from '@/components/OrderEditForm';
import { gql } from '@/lib/graphql';
import { formatBRL } from '@/lib/segments';
import type { Order } from '@/lib/types';

export const dynamic = 'force-dynamic';

const ORDER_QUERY = /* GraphQL */ `
  query Order($id: ID!) {
    order(id: $id) { id customerId customerName amountCents purchasedAt }
  }
`;

/** Converte AAAA-MM-DD para DD/MM/AAAA. */
function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let order: Order | null = null;
  let error: string | null = null;

  try {
    const data = await gql<{ order: Order }>(ORDER_QUERY, { id });
    order = data.order;
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erro ao carregar a venda.';
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {order ? `Venda de ${formatDate(order.purchasedAt)}` : 'Venda'}
          </h1>
          {order && (
            <p className="text-sm text-muted">
              {order.customerName} · {formatBRL(order.amountCents)}
            </p>
          )}
        </div>
        <Link
          href="/orders"
          className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-brand hover:bg-brand-soft"
        >
          Voltar para Pedidos
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-risk/40 bg-white p-4 text-sm text-risk">{error}</div>
      )}

      {order && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Dados da venda</h2>
            <OrderEditForm order={order} />
          </section>

          <aside className="space-y-6">
            <section className="rounded-xl border border-line bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold">Cliente</h2>
              <p className="font-medium">{order.customerName}</p>
              <Link
                href={`/customers/${order.customerId}/sales`}
                className="mt-3 inline-block text-sm font-medium text-brand hover:underline"
              >
                Ver todas as vendas deste cliente
              </Link>
            </section>
            <section className="rounded-xl border border-line bg-white p-6">
              <h2 className="mb-4 text-lg font-semibold">Ações</h2>
              <DeleteOrderButton orderId={order.id} />
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
