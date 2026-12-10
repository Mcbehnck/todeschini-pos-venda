import type { Fase, TipoVisita, Visita } from '../dados/tipos';
import { chaveTempo, hoje } from './datas';

/** Tipos de visita na sequência da obra. */
export const SEQUENCIA_VISITAS: TipoVisita[] = [
  'vistoria_pre',
  'entrega_ambientes',
  'montagem',
  'vistoria_pos',
  'entrega_tecnica',
];

export const NOME_VISITA: Record<TipoVisita, string> = {
  vistoria_pre: 'Vistoria pré-montagem',
  entrega_ambientes: 'Entrega dos ambientes',
  montagem: 'Montagem dos ambientes',
  vistoria_pos: 'Vistoria pós-montagem',
  entrega_tecnica: 'Entrega técnica',
};

/** Nome curto, para a grade da agenda. */
export const NOME_CURTO_VISITA: Record<TipoVisita, string> = {
  vistoria_pre: 'Vistoria pré',
  entrega_ambientes: 'Entrega',
  montagem: 'Montagem',
  vistoria_pos: 'Vistoria pós',
  entrega_tecnica: 'Entrega técnica',
};

/** Fase das pendências que uma visita pode encontrar. */
export function faseDaVisita(tipo: TipoVisita): Fase {
  return tipo === 'vistoria_pre' || tipo === 'entrega_ambientes' ? 'cliente' : 'montagem';
}

export const TIPOS_PENDENCIA: Record<Fase, string[]> = {
  cliente: [
    'Ponto hidráulico',
    'Ponto elétrico',
    'Gás',
    'Piso',
    'Pintura',
    'Gesso ou forro',
    'Medida diferente do projeto',
    'Outro',
  ],
  montagem: ['Peça avariada', 'Peça faltando', 'Ajuste de porta ou gaveta', 'Acabamento', 'Outro'],
};

export const NOME_FASE: Record<Fase, string> = { cliente: 'Cliente', montagem: 'Montagem' };

/** Próximo tipo da sequência, ou null depois da entrega técnica. */
export function proximoTipo(tipo: TipoVisita): TipoVisita | null {
  const i = SEQUENCIA_VISITAS.indexOf(tipo);
  return i >= 0 && i < SEQUENCIA_VISITAS.length - 1 ? SEQUENCIA_VISITAS[i + 1] : null;
}

export function ordenarVisitas(visitas: Visita[]): Visita[] {
  return [...visitas].sort((a, b) =>
    chaveTempo(a.data, a.hora).localeCompare(chaveTempo(b.data, b.hora)),
  );
}

/** Próxima visita agendada (não feita) de hoje em diante; se não houver, a agendada mais antiga. */
export function proximaVisita(visitas: Visita[], referencia = hoje()): Visita | null {
  const agendadas = ordenarVisitas(visitas.filter((v) => !v.feita));
  return agendadas.find((v) => v.data >= referencia) ?? agendadas[0] ?? null;
}
