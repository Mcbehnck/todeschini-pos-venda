import { useState } from 'react';
import type { DataISO } from '../dados/tipos';
import { DIAS_LETRA, MESES, deISO, diasDaSemana, formatarData, hoje, paraISO } from '../regras/datas';
import { Icone } from './Icone';
import { Modal } from './Modal';

/** Calendário próprio do app: semana começa no domingo, hoje destacado. Com `semana`, destaca a semana inteira do valor. */
export function Calendario({ valor, aoEscolher, semana = false }: { valor: DataISO | null; aoEscolher: (d: DataISO) => void; semana?: boolean }) {
  const base = deISO(valor ?? hoje());
  const [mes, setMes] = useState({ a: base.getFullYear(), m: base.getMonth() });
  const primeiro = new Date(mes.a, mes.m, 1);
  const inicio = new Date(mes.a, mes.m, 1 - primeiro.getDay());
  const dias = Array.from({ length: 42 }, (_, i) => new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i));
  const ultimaSemanaVazia = dias[35].getMonth() !== mes.m;
  const visiveis = ultimaSemanaVazia ? dias.slice(0, 35) : dias;
  const hj = hoje();
  const daSemana = new Set(semana && valor ? diasDaSemana(valor) : []);
  const mudar = (n: number) => setMes(({ a, m }) => ({ a: m + n < 0 ? a - 1 : m + n > 11 ? a + 1 : a, m: (m + n + 12) % 12 }));

  return (
    <div className={`calendario ${semana ? 'cal-semanas' : ''}`}>
      <div className="cal-topo">
        <button type="button" className="botao-icone" onClick={() => mudar(-1)} aria-label="Mês anterior"><Icone nome="voltar" /></button>
        <strong aria-live="polite">{MESES[mes.m]} {mes.a}</strong>
        <button type="button" className="botao-icone" onClick={() => mudar(1)} aria-label="Próximo mês"><Icone nome="avancar" /></button>
      </div>
      <div className="cal-grade" role="grid">
        {DIAS_LETRA.map((d, i) => <span key={i} className="cal-sem" aria-hidden="true">{d}</span>)}
        {visiveis.map((d) => {
          const iso = paraISO(d);
          const classes = ['cal-dia'];
          if (d.getMonth() !== mes.m) classes.push('fora');
          if (iso === hj) classes.push('hoje');
          if (semana) {
            if (daSemana.has(iso)) classes.push('na-semana');
            if (d.getDay() === 0) classes.push('sem-ini');
            if (d.getDay() === 6) classes.push('sem-fim');
          } else if (iso === valor) classes.push('escolhido');
          return (
            <button type="button" key={iso} className={classes.join(' ')} onClick={() => aoEscolher(iso)} aria-label={formatarData(iso)} aria-pressed={semana ? daSemana.has(iso) : iso === valor}>
              {d.getDate()}
            </button>
          );
        })}
      </div>
      <button type="button" className="botao cal-hoje" onClick={() => aoEscolher(hj)}>{semana ? 'Esta semana' : 'Hoje'}</button>
    </div>
  );
}

/** Campo de data que abre o calendário do app (nunca o seletor do aparelho). */
export function CampoData({ valor, aoMudar, rotulo, permitirVazio = false }: { valor: DataISO | null; aoMudar: (d: DataISO | null) => void; rotulo: string; permitirVazio?: boolean }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <button type="button" className={`campo campo-botao ${valor ? '' : 'vazio-campo'}`} onClick={() => setAberto(true)} aria-label={`${rotulo}: ${valor ? formatarData(valor) : 'sem data'}`}>
        <span>{valor ? formatarData(valor) : 'Escolher data'}</span>
        <Icone nome="agenda" tamanho={18} />
      </button>
      {aberto && (
        <Modal titulo={rotulo} largura="estreita" aoFechar={() => setAberto(false)}>
          <Calendario valor={valor} aoEscolher={(d) => { aoMudar(d); setAberto(false); }} />
          {permitirVazio && valor && (
            <button type="button" className="botao texto largo" onClick={() => { aoMudar(null); setAberto(false); }}>Limpar data</button>
          )}
        </Modal>
      )}
    </>
  );
}
