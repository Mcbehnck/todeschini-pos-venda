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
