import type { DataISO, Hora, Id, Visita } from '../dados/tipos';
import { ordenarVisitas } from './visitas';

export interface Disponibilidade {
  /** Visitas do montador naquele dia (sem contar a que está sendo editada). */
  noDia: Visita[];
  /** Visitas no mesmo horário. */
  noHorario: Visita[];
}

export function disponibilidade(
  visitas: Visita[],
  montadorId: Id | null,
  data: DataISO,
  hora: Hora | null,
  ignorarId?: Id,
): Disponibilidade {
  if (!montadorId || !data) return { noDia: [], noHorario: [] };
  const noDia = ordenarVisitas(
    visitas.filter((v) => v.montador_id === montadorId && v.data === data && v.id !== ignorarId),
  );
  return { noDia, noHorario: hora ? noDia.filter((v) => v.hora === hora) : [] };
}

/** Visitas de cada montador num dia. Montadores sem visita estão livres. */
export function agendaDoDia(visitas: Visita[], montadorIds: Id[], data: DataISO): Map<Id, Visita[]> {
  const mapa = new Map<Id, Visita[]>(montadorIds.map((id) => [id, []]));
  for (const v of ordenarVisitas(visitas)) {
    if (v.data !== data || !v.montador_id) continue;
    mapa.get(v.montador_id)?.push(v);
  }
  return mapa;
}

/** Primeiro horário livre do montador no dia, a partir de `aPartirDe`. Sem montador, devolve `aPartirDe`. */
export function primeiroHorarioLivre(
  visitas: Visita[],
  montadorId: Id | null,
  data: DataISO | null,
  horarios: Hora[],
  aPartirDe: Hora = '08:00',
  ignorarId?: Id,
): Hora {
  if (!montadorId || !data) return aPartirDe;
  const ocupadas = new Set(disponibilidade(visitas, montadorId, data, null, ignorarId).noDia.map((v) => v.hora));
  return horarios.find((h) => h >= aPartirDe && !ocupadas.has(h)) ?? horarios.find((h) => !ocupadas.has(h)) ?? aPartirDe;
}

/** Posição (0 a 1) de um horário na faixa do dia de trabalho (07:00 a 19:00), para a barra de ocupação. */
export function posicaoNoDia(hora: Hora, inicio = 7, fim = 19): number {
  const [h, m] = hora.split(':').map(Number);
  const p = (h + m / 60 - inicio) / (fim - inicio);
  return Math.min(1, Math.max(0, p));
}
