"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gql } from "@/lib/graphql";
import type { Customer, CustomerPageData } from "@/lib/types";

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 300;

const PAGE_QUERY = /* GraphQL */ `
  query CustomersPage($search: String, $offset: Int!, $limit: Int!) {
    customersPage(search: $search, offset: $offset, limit: $limit) {
      items {
        id
        name
        phone
        email
        createdAt
      }
      total
      hasMore
    }
  }
`;

export function CustomerList({ initial }: { initial: CustomerPageData }) {
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [items, setItems] = useState<Customer[]>(initial.items);
  const [total, setTotal] = useState(initial.total);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);
  const lastTermRef = useRef("");

  // Espera o usuário parar de digitar antes de buscar
  useEffect(() => {
    const timer = setTimeout(() => setTerm(search.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const loadPage = useCallback(
    async (query: string, offset: number, replace: boolean) => {
      const requestId = ++requestRef.current;
      setLoading(true);
      setError(null);
      try {
        const data = await gql<{ customersPage: CustomerPageData }>(
          PAGE_QUERY,
          {
            search: query || null,
            offset,
            limit: PAGE_SIZE,
          },
        );
        if (requestId !== requestRef.current) return;
        const page = data.customersPage;
        setItems((prev) => (replace ? page.items : [...prev, ...page.items]));
        setTotal(page.total);
        setHasMore(page.hasMore);
      } catch (e) {
        if (requestId !== requestRef.current) return;
        setError(e instanceof Error ? e.message : "Erro ao carregar clientes.");
      } finally {
        if (requestId === requestRef.current) setLoading(false);
      }
    },
    [],
  );

  // Nova busca volta para a primeira página
  useEffect(() => {
    if (term === lastTermRef.current) return;
    lastTermRef.current = term;
    loadPage(term, 0, true);
  }, [term, loadPage]);

  // Quando o servidor envia dados novos (após cadastrar), recarrega a lista
  useEffect(() => {
    if (term) {
      loadPage(term, 0, true);
      return;
    }
    setItems(initial.items);
    setTotal(initial.total);
    setHasMore(initial.hasMore);
    // `term` fica de fora de propósito: esta sincronização só deve rodar quando o servidor mandar dados novos
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial, loadPage]);

  // Carrega a próxima página quando o final da lista fica visível
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadPage(term, items.length, false);
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, items.length, term, loadPage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Clientes ({total})</h2>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome ou telefone"
          aria-label="Buscar clientes"
          className="w-full max-w-xs rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand"
        />
      </div>

      {error && <p className="text-sm text-risk">{error}</p>}

      {items.length === 0 && !loading ? (
        <p className="text-sm text-muted">
          {term
            ? "Nenhum cliente encontrado para essa busca."
            : "Nenhum cliente cadastrado."}
        </p>
      ) : (
        <ul className="divide-y divide-line text-sm">
          {items.map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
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

      <div ref={sentinelRef} className="h-1" />

      <div className="flex items-center justify-center text-sm text-muted">
        {loading ? (
          "Carregando…"
        ) : hasMore ? (
          <button
            type="button"
            onClick={() => loadPage(term, items.length, false)}
            className="rounded-lg border border-line px-4 py-2 font-medium text-brand hover:bg-brand-soft"
          >
            Carregar mais
          </button>
        ) : items.length > 0 ? (
          "Todos os clientes foram carregados."
        ) : null}
      </div>
    </div>
  );
}
