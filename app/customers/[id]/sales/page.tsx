import Link from 'next/link';
import { gql } from '@/lib/graphql';
import { formatBRL } from '@/lib/segments';
import type { CustomerSalesData } from '@/lib/types';

export const dynamic = 'force-dynamic';

const CUSTOMER_SALES_QUERY = /* GraphQL */ `
  query CustomerSales($customerId: ID!) {
    customerSales(customerId: $customerId) {
      customer { id name phone email createdAt }
      purchases { id customerId amountCents purchasedAt }
      totalCents
      purchaseCount
    }
  }
`;

/** Converte AAAA-MM-DD para DD/MM/AAAA. */
function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

export default async function CustomerSalesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let data: CustomerSalesData | null = null;
  let error: string | null = null;

  try {
    const result = await gql<{ customerSales: CustomerSalesData }>(CUSTOMER_SALES_QUERY, {
      customerId: id,
    });
    data = result.customerSales;
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erro ao carregar as vendas.';
  }

  const averageCents =
    data && data.purchaseCount > 0 ? Math.round(data.totalCents / data.purchaseCount) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">
            {data ? `Vendas de ${data.customer.name}` : 'Vendas'}
          </h1>
          {data && (
            <p className="text-sm text-muted">
              {[data.customer.phone, data.customer.email].filter(Boolean).join(' · ') || 'Sem contato cadastrado'}
            </p>
          )}
        </div>
        <Link
          href="/customers"
          className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-brand hover:bg-brand-soft"
        >
          Voltar para Clientes
        </Link>
      </div>

      {error && (
        <div className="rounded-lg border border-risk/40 bg-white p-4 text-sm text-risk">{error}</div>
      )}

      {data && (
        <>
          <section className="grid gap-4 sm:grid-cols-3">
            <Stat label="Compras" value={String(data.purchaseCount)} />
            <Stat label="Valor total" value={formatBRL(data.totalCents)} />
            <Stat label="Ticket médio" value={formatBRL(averageCents)} />
          </section>

          <section className="rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Compras</h2>
            {data.purchases.length === 0 ? (
              <p className="text-sm text-muted">Nenhuma compra registrada para este cliente.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead className="text-xs uppercase text-muted">
                  <tr>
                    <th className="py-2 pr-3">Data</th>
                    <th className="py-2 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody>
                  {data.purchases.map((p) => (
                    <tr key={p.id} className="border-t border-line">
                      <td className="py-2 pr-3">{formatDate(p.purchasedAt)}</td>
                      <td className="py-2 text-right tabular-nums">{formatBRL(p.amountCents)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
