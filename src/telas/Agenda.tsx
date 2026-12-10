import { useState } from 'react';
import type { DataISO, Id, Montador, Visita } from '../dados/tipos';
import { useDados } from '../estado/Dados';
import { nomeCliente, porId } from '../estado/consultas';
import { ir, useComputador } from '../estado/uteis';
import { DIAS_CURTOS, MESES, dataRelativa, deISO, diasDaSemana, hoje, somarDias } from '../regras/datas';
import { agendaDoDia, posicaoNoDia } from '../regras/disponibilidade';
import { NOME_CURTO_VISITA, NOME_VISITA } from '../regras/visitas';
import { Icone } from '../componentes/Icone';
import { Modal } from '../componentes/Modal';
import { Calendario } from '../componentes/Calendario';
import { Erro, Esqueleto, Vazio } from '../componentes/Estados';
import { FormVisita } from './obra/FormVisita';

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`;

function tituloDaSemana(semana: DataISO[]) {
  const ini = deISO(semana[0]);
  const fim = deISO(semana[6]);
  const mes = (d: Date) => MESES[d.getMonth()].toLowerCase();
  return ini.getMonth() === fim.getMonth()
    ? `${ini.getDate()} a ${fim.getDate()} de ${mes(fim)}`
    : `${ini.getDate()} de ${mes(ini).slice(0, 3)} a ${fim.getDate()} de ${mes(fim).slice(0, 3)}`;
}

export function Agenda() {
  const { montadores, visitas, carregando, erro, recarregar } = useDados();
  const computador = useComputador();
  const [dia, setDia] = useState<DataISO>(hoje());
  const [escolherSemana, setEscolherSemana] = useState(false);
  const [agendar, setAgendar] = useState<{ montador_id: Id; data: DataISO } | null>(null);
  const semana = diasDaSemana(dia);
  const hj = hoje();
  const titulo = tituloDaSemana(semana);

  const navegacao = (
    <div className="agenda-nav">
      <button className="botao-icone" onClick={() => setDia(somarDias(dia, -7))} aria-label="Semana anterior"><Icone nome="voltar" /></button>
      <button className="agenda-semana" onClick={() => setEscolherSemana(true)} aria-haspopup="dialog" aria-label={`Semana de ${titulo}. Escolher outra semana`}>
        <Icone nome="agenda" tamanho={18} />
        <strong>{titulo}</strong>
      </button>
      <button className="botao-icone" onClick={() => setDia(somarDias(dia, 7))} aria-label="Próxima semana"><Icone nome="avancar" /></button>
      <button className="botao pequeno" onClick={() => setDia(hj)} disabled={dia === hj}>Hoje</button>
      {escolherSemana && (
        <Modal titulo="Escolher semana" largura="estreita" aoFechar={() => setEscolherSemana(false)}>
          <Calendario semana valor={dia} aoEscolher={(d) => { setDia(d); setEscolherSemana(false); }} />
        </Modal>
      )}
    </div>
  );

  if (carregando) return <div className="agenda">{navegacao}<Esqueleto linhas={4} altura={70} /></div>;
  if (erro) return <Erro texto={erro} aoTentar={recarregar} />;
  if (montadores.length === 0) return <Vazio icone="pessoa" titulo="Nenhum montador cadastrado" texto="Cadastre montadores em Ajustes, no computador." />;

  const ids = montadores.map((m) => m.id);
  const formulario = agendar && <FormVisita inicial={agendar} aoFechar={() => setAgendar(null)} />;

  if (computador) {
    const porDia = semana.map((d) => agendaDoDia(visitas, ids, d));
    const totalDia = porDia.map((mapa) => [...mapa.values()].reduce((s, l) => s + l.length, 0));
    return (
      <div className="agenda">
        {navegacao}
        <div className="grade-semana" style={{ gridTemplateColumns: `170px repeat(7, minmax(130px, 1fr))` }}>
          <div className="gs-canto">Montador</div>
          {semana.map((d, i) => (
            <div key={d} className={`gs-dia ${d === hj ? 'hoje' : ''}`}>
              <span>{DIAS_CURTOS[deISO(d).getDay()]} <strong>{deISO(d).getDate()}</strong></span>
              <small>{totalDia[i] ? plural(totalDia[i], 'visita', 'visitas') : 'Sem visitas'}</small>
            </div>
          ))}
          {montadores.map((m) => {
            const naSemana = porDia.reduce((s, mapa) => s + (mapa.get(m.id)?.length ?? 0), 0);
            return (
              <div key={m.id} className="gs-linha">
                <div className="gs-nome">
                  <strong>{m.nome}</strong>
                  <small>{naSemana ? plural(naSemana, 'visita na semana', 'visitas na semana') : 'Livre na semana'}</small>
                </div>
                {semana.map((d, i) => (
                  <CelulaDia key={d} montador={m} data={d} lista={porDia[i].get(m.id) ?? []} hoje={d === hj} aoAgendar={() => setAgendar({ montador_id: m.id, data: d })} />
                ))}
              </div>
            );
          })}
        </div>
        <p className="dica">Cada montador pode ter várias visitas no dia. Use + para agendar mais uma; o horário sugerido é o primeiro livre.</p>
        {formulario}
      </div>
    );
  }

  const doDia = agendaDoDia(visitas, ids, dia);
  const livres = montadores.filter((m) => (doDia.get(m.id) ?? []).length === 0);
  return (
    <div className="agenda">
      {navegacao}
      <div className="faixa-semana" role="tablist" aria-label="Dias da semana">
        {semana.map((d) => {
          const n = visitas.filter((v) => v.data === d && v.montador_id).length;
          return (
            <button key={d} role="tab" aria-selected={d === dia} className={`faixa-dia ${d === dia ? 'ativo' : ''} ${d === hj ? 'hoje' : ''}`} onClick={() => setDia(d)} aria-label={`${dataRelativa(d)}, ${plural(n, 'visita', 'visitas')}`}>
              <span>{DIAS_CURTOS[deISO(d).getDay()]}</span>
              <strong>{deISO(d).getDate()}</strong>
              <i className={n ? 'tem' : ''}>{n || ''}</i>
            </button>
          );
        })}
      </div>
      <h2 className="agenda-dia">{dataRelativa(dia)}{livres.length > 0 && <span className="livres">{livres.length} livre{livres.length > 1 ? 's' : ''}</span>}</h2>
      <ul className="cartoes">
        {montadores.map((m) => {
          const lista = doDia.get(m.id) ?? [];
          return (
            <li key={m.id} className="cartao agenda-montador">
              <div className="am-topo">
                <strong>{m.nome}</strong>
                {lista.length === 0 ? <span className="selo-livre">Livre</span> : <span className="suave">{plural(lista.length, 'visita', 'visitas')}</span>}
              </div>
              {lista.length > 0 && <BarraDia lista={lista} legenda />}
              {lista.map((v) => <ItemVisita key={v.id} v={v} />)}
              <button className="agendar-mais" onClick={() => setAgendar({ montador_id: m.id, data: dia })}>
                <Icone nome="mais" tamanho={16} /> {lista.length ? 'Agendar mais uma' : 'Agendar visita'}
              </button>
            </li>
          );
        })}
      </ul>
      {formulario}
    </div>
  );
}

function CelulaDia({ montador, data, lista, hoje: ehHoje, aoAgendar }: { montador: Montador; data: DataISO; lista: Visita[]; hoje: boolean; aoAgendar: () => void }) {
  const rotulo = `Agendar visita para ${montador.nome} em ${dataRelativa(data)}`;
  if (lista.length === 0) {
    return (
      <div className={`gs-celula ${ehHoje ? 'hoje' : ''}`}>
        <button className="gs-livre" onClick={aoAgendar} aria-label={rotulo}><span>Livre</span><Icone nome="mais" tamanho={16} /></button>
      </div>
    );
  }
  return (
    <div className={`gs-celula ${ehHoje ? 'hoje' : ''}`}>
      <BarraDia lista={lista} />
      {lista.map((v) => <ItemVisita key={v.id} v={v} curto />)}
      <button className="gs-mais" onClick={aoAgendar} aria-label={rotulo}><Icone nome="mais" tamanho={14} /> Agendar</button>
    </div>
  );
}

/** Faixa do dia de trabalho (07:00 a 19:00) com uma marca em cada horário de visita. */
function BarraDia({ lista, legenda }: { lista: Visita[]; legenda?: boolean }) {
  const { obras, status } = useDados();
  const texto = `Horários ocupados entre 07:00 e 19:00: ${lista.map((v) => v.hora).join(', ')}`;
  const barra = (
    <div className="barra-dia" role="img" aria-label={texto} title={texto}>
      <span className="bd-meio" aria-hidden="true" />
      {lista.map((v) => {
        const st = status.get(porId(obras, v.obra_id)?.id ?? '');
        return <i key={v.id} className={`${st ? `borda-${st}` : ''} ${v.feita ? 'feita' : ''}`} style={{ left: `${posicaoNoDia(v.hora) * 100}%` }} />;
      })}
    </div>
  );
  if (!legenda) return barra;
  return (
    <div className="barra-dia-legenda">
      {barra}
      <div className="bd-horas" aria-hidden="true"><span>07h</span><span>13h</span><span>19h</span></div>
    </div>
  );
}

function ItemVisita({ v, curto }: { v: Visita; curto?: boolean }) {
  const { obras, clientes, status } = useDados();
  const obra = porId(obras, v.obra_id);
  const cliente = nomeCliente(clientes, obra?.cliente_id);
  const st = obra ? status.get(obra.id) : undefined;
  return (
    <button className={`item-visita ${v.feita ? 'feita' : ''} ${st ? `borda-${st}` : ''}`} onClick={() => ir(`obra/${v.obra_id}`)} title={`${v.hora} · ${cliente} · ${NOME_VISITA[v.tipo]}`}>
      <span className="iv-hora">{v.hora}</span>
      <span className="iv-texto">
        <strong>{curto ? nomeCurto(cliente) : cliente}</strong>
        <span className="suave">{curto ? NOME_CURTO_VISITA[v.tipo] : NOME_VISITA[v.tipo]}{!curto && obra ? ` · ${obra.cidade}` : ''}</span>
      </span>
      {v.feita && <Icone nome="check" tamanho={14} className="iv-feita" />}
    </button>
  );
}

function nomeCurto(nome: string) {
  const partes = nome.split(' ');
  return partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1]}` : nome;
}
