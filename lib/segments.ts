/** Cores de cada segmento RFV, seguindo a paleta do Difusão CRM. */
export const SEGMENT_STYLE: Record<string, { bg: string; text: string }> = {
  Campeões: { bg: '#16845B', text: '#FFFFFF' },
  Fiéis: { bg: '#397FB8', text: '#FFFFFF' },
  'Potenciais fiéis': { bg: '#DCEBFA', text: '#263445' },
  Promissores: { bg: '#B8D6F0', text: '#263445' },
  Novos: { bg: '#E6F4EE', text: '#263445' },
  'Precisam de atenção': { bg: '#D69B36', text: '#FFFFFF' },
  'Em risco': { bg: '#D65B5B', text: '#FFFFFF' },
  Hibernando: { bg: '#A0AEC0', text: '#FFFFFF' },
  Perdidos: { bg: '#718096', text: '#FFFFFF' },
};

export const SEGMENT_ORDER = Object.keys(SEGMENT_STYLE);

export function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
