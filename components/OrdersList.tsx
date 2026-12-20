"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { gql } from "@/lib/graphql";
import { formatBRL } from "@/lib/segments";
import type { Order, OrderPageData } from "@/lib/types";

const PAGE_SIZE = 10;

const PAGE_QUERY = /* GraphQL */ `
  query OrdersPage($from: String, $to: String, $offset: Int!, $limit: Int!) {
    ordersPage(from: $from, to: $to, offset: $offset, limit: $limit) {
      items {
        id
        customerId
        customerName
        amountCents
        purchasedAt
      }
      total
      totalCents
      hasMore
    }
  }
`;

/** Converte AAAA-MM-DD para DD/MM/AAAA. */
function formatDate(iso: string): string {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
}

export function OrdersList({ initial }: { initial: OrderPageData }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [items, setItems] = useState<Order[]>(initial.items);
  const [total, setTotal] = useState(initial.total);
  const [totalCents, setTotalCents] = useState(initial.totalCents);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);
  // Filtro atualmente aplicado, no formato "from|to"
  const appliedRef = useRef("|");

  const loadPage = useCallback(
    async (start: string, end: string, offset: number, replace: boolean) => {
      const requestId = ++requestRef.current;
      setLoading(true);
      setError(null);
      try {
        const data = await gql<{ ordersPage: OrderPageData }>(PAGE_QUERY, {
          from: start || null,
          to: end || null,
          offset,
          limit: PAGE_SIZE,
        });
        if (requestId !== requestRef.current) return;
        const page = data.ordersPage;
        setItems((prev) => (replace ? page.items : [...prev, ...page.items]));
        setTotal(page.total);
        setTotalCents(page.totalCents);
        setHasMore(page.hasMore);
      } catch (e) {
        if (requestId !== requestRef.current) return;
        setError(e instanceof Error ? e.message : "Erro ao carregar pedidos.");
      } finally {
        if (requestId === requestRef.current) setLoading(false);
      }
    },
    [],
  );

  // Mudança de filtro volta para a primeira página
  useEffect(() => {
    const key = `${from}|${to}`;
    if (key === appliedRef.current) return;
    appliedRef.current = key;

    if (from && to && from > to) {
      requestRef.current++;
      setLoading(false);
      setError("A data inicial não pode ser maior que a final.");
      return;
    }
    loadPage(from, to, 0, true);
  }, [from, to, loadPage]);

  // Após router.refresh(), recarrega respeitando o filtro atual
  useEffect(() => {
    const [start, end] = appliedRef.current.split("|");
    if (start || end) {
      loadPage(start, end, 0, true);
      return;
    }
    setItems(initial.items);
    setTotal(initial.total);
    setTotalCents(initial.totalCents);
    setHasMore(initial.hasMore);
  }, [initial, loadPage]);

  // Carrega a próxima página quando o final da lista fica visível
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        const [start, end] = appliedRef.current.split("|");
        loadPage(start, end, items.length, false);
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, items.length, loadPage]);

  const hasFilter = Boolean(from || to);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Pedidos ({total})</h2>
          <p className="text-sm text-muted">
            Total no período: {formatBRL(totalCents)}
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="space-y-1 text-sm">
            <span className="font-medium">De</span>
            <input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => setFrom(e.target.value)}
              className="block rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          <label className="space-y-1 text-sm">
            <span className="font-medium">Até</span>
            <input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => setTo(e.target.value)}
              className="block rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand"
            />
          </label>
          {hasFilter && (
            <button
              type="button"
              onClick={() => {
                setFrom("");
                setTo("");
              }}
              className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-brand hover:bg-brand-soft"
            >
              Limpar
            </button>
          )}
        </div>
      </div>

      {error && <p className="text-sm text-risk">{error}</p>}

      {items.length === 0 && !loading ? (
        <p className="text-sm text-muted">
          {hasFilter
            ? "Nenhum pedido no período selecionado."
            : "Nenhum pedido registrado."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase text-muted">
              <tr>
                <th className="py-2 pr-3">Valor</th>
                <th className="py-2 pr-3">Cliente</th>
                <th className="py-2 pr-3">Data</th>
                <th className="py-2 pr-3 text-right">Ação</th>
              </tr>
            </thead>
            <tbody>
              {items.map((o) => (
                <tr key={o.id} className="border-t border-line">
                  <td className="py-2 pr-3 tabular-nums">
                    {formatBRL(o.amountCents)}
                  </td>
                  <td className="py-2 pr-3 font-medium">{o.customerName}</td>
                  <td className="whitespace-nowrap py-2 pr-3">
                    {formatDate(o.purchasedAt)}
                  </td>
                  <td className="py-2 text-right">
                    <Link
                      href={`/orders/${o.id}`}
                      className="rounded-md border border-line px-3 py-1 text-xs font-medium text-brand hover:bg-brand-soft"
                    >
                      Ver detalhes
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div ref={sentinelRef} className="h-1" />

      <div className="flex items-center justify-center text-sm text-muted">
        {loading ? (
          "Carregando…"
        ) : hasMore ? (
          <button
            type="button"
            onClick={() => {
              const [start, end] = appliedRef.current.split("|");
              loadPage(start, end, items.length, false);
            }}
            className="rounded-lg border border-line px-4 py-2 font-medium text-brand hover:bg-brand-soft"
          >
            Carregar mais
          </button>
        ) : items.length > 0 ? (
          "Todos os pedidos foram carregados."
        ) : null}
      </div>
    </div>
  );
}
