import { SEGMENT_ORDER, SEGMENT_STYLE, formatBRL } from '@/lib/segments';
import type { RfvMatrixData } from '@/lib/types';

const DAYS_LABEL = (days: number) => (days === 1 ? '1 dia' : `${days} dias`);

export function RfvMatrixView({ matrix }: { matrix: RfvMatrixData }) {
  const cellKey = (r: number, f: number) => `${r}-${f}`;
  const cellMap = new Map(matrix.cells.map((c) => [cellKey(c.r, c.f), c]));

  const segmentTotals = SEGMENT_ORDER.map((segment) => {
    const cells = matrix.cells.filter((c) => c.segment === segment);
    return {
      segment,
      count: cells.reduce((s, c) => s + c.count, 0),
      monetaryCents: cells.reduce((s, c) => s + c.monetaryCents, 0),
    };
  }).filter((t) => t.count > 0);

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-3">
        <Stat label="Clientes pontuados" value={String(matrix.scoredCount)} />
        <Stat label="Sem compras no período" value={String(matrix.unscored.length)} />
        <Stat label="Data de referência" value={matrix.referenceDate} />
      </section>

      <section className="rounded-xl border border-line bg-white p-6">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Matriz R × F</h2>
          <p className="text-xs text-muted">Linhas: recência (5 = mais recente). Colunas: frequência (5 = mais compras).</p>
        </div>

        <div className="overflow-x-auto">
          <div className="grid min-w-[560px] grid-cols-[auto_repeat(5,minmax(0,1fr))] gap-2">
            <div />
            {[1, 2, 3, 4, 5].map((f) => (
              <div key={`fh-${f}`} className="pb-1 text-center text-xs font-medium text-muted">
                F{f}
              </div>
            ))}

            {[5, 4, 3, 2, 1].map((r) => (
              <Row key={`r-${r}`} r={r} cellMap={cellMap} />
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="rounded-xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Segmentos</h2>
          <ul className="space-y-3">
            {segmentTotals.length === 0 && <li className="text-sm text-muted">Nenhum cliente com compras ainda.</li>}
            {segmentTotals.map((t) => (
              <li key={t.segment} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-sm"
                    style={{ background: SEGMENT_STYLE[t.segment]?.bg }}
                  />
                  {t.segment}
                </span>
                <span className="tabular-nums text-muted">
                  {t.count} · {formatBRL(t.monetaryCents)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-line bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Clientes</h2>
          {matrix.customers.length === 0 ? (
            <p className="text-sm text-muted">
              Cadastre clientes e compras em <a className="text-brand underline" href="/cadastro">Cadastro</a> para ver a matriz.
            </p>
          ) : (
            <div className="max-h-[420px] overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-white text-xs uppercase text-muted">
                  <tr>
                    <th className="py-2 pr-3">Cliente</th>
                    <th className="py-2 pr-3">R</th>
                    <th className="py-2 pr-3">F</th>
                    <th className="py-2 pr-3">M</th>
                    <th className="py-2 pr-3">Última compra</th>
                    <th className="py-2">Segmento</th>
                  </tr>
                </thead>
                <tbody>
                  {matrix.customers.map((c) => (
                    <tr key={c.customerId} className="border-t border-line">
                      <td className="py-2 pr-3 font-medium">{c.name}</td>
                      <td className="py-2 pr-3 tabular-nums">{c.r}</td>
                      <td className="py-2 pr-3 tabular-nums">{c.f}</td>
                      <td className="py-2 pr-3 tabular-nums">{c.m}</td>
                      <td className="py-2 pr-3 text-muted">{DAYS_LABEL(c.recencyDays)} atrás</td>
                      <td className="py-2">
                        <SegmentPill segment={c.segment} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Row({
  r,
  cellMap,
}: {
  r: number;
  cellMap: Map<string, RfvMatrixData['cells'][number]>;
}) {
  return (
    <>
      <div className="flex items-center pr-2 text-xs font-medium text-muted">R{r}</div>
      {[1, 2, 3, 4, 5].map((f) => {
        const cell = cellMap.get(`${r}-${f}`);
        const style = SEGMENT_STYLE[cell?.segment ?? ''] ?? { bg: '#F7F9FC', text: '#263445' };
        return (
          <div
            key={`${r}-${f}`}
            className="flex min-h-[88px] flex-col justify-between rounded-lg p-3"
            style={{ background: style.bg, color: style.text }}
            title={`${cell?.segment ?? ''}: ${cell?.count ?? 0} cliente(s)`}
          >
            <span className="text-[11px] font-medium opacity-90">{cell?.segment}</span>
            <div>
              <div className="text-2xl font-semibold tabular-nums">{cell?.count ?? 0}</div>
              <div className="text-[11px] opacity-90">{formatBRL(cell?.monetaryCents ?? 0)}</div>
            </div>
          </div>
        );
      })}
    </>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
