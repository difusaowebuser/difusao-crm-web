import { CustomerForm } from '@/components/CustomerForm';
import { CustomerList } from '@/components/CustomerList';
import { gql } from '@/lib/graphql';
import type { CustomerPageData } from '@/lib/types';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 10;

const CUSTOMERS_PAGE_QUERY = /* GraphQL */ `
  query CustomersPage($offset: Int!, $limit: Int!) {
    customersPage(offset: $offset, limit: $limit) {
      items { id name phone email createdAt }
      total
      hasMore
    }
  }
`;

export default async function CustomersPage() {
  let firstPage: CustomerPageData = { items: [], total: 0, hasMore: false };
  let error: string | null = null;

  try {
    const data = await gql<{ customersPage: CustomerPageData }>(CUSTOMERS_PAGE_QUERY, {
      offset: 0,
      limit: PAGE_SIZE,
    });
    firstPage = data.customersPage;
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erro ao carregar clientes.';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <p className="text-sm text-muted">
          Cadastre clientes. Esses dados alimentam a matriz RFV.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-risk/40 bg-white p-4 text-sm text-risk">{error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-xl border border-line bg-white p-6">
          <CustomerList initial={firstPage} />
        </section>

        <aside className="space-y-6">
          <section className="rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Novo cliente</h2>
            <CustomerForm />
          </section>
        </aside>
      </div>
    </div>
  );
}
