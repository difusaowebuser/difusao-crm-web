'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { gql } from '@/lib/graphql';
import { SEGMENT_STYLE } from '@/lib/segments';
import type { RfvCustomer, RfvCustomerPageData } from '@/lib/types';

const PAGE_SIZE = 10;
const SEARCH_DELAY_MS = 300;

const PAGE_QUERY = /* GraphQL */ `
  query RfvCustomersPage($referenceDate: String, $search: String, $offset: Int!, $limit: Int!) {
    rfvCustomersPage(referenceDate: $referenceDate, search: $search, offset: $offset, limit: $limit) {
      items { customerId name phone recencyDays frequency monetaryCents r f m segment }
      total
      hasMore
    }
  }
`;

const DAYS_LABEL = (days: number) => (days === 1 ? '1 dia' : `${days} dias`);

interface RfvCustomersCardProps {
  /** AAAA-MM-DD; se omitido, o servidor usa a data de hoje. */
  referenceDate?: string;
  initial: RfvCustomerPageData;
  /** Mostra o campo de busca por nome ou telefone. */
  withSearch?: boolean;
  /** Mostra o botão "Ver vendas" em cada linha. */
  withSalesLink?: boolean;
}

export function RfvCustomersCard({
  referenceDate,
  initial,
  withSearch = false,
  withSalesLink = false,
}: RfvCustomersCardProps) {
  const [search, setSearch] = useState('');
  const [term, setTerm] = useState('');
  const [items, setItems] = useState<RfvCustomer[]>(initial.items);
  const [total, setTotal] = useState(initial.total);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef(0);
  const lastTermRef = useRef('');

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
        const data = await gql<{ rfvCustomersPage: RfvCustomerPageData }>(PAGE_QUERY, {
          referenceDate: referenceDate ?? null,
          search: query || null,
          offset,
          limit: PAGE_SIZE,
        });
        if (requestId !== requestRef.current) return;
        const page = data.rfvCustomersPage;
        setItems((prev) => (replace ? page.items : [...prev, ...page.items]));
        setTotal(page.total);
        setHasMore(page.hasMore);
      } catch (e) {
        if (requestId !== requestRef.current) return;
        setError(e instanceof Error ? e.message : 'Erro ao carregar clientes.');
      } finally {
        if (requestId === requestRef.current) setLoading(false);
      }
    },
    [referenceDate],
  );

  // Nova busca volta para a primeira página
  useEffect(() => {
    if (term === lastTermRef.current) return;
    lastTermRef.current = term;
    loadPage(term, 0, true);
  }, [term, loadPage]);

  // Quando o servidor envia dados novos (nova data de referência ou refresh), usa a primeira página vinda dele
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

  // Carrega a próxima página quando o final da lista fica visível dentro do card
  useEffect(() => {
    const root = scrollRef.current;
    const el = sentinelRef.current;
    if (!root || !el || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadPage(term, items.length, false);
      },
      { root, rootMargin: '120px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, loading, items.length, term, loadPage]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Clientes ({total})</h2>
        {withSearch && (
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome ou telefone"
            aria-label="Buscar clientes"
            className="w-full max-w-xs rounded-lg border border-line bg-white px-3 py-2 text-sm outline-none focus:border-brand"
          />
        )}
      </div>

      {error && <p className="text-sm text-risk">{error}</p>}

      {items.length === 0 && !loading ? (
        <p className="text-sm text-muted">
          {term ? 'Nenhum cliente encontrado para essa busca.' : 'Cadastre clientes e compras para ver a matriz.'}
        </p>
      ) : (
        <div ref={scrollRef} className="max-h-[420px] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white text-xs uppercase text-muted">
              <tr>
                <th className="py-2 pr-3">Cliente</th>
                <th className="py-2 pr-3">R</th>
                <th className="py-2 pr-3">F</th>
                <th className="py-2 pr-3">M</th>
                <th className="py-2 pr-3">Última compra</th>
                <th className="py-2 pr-3">Segmento</th>
                {withSalesLink && <th className="py-2" />}
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.customerId} className="border-t border-line">
                  <td className="py-2 pr-3 font-medium">{c.name}</td>
                  <td className="py-2 pr-3 tabular-nums">{c.r}</td>
                  <td className="py-2 pr-3 tabular-nums">{c.f}</td>
                  <td className="py-2 pr-3 tabular-nums">{c.m}</td>
                  <td className="py-2 pr-3 text-muted">{DAYS_LABEL(c.recencyDays)} atrás</td>
                  <td className="py-2 pr-3">
                    <SegmentPill segment={c.segment} />
                  </td>
                  {withSalesLink && (
                    <td className="py-2 text-right">
                      <Link
                        href={`/customers/${c.customerId}/sales`}
                        className="rounded-md border border-line px-3 py-1 text-xs font-medium text-brand hover:bg-brand-soft"
                      >
                        Ver vendas
                      </Link>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          <div ref={sentinelRef} className="h-1" />
        </div>
      )}

      <div className="flex items-center justify-center text-sm text-muted">
        {loading ? (
          'Carregando…'
        ) : hasMore ? (
          <button
            type="button"
            onClick={() => loadPage(term, items.length, false)}
            className="rounded-lg border border-line px-4 py-2 font-medium text-brand hover:bg-brand-soft"
          >
            Carregar mais
          </button>
        ) : items.length > 0 ? (
          'Todos os clientes foram carregados.'
        ) : null}
      </div>
    </div>
  );
}

function SegmentPill({ segment }: { segment: string }) {
  const style = SEGMENT_STYLE[segment] ?? { bg: '#E2E8F0', text: '#263445' };
  return (
    <span className="rounded-full px-2 py-0.5 text-xs font-medium" style={{ background: style.bg, color: style.text }}>
      {segment}
    </span>
  );
}
