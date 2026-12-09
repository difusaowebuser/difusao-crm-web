import { RfvMatrixView } from '@/components/RfvMatrixView';
import { gql } from '@/lib/graphql';
import type { RfvMatrixData } from '@/lib/types';

export const dynamic = 'force-dynamic';

const RFV_QUERY = /* GraphQL */ `
  query RfvMatrix($referenceDate: String) {
    rfvMatrix(referenceDate: $referenceDate) {
      referenceDate
      scoredCount
      cells { r f segment count monetaryCents }
      customers { customerId name recencyDays frequency monetaryCents r f m segment }
      unscored { id name createdAt }
    }
  }
`;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  const { data } = await searchParams;
  const referenceDate = data && /^\d{4}-\d{2}-\d{2}$/.test(data) ? data : undefined;

  let matrix: RfvMatrixData | null = null;
  let error: string | null = null;

  try {
    const result = await gql<{ rfvMatrix: RfvMatrixData }>(RFV_QUERY, { referenceDate });
    matrix = result.rfvMatrix;
  } catch (e) {
    error = e instanceof Error ? e.message : 'Erro ao carregar a matriz.';
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Matriz RFV</h1>
        <p className="text-sm text-muted">
          Recência (quanto tempo desde a última compra), frequência (quantas compras) e valor (quanto foi gasto).
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-risk/40 bg-white p-4 text-sm text-risk">
          {error}. Verifique se a API está em execução.
        </div>
      )}

      {matrix && <RfvMatrixView matrix={matrix} />}
    </div>
  );
}
