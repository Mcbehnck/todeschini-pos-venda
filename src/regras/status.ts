import type { Obra, Pendencia, StatusObra, Visita } from '../dados/tipos';

export const NOME_STATUS: Record<StatusObra, string> = {
  aguardando: 'Aguardando vistoria',
  pendencia: 'Obra com pendência',
  liberada: 'Liberada',
  montagem: 'Em montagem',
  assistencia: 'Assistência',
  concluida: 'Concluída',
};

/** Ordem dos filtros na lista. */
export const ORDEM_STATUS: StatusObra[] = [
  'aguardando',
  'pendencia',
  'liberada',
  'montagem',
  'assistencia',
  'concluida',
];

/**
 * Status calculado da obra. A primeira regra verdadeira vence:
 * 1. Assistência: pendência aberta da fase Montagem.
 * 2. Obra com pendência: pendência aberta da fase Cliente.
 * 3. Concluída: entrega técnica feita.
 * 4. Em montagem: montagem dos ambientes ou vistoria pós-montagem feita.
 * 5. Liberada: vistoria pré-montagem ou entrega dos ambientes feita.
 * 6. Aguardando vistoria.
 */
export function statusDaObra(obra: Obra, visitas: Visita[], pendencias: Pendencia[]): StatusObra {
  const abertas = pendencias.filter((p) => p.obra_id === obra.id && !p.resolvida_em);
  if (abertas.some((p) => p.fase === 'montagem')) return 'assistencia';
  if (abertas.some((p) => p.fase === 'cliente')) return 'pendencia';

  const feitas = new Set(visitas.filter((v) => v.obra_id === obra.id && v.feita).map((v) => v.tipo));
  if (feitas.has('entrega_tecnica')) return 'concluida';
  if (feitas.has('montagem') || feitas.has('vistoria_pos')) return 'montagem';
  if (feitas.has('vistoria_pre') || feitas.has('entrega_ambientes')) return 'liberada';
  return 'aguardando';
}
