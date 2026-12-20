import { CustomerForm } from '@/components/CustomerForm';
import { CustomerList } from '@/components/CustomerList';
import { PurchaseForm } from '@/components/PurchaseForm';
import { gql } from '@/lib/graphql';
import type { Customer, CustomerPageData } from '@/lib/types';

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

const CUSTOMERS_QUERY = /* GraphQL */ `
  query Customers {
    customers { id name phone email createdAt }
  }
`;

export default async function CadastroPage() {
  let firstPage: CustomerPageData = { items: [], total: 0, hasMore: false };
  let allCustomers: Customer[] = [];
  let error: string | null = null;

  try {
    const [pageData, customersData] = await Promise.all([
      gql<{ customersPage: CustomerPageData }>(CUSTOMERS_PAGE_QUERY, { offset: 0, limit: PAGE_SIZE }),
      gql<{ customers: Customer[] }>(CUSTOMERS_QUERY),
    ]);
    firstPage = pageData.customersPage;
    allCustomers = customersData.customers;
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erro ao carregar clientes.';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Cadastro</h1>
        <p className="text-sm text-muted">
          Cadastre clientes e compras. Esses dados alimentam a matriz RFV.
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

          <section className="rounded-xl border border-line bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold">Nova compra</h2>
            <PurchaseForm customers={allCustomers} />
          </section>
        </aside>
      </div>
    </div>
  );
}
