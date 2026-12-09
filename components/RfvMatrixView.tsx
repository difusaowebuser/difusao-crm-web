'use client';

import { Canvas, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { SEGMENT_ORDER, SEGMENT_STYLE, formatBRL } from '@/lib/segments';
import type { RfvCustomer, RfvMatrixData } from '@/lib/types';

const DAYS_LABEL = (days: number) => (days === 1 ? '1 dia' : `${days} dias`);

/** Coordenadas 1..5 mapeadas para o cubo centrado na origem (-2..2). */
const toPos = (p: { r: number; f: number; m: number }): [number, number, number] => [p.r - 3, p.f - 3, p.m - 3];

interface CubePoint {
  key: string;
  r: number;
  f: number;
  m: number;
  segment: string;
  count: number;
  monetaryCents: number;
  customers: RfvCustomer[];
}

/** Agrupa clientes por combinação (R, F, M): cada ponto do cubo é uma combinação. */
function buildPoints(customers: RfvCustomer[]): CubePoint[] {
  const map = new Map<string, CubePoint>();
  for (const c of customers) {
    const key = `${c.r}-${c.f}-${c.m}`;
    const point = map.get(key) ?? {
      key,
      r: c.r,
      f: c.f,
      m: c.m,
      segment: c.segment,
      count: 0,
      monetaryCents: 0,
      customers: [],
    };
    point.count += 1;
    point.monetaryCents += c.monetaryCents;
    point.customers.push(c);
    map.set(key, point);
  }
  return [...map.values()];
}

export function RfvMatrixView({ matrix }: { matrix: RfvMatrixData }) {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [cameraKey, setCameraKey] = useState(0);

  const points = useMemo(() => buildPoints(matrix.customers), [matrix.customers]);
  const hovered = points.find((p) => p.key === hoveredKey) ?? null;
  const selected = points.find((p) => p.key === selectedKey) ?? null;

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
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Cubo RFM</h2>
            <p className="text-xs text-muted">
              X: recência (5 = mais recente) · Y: frequência (5 = mais compras) · Z: valor (5 = maior gasto)
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCameraKey((k) => k + 1);
              setSelectedKey(null);
            }}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-brand hover:bg-brand-soft"
          >
            Resetar câmera
          </button>
        </div>

        {matrix.customers.length === 0 ? (
          <div className="flex h-[480px] items-center justify-center rounded-xl border border-dashed border-line bg-canvas text-center text-sm text-muted sm:h-[560px]">
            Nenhum cliente com compras até a data de referência. Cadastre clientes e compras em{' '}
            <a className="ml-1 text-brand underline" href="/cadastro">
              Cadastro
            </a>
            .
          </div>
        ) : (
          <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-line bg-white sm:h-[560px]">
            <Canvas
              key={cameraKey}
              camera={{ position: [7, 5.5, 8], fov: 38 }}
              dpr={[1, 2]}
              onPointerMissed={() => setSelectedKey(null)}
            >
              <CubeScene
                points={points}
                hovered={hovered}
                selectedKey={selectedKey}
                onHover={setHoveredKey}
                onSelect={(key) => setSelectedKey((prev) => (prev === key ? null : key))}
              />
            </Canvas>
          </div>
        )}

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs">
          {segmentTotals.map((t) => (
            <span key={t.segment} className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded-sm" style={{ background: SEGMENT_STYLE[t.segment]?.bg }} />
              {t.segment}
            </span>
          ))}
        </div>

        <div className="mt-4 rounded-lg bg-canvas p-4 text-sm">
          {selected ? (
            <CellDetail point={selected} onClose={() => setSelectedKey(null)} />
          ) : (
            <p className="text-muted">Passe o mouse sobre um ponto para ver o resumo. Clique para listar os clientes dessa combinação.</p>
          )}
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

interface CubeSceneProps {
  points: CubePoint[];
  hovered: CubePoint | null;
  selectedKey: string | null;
  onHover: (key: string | null) => void;
  onSelect: (key: string) => void;
}

function CubeScene({ points, hovered, selectedKey, onHover, onSelect }: CubeSceneProps) {
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(5, 5, 5)), []);
  const sphere = useMemo(() => new THREE.SphereGeometry(1, 24, 16), []);

  return (
    <>
      <color attach="background" args={['#FFFFFF']} />
      <ambientLight intensity={0.9} />
      <directionalLight position={[5, 8, 6]} intensity={0.6} />

      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#B8C7D9" />
      </lineSegments>

      <AxisGuides />

      {points.map((p) => (
        <PointMesh
          key={p.key}
          point={p}
          sphere={sphere}
          hovered={hovered?.key === p.key}
          selected={selectedKey === p.key}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}

      {hovered && <Tooltip point={hovered} />}

      <OrbitControls enableDamping dampingFactor={0.08} minDistance={5} maxDistance={20} />
    </>
  );
}

interface PointMeshProps {
  point: CubePoint;
  sphere: THREE.SphereGeometry;
  hovered: boolean;
  selected: boolean;
  onHover: (key: string | null) => void;
  onSelect: (key: string) => void;
}

function PointMesh({ point, sphere, hovered, selected, onHover, onSelect }: PointMeshProps) {
  const style = SEGMENT_STYLE[point.segment] ?? { bg: '#718096', text: '#FFFFFF' };
  const radius = (0.16 + 0.07 * Math.sqrt(point.count)) * (hovered ? 1.3 : 1);

  return (
    <mesh
      position={toPos(point)}
      scale={radius}
      geometry={sphere}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        onHover(point.key);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = 'auto';
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect(point.key);
      }}
    >
      <meshStandardMaterial
        color={style.bg}
        emissive={style.bg}
        emissiveIntensity={selected ? 0.45 : 0.12}
        roughness={0.4}
      />
    </mesh>
  );
}

function Tooltip({ point }: { point: CubePoint }) {
  return (
    <Html position={toPos(point)} zIndexRange={[100, 0]} style={{ pointerEvents: 'none' }}>
      <div className="-translate-x-1/2 -translate-y-full mb-4 w-52 rounded-lg border border-line bg-white p-3 text-xs shadow-lg">
        <p className="mb-1 font-semibold text-ink">{point.segment}</p>
        <p className="text-muted">
          Clientes: <span className="font-medium text-ink">{point.count}</span>
        </p>
        <p className="text-muted">
          Valor: <span className="font-medium text-ink">{formatBRL(point.monetaryCents)}</span>
        </p>
        <p className="text-muted">
          R{point.r} · F{point.f} · M{point.m}
        </p>
      </div>
    </Html>
  );
}

function AxisGuides() {
  const ticks = [1, 2, 3, 4, 5];
  const label = 'rounded bg-white/80 px-1.5 py-0.5 text-xs font-semibold text-brand whitespace-nowrap';
  const tick = 'text-[10px] text-muted';

  return (
    <>
      {ticks.map((v) => (
        <Html key={`tr-${v}`} position={[v - 3, -2.85, 2.85]} center style={{ pointerEvents: 'none' }}>
          <span className={tick}>{v}</span>
        </Html>
      ))}
      {ticks.map((v) => (
        <Html key={`tf-${v}`} position={[-2.85, v - 3, 2.85]} center style={{ pointerEvents: 'none' }}>
          <span className={tick}>{v}</span>
        </Html>
      ))}
      {ticks.map((v) => (
        <Html key={`tm-${v}`} position={[2.85, -2.85, v - 3]} center style={{ pointerEvents: 'none' }}>
          <span className={tick}>{v}</span>
        </Html>
      ))}

      <Html position={[0, -3.4, 2.85]} center style={{ pointerEvents: 'none' }}>
        <span className={label}>R · Recência</span>
      </Html>
      <Html position={[-3.5, 0, 2.85]} center style={{ pointerEvents: 'none' }}>
        <span className={label}>F · Frequência</span>
      </Html>
      <Html position={[2.85, -3.4, 0]} center style={{ pointerEvents: 'none' }}>
        <span className={label}>M · Valor</span>
      </Html>
    </>
  );
}

function CellDetail({ point, onClose }: { point: CubePoint; onClose: () => void }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SegmentPill segment={point.segment} />
          <span className="text-muted">
            R{point.r} · F{point.f} · M{point.m} · {point.count} cliente(s) · {formatBRL(point.monetaryCents)}
          </span>
        </div>
        <button type="button" onClick={onClose} className="text-xs font-medium text-brand hover:underline">
          Fechar
        </button>
      </div>
      <ul className="divide-y divide-line">
        {point.customers.map((c) => (
          <li key={c.customerId} className="flex flex-wrap justify-between gap-2 py-2">
            <span className="font-medium">{c.name}</span>
            <span className="text-muted">
              {DAYS_LABEL(c.recencyDays)} atrás · {c.frequency} compra(s) · {formatBRL(c.monetaryCents)}
            </span>
          </li>
        ))}
      </ul>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
