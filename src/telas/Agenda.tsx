import { useState, type ReactNode } from 'react';
import type { DataISO, Id, Visita } from '../dados/tipos';
import { useDados } from '../estado/Dados';
import { nomeCliente, porId } from '../estado/consultas';
import { ir, useComputador } from '../estado/uteis';
import { DIAS_CURTOS, MESES, dataRelativa, deISO, diasDaSemana, hoje, somarDias } from '../regras/datas';
import { agendaDoDia } from '../regras/disponibilidade';
import { NOME_VISITA } from '../regras/visitas';
import { Icone } from '../componentes/Icone';
import { Erro, Esqueleto, Vazio } from '../componentes/Estados';
import { FormVisita } from './obra/FormVisita';

export function Agenda() {
  const { montadores, visitas, carregando, erro, recarregar } = useDados();
  const computador = useComputador();
  const [dia, setDia] = useState<DataISO>(hoje());
  const [agendar, setAgendar] = useState<{ montador_id: Id; data: DataISO } | null>(null);
  const semana = diasDaSemana(dia);
  const hj = hoje();
  const ini = deISO(semana[0]);
  const fim = deISO(semana[6]);
  const tituloSemana = ini.getMonth() === fim.getMonth()
    ? `${ini.getDate()} a ${fim.getDate()} de ${MESES[fim.getMonth()].toLowerCase()}`
    : `${ini.getDate()} de ${MESES[ini.getMonth()].toLowerCase().slice(0, 3)} a ${fim.getDate()} de ${MESES[fim.getMonth()].toLowerCase().slice(0, 3)}`;

  const navegacao = (
    <div className="agenda-nav">
      <button className="botao-icone" onClick={() => setDia(somarDias(dia, -7))} aria-label="Semana anterior"><Icone nome="voltar" /></button>
      <strong>{tituloSemana}</strong>
      <button className="botao-icone" onClick={() => setDia(somarDias(dia, 7))} aria-label="Próxima semana"><Icone nome="avancar" /></button>
      <button className="botao pequeno" onClick={() => setDia(hj)} disabled={dia === hj}>Hoje</button>
    </div>
  );

  if (carregando) return <div className="agenda">{navegacao}<Esqueleto linhas={4} altura={70} /></div>;
  if (erro) return <Erro texto={erro} aoTentar={recarregar} />;
  if (montadores.length === 0) return <Vazio icone="pessoa" titulo="Nenhum montador cadastrado" texto="Cadastre montadores em Ajustes, no computador." />;

  const ids = montadores.map((m) => m.id);

  if (computador) {
    const porDia = semana.map((d) => agendaDoDia(visitas, ids, d));
    return (
      <div className="agenda">
        {navegacao}
        <div className="grade-semana" style={{ gridTemplateColumns: `180px repeat(7, minmax(110px, 1fr))` }}>
          <div className="gs-canto">Montador</div>
          {semana.map((d) => (
            <div key={d} className={`gs-dia ${d === hj ? 'hoje' : ''}`}>{DIAS_CURTOS[deISO(d).getDay()]} <strong>{deISO(d).getDate()}</strong></div>
          ))}
          {montadores.map((m) => (
            <Linha key={m.id} nome={m.nome}>
              {semana.map((d, i) => {
                const lista = porDia[i].get(m.id) ?? [];
                return lista.length === 0 ? (
                  <button key={d} className={`gs-celula livre ${d === hj ? 'hoje' : ''}`} onClick={() => setAgendar({ montador_id: m.id, data: d })} aria-label={`Agendar visita para ${m.nome} em ${dataRelativa(d)}`}>
                    <span>Livre</span><Icone nome="mais" tamanho={16} />
                  </button>
                ) : (
                  <div key={d} className={`gs-celula ${d === hj ? 'hoje' : ''}`}>
                    {lista.map((v) => <ItemVisita key={v.id} v={v} curto />)}
                  </div>
                );
              })}
            </Linha>
          ))}
        </div>
        <p className="dica">Toque numa célula livre para agendar uma visita.</p>
        {agendar && <FormVisita inicial={agendar} aoFechar={() => setAgendar(null)} />}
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
            <button key={d} role="tab" aria-selected={d === dia} className={`faixa-dia ${d === dia ? 'ativo' : ''} ${d === hj ? 'hoje' : ''}`} onClick={() => setDia(d)}>
              <span>{DIAS_CURTOS[deISO(d).getDay()]}</span>
              <strong>{deISO(d).getDate()}</strong>
              <i className={n ? 'tem' : ''} aria-label={n ? `${n} visitas` : undefined} />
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
                {lista.length === 0 ? <span className="selo-livre">Livre</span> : <span className="suave">{lista.length} visita{lista.length > 1 ? 's' : ''}</span>}
              </div>
              {lista.map((v) => <ItemVisita key={v.id} v={v} />)}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Linha({ nome, children }: { nome: string; children: ReactNode }) {
  return (
    <>
      <div className="gs-nome">{nome}</div>
      {children}
    </>
  );
}

function ItemVisita({ v, curto }: { v: Visita; curto?: boolean }) {
  const { obras, clientes, status } = useDados();
  const obra = porId(obras, v.obra_id);
  const cliente = nomeCliente(clientes, obra?.cliente_id);
  const st = obra ? status.get(obra.id) : undefined;
  return (
    <button className={`item-visita ${v.feita ? 'feita' : ''} ${st ? `borda-${st}` : ''}`} onClick={() => ir(`obra/${v.obra_id}`)}>
      <span className="iv-hora">{v.hora}</span>
      <span className="iv-texto">
        <strong>{curto ? nomeCurto(cliente) : cliente}</strong>
        <span className="suave">{NOME_VISITA[v.tipo]}{!curto && obra ? ` · ${obra.cidade}` : ''}</span>
      </span>
      {v.feita && <Icone nome="check" tamanho={16} className="iv-feita" />}
    </button>
  );
}

function nomeCurto(nome: string) {
  const partes = nome.split(' ');
  return partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1]}` : nome;
}
