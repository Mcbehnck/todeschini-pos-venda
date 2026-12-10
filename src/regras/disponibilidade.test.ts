import { describe, expect, it } from 'vitest';
import type { Visita } from '../dados/tipos';
import { HORARIOS } from './datas';
import { agendaDoDia, disponibilidade, posicaoNoDia, primeiroHorarioLivre } from './disponibilidade';

let n = 0;
const v = (montador_id: string, data: string, hora: string): Visita => ({
  id: `v${++n}`, obra_id: 'o1', tipo: 'vistoria_pre', data, hora, montador_id, observacao: '', feita: false, feita_em: null,
});

const visitas = [v('m1', '2026-12-10', '09:00'), v('m1', '2026-12-10', '14:00'), v('m1', '2026-12-10', '08:00'), v('m2', '2026-12-10', '09:00')];

describe('disponibilidade', () => {
  it('conflito só no mesmo horário; outras visitas do dia não bloqueiam', () => {
    expect(disponibilidade(visitas, 'm1', '2026-12-10', '10:00').noHorario).toHaveLength(0);
    expect(disponibilidade(visitas, 'm1', '2026-12-10', '10:00').noDia).toHaveLength(3);
    expect(disponibilidade(visitas, 'm1', '2026-12-10', '14:00').noHorario).toHaveLength(1);
  });
  it('ignora a visita em edição', () => {
    const id = visitas[1].id;
    expect(disponibilidade(visitas, 'm1', '2026-12-10', '14:00', id).noHorario).toHaveLength(0);
  });
  it('agenda do dia junta várias visitas do montador em ordem', () => {
    const dia = agendaDoDia(visitas, ['m1', 'm2', 'm3'], '2026-12-10');
    expect(dia.get('m1')!.map((x) => x.hora)).toEqual(['08:00', '09:00', '14:00']);
    expect(dia.get('m3')).toEqual([]);
  });
  it('primeiro horário livre pula os ocupados', () => {
    expect(primeiroHorarioLivre(visitas, 'm1', '2026-12-10', HORARIOS)).toBe('08:30');
    expect(primeiroHorarioLivre(visitas, 'm3', '2026-12-10', HORARIOS)).toBe('08:00');
    expect(primeiroHorarioLivre(visitas, null, '2026-12-10', HORARIOS, '10:00')).toBe('10:00');
  });
  it('posição no dia', () => {
    expect(posicaoNoDia('07:00')).toBe(0);
    expect(posicaoNoDia('13:00')).toBe(0.5);
    expect(posicaoNoDia('22:00')).toBe(1);
  });
});
