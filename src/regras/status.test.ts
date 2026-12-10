import { describe, expect, it } from 'vitest';
import type { Obra, Pendencia, TipoVisita, Visita } from '../dados/tipos';
import { statusDaObra } from './status';

const obra: Obra = {
  id: 'o1', cliente_id: 'c1', cep: '', rua_numero: '', complemento: '', bairro: '', cidade: '',
  comodos: 3, data_contrato: null, data_montagem: null, montador_id: null, observacao: '',
  criada_em: '2026-12-01T10:00:00Z',
};

let n = 0;
const visita = (tipo: TipoVisita, feita: boolean, obra_id = 'o1'): Visita => ({
  id: `v${++n}`, obra_id, tipo, data: '2026-12-10', hora: '08:00', montador_id: null,
  observacao: '', feita, feita_em: feita ? '2026-12-10T08:00:00Z' : null,
});
const pendencia = (fase: 'cliente' | 'montagem', resolvida = false, obra_id = 'o1'): Pendencia => ({
  id: `p${++n}`, obra_id, visita_id: null, fase, tipo: 'Outro', descricao: '',
  aberta_em: '2026-12-10T08:00:00Z', resolvida_em: resolvida ? '2026-12-11T08:00:00Z' : null,
});

describe('statusDaObra', () => {
  it('sem nada feito: aguardando vistoria', () => {
    expect(statusDaObra(obra, [visita('vistoria_pre', false)], [])).toBe('aguardando');
  });
  it('vistoria pré ou entrega dos ambientes feita: liberada', () => {
    expect(statusDaObra(obra, [visita('vistoria_pre', true)], [])).toBe('liberada');
    expect(statusDaObra(obra, [visita('entrega_ambientes', true)], [])).toBe('liberada');
  });
  it('montagem ou vistoria pós feita: em montagem', () => {
    expect(statusDaObra(obra, [visita('vistoria_pre', true), visita('montagem', true)], [])).toBe('montagem');
    expect(statusDaObra(obra, [visita('vistoria_pos', true)], [])).toBe('montagem');
  });
  it('entrega técnica feita: concluída', () => {
    expect(statusDaObra(obra, [visita('montagem', true), visita('entrega_tecnica', true)], [])).toBe('concluida');
  });
  it('pendência de cliente aberta: obra com pendência', () => {
    expect(statusDaObra(obra, [visita('entrega_tecnica', true)], [pendencia('cliente')])).toBe('pendencia');
  });
  it('pendência de montagem aberta vence todas: assistência', () => {
    expect(statusDaObra(obra, [], [pendencia('cliente'), pendencia('montagem')])).toBe('assistencia');
  });
  it('pendências resolvidas não contam', () => {
    expect(statusDaObra(obra, [visita('vistoria_pre', true)], [pendencia('montagem', true)])).toBe('liberada');
  });
  it('ignora visitas e pendências de outras obras', () => {
    expect(statusDaObra(obra, [visita('entrega_tecnica', true, 'o2')], [pendencia('montagem', false, 'o2')])).toBe('aguardando');
  });
  it('visita agendada não conta como feita', () => {
    expect(statusDaObra(obra, [visita('entrega_tecnica', false)], [])).toBe('aguardando');
  });
});
