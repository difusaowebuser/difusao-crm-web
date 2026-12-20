import { OrdersList } from '@/components/OrdersList';
import { PurchaseForm } from '@/components/PurchaseForm';
import { gql } from '@/lib/graphql';
import type { Customer, OrderPageData } from '@/lib/types';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 10;

const ORDERS_PAGE_QUERY = /* GraphQL */ `
  query OrdersPage($offset: Int!, $limit: Int!) {
    ordersPage(offset: $offset, limit: $limit) {
      items { id customerId customerName amountCents purchasedAt }
      total
      totalCents
      hasMore
    }
  }
`;

const CUSTOMERS_QUERY = /* GraphQL */ `
  query Customers {
    customers { id name phone email createdAt }
  }
`;

export default async function OrdersPage() {
  let firstPage: OrderPageData = { items: [], total: 0, totalCents: 0, hasMore: false };
  let customers: Customer[] = [];
  let error: string | null = null;

  try {
    const [ordersData, customersData] = await Promise.all([
      gql<{ ordersPage: OrderPageData }>(ORDERS_PAGE_QUERY, { offset: 0, limit: PAGE_SIZE }),
      gql<{ customers: Customer[] }>(CUSTOMERS_QUERY),
    ]);
    firstPage = ordersData.ordersPage;
    customers = customersData.customers;
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erro ao carregar pedidos.';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Pedidos</h1>
        <p className="text-sm text-muted">
          Todas as compras registradas. Filtre por período para ver o total de cada intervalo.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-risk/40 bg-white p-4 text-sm text-risk">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-xl border border-line bg-white p-6">
          <OrdersList initial={firstPage} />
        </section>

        <aside className="space-y-6">
          <section className="rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Nova compra</h2>
            <PurchaseForm customers={customers} />
          </section>
        </aside>
      </div>
    </div>
  );
}
