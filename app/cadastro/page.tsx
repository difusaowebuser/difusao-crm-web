import { CustomerForm } from "@/components/CustomerForm";
import { PurchaseForm } from "@/components/PurchaseForm";
import { gql } from "@/lib/graphql";
import type { Customer } from "@/lib/types";
import Link from "next/link";

export const dynamic = "force-dynamic";

const CUSTOMERS_QUERY = /* GraphQL */ `
  query Customers {
    customers {
      id
      name
      phone
      email
      createdAt
    }
  }
`;

export default async function CadastroPage() {
  let customers: Customer[] = [];
  let error: string | null = null;

  try {
    const data = await gql<{ customers: Customer[] }>(CUSTOMERS_QUERY);
    customers = data.customers;
  } catch (e) {
    error = e instanceof Error ? e.message : "Erro ao carregar clientes.";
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
        <div className="rounded-lg border border-risk/40 bg-white p-4 text-sm text-risk">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Novo cliente</h2>
          <CustomerForm />
        </section>

        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Nova compra</h2>
          <PurchaseForm customers={customers} />
        </section>
      </div>

      <section className="rounded-xl border border-line bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">
          Clientes ({customers.length})
        </h2>
        {customers.length === 0 ? (
          <p className="text-sm text-muted">Nenhum cliente cadastrado.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {customers.map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <span className="font-medium">{c.name}</span>
                <div className="flex items-center gap-3">
                  {c.phone && c.email ? (
                    <span className="text-muted">
                      {[c.phone, c.email].filter(Boolean).join(" · ") || "—"}
                    </span>
                  ) : c.phone ? (
                    <span className="text-muted">{c.phone}</span>
                  ) : c.email ? (
                    <span className="text-muted">{c.email}</span>
                  ) : null}
                  <Link
                    href={`/customers/${c.id}/sales`}
                    className="rounded-md border border-line px-3 py-1 text-xs font-medium text-brand hover:bg-brand-soft"
                  >
                    Ver vendas
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
