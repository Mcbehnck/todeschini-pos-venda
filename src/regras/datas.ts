import type { DataISO, Hora } from '../dados/tipos';

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
export const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const DIAS_LETRA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

const dois = (n: number) => String(n).padStart(2, '0');

export function paraISO(d: Date): DataISO {
  return `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;
}

export function deISO(iso: DataISO): Date {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function hoje(): DataISO {
  return paraISO(new Date());
}

export function agoraHora(): Hora {
  const d = new Date();
  return `${dois(d.getHours())}:${dois(d.getMinutes())}`;
}

export function somarDias(iso: DataISO, dias: number): DataISO {
  const d = deISO(iso);
  d.setDate(d.getDate() + dias);
  return paraISO(d);
}

export function diferencaDias(a: DataISO, b: DataISO): number {
  return Math.round((deISO(a).getTime() - deISO(b).getTime()) / 86400000);
}

/** Domingo da semana da data. */
export function inicioSemana(iso: DataISO): DataISO {
  return somarDias(iso, -deISO(iso).getDay());
}

export function diasDaSemana(iso: DataISO): DataISO[] {
  const ini = inicioSemana(iso);
  return Array.from({ length: 7 }, (_, i) => somarDias(ini, i));
}

/** dd/mm/aaaa */
export function formatarData(iso: DataISO | null | undefined): string {
  if (!iso) return '—';
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}

/** "Hoje", "Amanhã", "Ontem" ou "Seg, 14/12". */
export function dataRelativa(iso: DataISO, referencia: DataISO = hoje()): string {
  const dif = diferencaDias(iso, referencia);
  if (dif === 0) return 'Hoje';
  if (dif === 1) return 'Amanhã';
  if (dif === -1) return 'Ontem';
  const d = deISO(iso);
  const base = `${DIAS_CURTOS[d.getDay()]}, ${dois(d.getDate())}/${dois(d.getMonth() + 1)}`;
  return d.getFullYear() === deISO(referencia).getFullYear() ? base : `${base}/${d.getFullYear()}`;
}

/** Data e hora de um carimbo ISO completo, em dd/mm/aaaa. */
export function formatarCarimbo(carimbo: string | null | undefined): string {
  if (!carimbo) return '—';
  return formatarData(paraISO(new Date(carimbo)));
}

/** Horários de 30 em 30 minutos, das 07:00 às 19:00. */
export const HORARIOS: Hora[] = (() => {
  const lista: Hora[] = [];
  for (let h = 7; h <= 19; h++) {
    lista.push(`${dois(h)}:00`);
    if (h < 19) lista.push(`${dois(h)}:30`);
  }
  return lista;
})();

/** Arredonda um horário para o meio-hora mais próximo. */
export function arredondarHora(hora: Hora): Hora {
  const [h, m] = hora.split(':').map(Number);
  const total = Math.round((h * 60 + m) / 30) * 30;
  return `${dois(Math.floor(total / 60) % 24)}:${dois(total % 60)}`;
}

export function chaveTempo(data: DataISO, hora: Hora): string {
  return `${data}T${hora}`;
}
