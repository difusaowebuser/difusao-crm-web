import { CustomerForm } from '@/components/CustomerForm';
import { RfvCustomersCard } from '@/components/RfvCustomersCard';
import { gql } from '@/lib/graphql';
import type { RfvCustomerPageData } from '@/lib/types';

export const dynamic = 'force-dynamic';

const PAGE_SIZE = 10;

const RFV_CUSTOMERS_PAGE_QUERY = /* GraphQL */ `
  query RfvCustomersPage($offset: Int!, $limit: Int!) {
    rfvCustomersPage(offset: $offset, limit: $limit) {
      items { customerId name phone recencyDays frequency monetaryCents r f m segment }
      total
      hasMore
    }
  }
`;

export default async function CustomersPage() {
  let firstPage: RfvCustomerPageData = { items: [], total: 0, hasMore: false };
  let error: string | null = null;

  try {
    const data = await gql<{ rfvCustomersPage: RfvCustomerPageData }>(RFV_CUSTOMERS_PAGE_QUERY, {
      offset: 0,
      limit: PAGE_SIZE,
    });
    firstPage = data.rfvCustomersPage;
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
          <RfvCustomersCard initial={firstPage} withSearch withSalesLink />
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
