import { useMemo, useState, type ReactNode } from 'react';
import type { Id, StatusObra, Visita } from '../dados/tipos';
import { useDados } from '../estado/Dados';
import { nomeCliente, nomeMontador, normalizar, porId, primeiroNome } from '../estado/consultas';
import { useComputador, useLocal } from '../estado/uteis';
import { chaveTempo, dataRelativa, diferencaDias, hoje } from '../regras/datas';
import { NOME_STATUS, ORDEM_STATUS } from '../regras/status';
import { NOME_VISITA, proximaVisita } from '../regras/visitas';
import { Icone, type NomeIcone } from '../componentes/Icone';
import { Selo } from '../componentes/Selo';
import { Erro, Esqueleto, Vazio } from '../componentes/Estados';
import { Modal } from '../componentes/Modal';
import { ObraDetalhe } from './ObraDetalhe';

// PROTÓTIPO: formas de apresentar e filtrar as obras. Modo e filtros também podem vir da URL (?modo=…&filtros=1).
type Modo = 'cartoes' | 'lista' | 'quadro' | 'agenda' | 'cidade';
type Periodo = 'todos' | 'atrasadas' | 'hoje' | 'semana' | 'mes' | 'sem';
type Ordem = 'proxima' | 'cliente' | 'recentes' | 'montagem' | 'status';

interface Filtros { status: StatusObra[]; montadores: Id[]; cidades: string[]; periodo: Periodo; ordem: Ordem }
const FILTROS_VAZIOS: Filtros = { status: [], montadores: [], cidades: [], periodo: 'todos', ordem: 'proxima' };

const MODOS: { id: Modo; nome: string; icone: NomeIcone }[] = [
  { id: 'cartoes', nome: 'Cartões', icone: 'cartoes' },
  { id: 'lista', nome: 'Lista', icone: 'lista' },
  { id: 'quadro', nome: 'Quadro', icone: 'quadro' },
  { id: 'agenda', nome: 'Por data', icone: 'agenda' },
  { id: 'cidade', nome: 'Por cidade', icone: 'mapa' },
];
const NOME_PERIODO: Record<Periodo, string> = { todos: 'Qualquer data', atrasadas: 'Atrasadas', hoje: 'Hoje', semana: 'Próximos 7 dias', mes: 'Próximos 30 dias', sem: 'Sem visita' };
const NOME_ORDEM: Record<Ordem, string> = { proxima: 'Próxima visita', cliente: 'Cliente (A–Z)', recentes: 'Mais recentes', montagem: 'Data da montagem', status: 'Status' };

const url = new URLSearchParams(location.search);

interface Item {
  id: Id; cliente: string; cidade: string; bairro: string; montador: string; montadorId: Id | null;
  prox: Visita | null; foto?: string; status: StatusObra; pendencias: number; atrasada: boolean; criada: string; montagem: string | null;
}

export function TelaObras({ obraId }: { obraId?: Id }) {
  const computador = useComputador();
  const [modo, setModo] = useLocal<Modo>('tpv.modo', (url.get('modo') as Modo) || 'cartoes');
  const m = (url.get('modo') as Modo) || modo;
  if (!computador) return obraId ? <ObraDetalhe id={obraId} /> : <ListaObras modo={m} setModo={setModo} />;
  if (m === 'quadro') {
    return (
      <div className="obras-cheia">
        <ListaObras modo={m} setModo={setModo} selecionada={obraId} />
        {obraId && <Modal titulo="Obra" largura="larga" aoFechar={() => (location.hash = '#/obras')}><ObraDetalhe id={obraId} /></Modal>}
      </div>
    );
  }
  return (
    <div className="obras-painel">
      <section className="obras-lista-col"><ListaObras modo={m} setModo={setModo} selecionada={obraId} /></section>
      <section className="obras-detalhe-col">
        {obraId ? <ObraDetalhe id={obraId} key={obraId} /> : <Vazio titulo="Escolha uma obra" texto="Toque numa obra da lista para ver os detalhes." />}
      </section>
    </div>
  );
}

function ListaObras({ modo, setModo, selecionada }: { modo: Modo; setModo: (m: Modo) => void; selecionada?: Id }) {
  const { obras, clientes, montadores, visitas, fotos, pendencias, status, carregando, erro, recarregar } = useDados();
  const computador = useComputador();
  const [filtros, setFiltros] = useLocal<Filtros>('tpv.filtros', url.get('demo') ? demoFiltros(url.get('demo')!) : FILTROS_VAZIOS);
  const [busca, setBusca] = useState('');
  const [painel, setPainel] = useState(url.get('filtros') === '1');
  const dia = hoje();

  const itens = useMemo<Item[]>(() => obras.map((o) => {
    const prox = proximaVisita(visitas.filter((v) => v.obra_id === o.id));
    const foto = fotos.filter((f) => f.obra_id === o.id).sort((a, b) => b.criada_em.localeCompare(a.criada_em))[0];
    return {
      id: o.id, cliente: porId(clientes, o.cliente_id)?.nome ?? nomeCliente(clientes, o.cliente_id),
      cidade: o.cidade, bairro: o.bairro, montador: nomeMontador(montadores, o.montador_id), montadorId: o.montador_id,
      prox, foto: foto?.miniatura_url, status: status.get(o.id)!,
      pendencias: pendencias.filter((p) => p.obra_id === o.id && !p.resolvida_em).length,
      atrasada: !!prox && prox.data < dia, criada: o.criada_em, montagem: o.data_montagem,
    };
  }), [obras, clientes, montadores, visitas, fotos, pendencias, status, dia]);

  const cidades = useMemo(() => [...new Set(obras.map((o) => o.cidade))].sort(), [obras]);
  const termo = normalizar(busca.trim());

  const visiveis = useMemo(() => {
    const f = filtros;
    const passa = (i: Item) => {
      if (termo && !normalizar([i.cliente, i.bairro, i.cidade, i.montador].join(' ')).includes(termo)) return false;
      if (f.status.length && !f.status.includes(i.status)) return false;
      if (f.montadores.length && !f.montadores.includes(i.montadorId ?? '')) return false;
      if (f.cidades.length && !f.cidades.includes(i.cidade)) return false;
      const d = i.prox ? diferencaDias(i.prox.data, dia) : null;
      switch (f.periodo) {
        case 'atrasadas': return d !== null && d < 0;
        case 'hoje': return d === 0;
        case 'semana': return d !== null && d >= 0 && d <= 7;
        case 'mes': return d !== null && d >= 0 && d <= 30;
        case 'sem': return d === null;
      }
      return true;
    };
    const chave = (i: Item) => (i.prox ? chaveTempo(i.prox.data, i.prox.hora) : '9999');
    const ordem: Record<Ordem, (a: Item, b: Item) => number> = {
      proxima: (a, b) => chave(a).localeCompare(chave(b)),
      cliente: (a, b) => a.cliente.localeCompare(b.cliente),
      recentes: (a, b) => b.criada.localeCompare(a.criada),
      montagem: (a, b) => (a.montagem ?? '9999').localeCompare(b.montagem ?? '9999'),
      status: (a, b) => ORDEM_STATUS.indexOf(a.status) - ORDEM_STATUS.indexOf(b.status) || chave(a).localeCompare(chave(b)),
    };
    return itens.filter(passa).sort(ordem[f.ordem]);
  }, [itens, filtros, termo, dia]);

  const ativos: { rotulo: string; tirar: () => void }[] = [
    ...filtros.status.map((s) => ({ rotulo: NOME_STATUS[s], tirar: () => setFiltros({ ...filtros, status: filtros.status.filter((x) => x !== s) }) })),
    ...filtros.montadores.map((id) => ({ rotulo: primeiroNome(nomeMontador(montadores, id)), tirar: () => setFiltros({ ...filtros, montadores: filtros.montadores.filter((x) => x !== id) }) })),
    ...filtros.cidades.map((c) => ({ rotulo: c, tirar: () => setFiltros({ ...filtros, cidades: filtros.cidades.filter((x) => x !== c) }) })),
    ...(filtros.periodo !== 'todos' ? [{ rotulo: NOME_PERIODO[filtros.periodo], tirar: () => setFiltros({ ...filtros, periodo: 'todos' }) }] : []),
  ];

  const alternarStatus = (s: StatusObra) =>
    setFiltros({ ...filtros, status: filtros.status.includes(s) ? filtros.status.filter((x) => x !== s) : [...filtros.status, s] });
  const contagem = (s: StatusObra) => itens.filter((i) => i.status === s).length;

  let corpo: ReactNode;
  if (carregando) corpo = <Esqueleto linhas={5} />;
  else if (erro) corpo = <Erro texto={erro} aoTentar={recarregar} />;
  else if (modo !== 'quadro' && visiveis.length === 0) corpo = <Vazio titulo="Nenhuma obra encontrada" texto="Mude a busca ou os filtros." />;
  else if (modo === 'lista') corpo = <Lista itens={visiveis} selecionada={selecionada} />;
  else if (modo === 'quadro') corpo = <Quadro itens={visiveis} selecionada={selecionada} />;
  else if (modo === 'agenda') corpo = <Grupos grupos={porData(visiveis, dia)} selecionada={selecionada} />;
  else if (modo === 'cidade') corpo = <Grupos grupos={porCidade(visiveis)} selecionada={selecionada} mostrarCidade={false} />;
  else corpo = <Cartoes itens={visiveis} selecionada={selecionada} />;

  return (
    <div className={`lista-obras modo-${modo}`}>
      <div className="barra-obras">
        <div className="busca">
          <Icone nome="busca" tamanho={18} />
          <input type="search" placeholder="Buscar cliente, bairro ou montador" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar obras" />
        </div>
        <button className={`botao botao-filtros ${ativos.length ? 'com-filtro' : ''}`} onClick={() => setPainel(true)}>
          <Icone nome="filtro" tamanho={18} /> {computador || modo === 'quadro' ? 'Filtros' : ''}
          {ativos.length > 0 && <span className="bolinha">{ativos.length}</span>}
        </button>
      </div>

      <div className="modos" role="tablist" aria-label="Forma de ver">
        {MODOS.map((x) => (
          <button key={x.id} role="tab" aria-selected={modo === x.id} className={modo === x.id ? 'ativo' : ''} onClick={() => { setModo(x.id); if (url.get('modo')) location.search = ''; }} title={x.nome}>
            <Icone nome={x.icone} tamanho={17} /> <span>{x.nome}</span>
          </button>
        ))}
      </div>

      {modo !== 'quadro' && (
        <div className="filtros" aria-label="Status">
          {ORDEM_STATUS.map((s) => (
            <button key={s} aria-pressed={filtros.status.includes(s)} className={`filtro ${filtros.status.includes(s) ? 'ativo' : ''}`} onClick={() => alternarStatus(s)}>
              <i className={`ponto st-${s}`} /> {NOME_STATUS[s]} <span className="contagem">{contagem(s)}</span>
            </button>
          ))}
        </div>
      )}

      {ativos.length > 0 && (
        <div className="ativos">
          {ativos.map((a) => (
            <button key={a.rotulo} className="ativo-chip" onClick={a.tirar}>{a.rotulo} <Icone nome="fechar" tamanho={14} /></button>
          ))}
          <button className="limpar" onClick={() => setFiltros({ ...FILTROS_VAZIOS, ordem: filtros.ordem })}>Limpar</button>
        </div>
      )}

      <div className="resumo-lista">
        <span>{visiveis.length} {visiveis.length === 1 ? 'obra' : 'obras'}</span>
        <span className="linha-icone"><Icone nome="ordenar" tamanho={14} /> {NOME_ORDEM[filtros.ordem]}</span>
      </div>

      {corpo}

      {painel && (
        <PainelFiltros filtros={filtros} cidades={cidades} montadores={montadores.map((x) => ({ id: x.id, nome: x.nome }))} itens={itens}
          aoAplicar={(f) => { setFiltros(f); setPainel(false); }} aoFechar={() => setPainel(false)} />
      )}
    </div>
  );
}

function demoFiltros(demo: string): Filtros {
  if (demo === '1') return { ...FILTROS_VAZIOS, montadores: ['m4'], periodo: 'semana' };
  return FILTROS_VAZIOS;
}

/* ===== Painel de filtros (folha de baixo no celular, janela no computador) ===== */
function PainelFiltros({ filtros, cidades, montadores, itens, aoAplicar, aoFechar }: {
  filtros: Filtros; cidades: string[]; montadores: { id: Id; nome: string }[]; itens: Item[];
  aoAplicar: (f: Filtros) => void; aoFechar: () => void;
}) {
  const [f, setF] = useState(filtros);
  const alterna = <K extends 'status' | 'montadores' | 'cidades'>(k: K, v: Filtros[K][number]) =>
    setF({ ...f, [k]: (f[k] as string[]).includes(v) ? (f[k] as string[]).filter((x) => x !== v) : [...f[k], v] });
  const qtd = (teste: (i: Item) => boolean) => itens.filter(teste).length;

  return (
    <Modal titulo="Filtrar e ordenar" aoFechar={aoFechar}
      rodape={<>
        <button className="botao texto empurra" onClick={() => setF(FILTROS_VAZIOS)}>Limpar tudo</button>
        <button className="botao primario" onClick={() => aoAplicar(f)}>Ver obras</button>
      </>}>
      <div className="painel-filtros">
        <Grupo titulo="Ordenar por">
          <div className="opcoes-lista">
            {(Object.keys(NOME_ORDEM) as Ordem[]).map((o) => (
              <button key={o} className={`chip ${f.ordem === o ? 'ativo' : ''}`} onClick={() => setF({ ...f, ordem: o })}>{NOME_ORDEM[o]}</button>
            ))}
          </div>
        </Grupo>
        <Grupo titulo="Próxima visita">
          <div className="opcoes-lista">
            {(Object.keys(NOME_PERIODO) as Periodo[]).map((p) => (
              <button key={p} className={`chip ${f.periodo === p ? 'ativo' : ''}`} onClick={() => setF({ ...f, periodo: p })}>{NOME_PERIODO[p]}</button>
            ))}
          </div>
        </Grupo>
        <Grupo titulo="Status">
          <div className="opcoes-lista">
            {ORDEM_STATUS.map((s) => (
              <button key={s} className={`chip chip-st ${f.status.includes(s) ? 'ativo' : ''}`} onClick={() => alterna('status', s)}>
                <i className={`ponto st-${s}`} /> {NOME_STATUS[s]} <small>{qtd((i) => i.status === s)}</small>
              </button>
            ))}
          </div>
        </Grupo>
        <Grupo titulo="Montador">
          <div className="opcoes-lista">
            {montadores.map((m) => (
              <button key={m.id} className={`chip ${f.montadores.includes(m.id) ? 'ativo' : ''}`} onClick={() => alterna('montadores', m.id)}>
                {m.nome} <small>{qtd((i) => i.montadorId === m.id)}</small>
              </button>
            ))}
          </div>
        </Grupo>
        <Grupo titulo="Cidade">
          <div className="opcoes-lista">
            {cidades.map((c) => (
              <button key={c} className={`chip ${f.cidades.includes(c) ? 'ativo' : ''}`} onClick={() => alterna('cidades', c)}>
                {c} <small>{qtd((i) => i.cidade === c)}</small>
              </button>
            ))}
          </div>
        </Grupo>
      </div>
    </Modal>
  );
}

const Grupo = ({ titulo, children }: { titulo: string; children: ReactNode }) => (
  <section className="grupo-filtro"><h3 className="secao-titulo">{titulo}</h3>{children}</section>
);

/* ===== A. Cartões ===== */
function Cartoes({ itens, selecionada }: { itens: Item[]; selecionada?: Id }) {
  return (
    <ul className="cartoes">
      {itens.map((i) => (
        <li key={i.id}>
          <a href={`#/obra/${i.id}`} className={`cartao cartao-obra ${selecionada === i.id ? 'selecionado' : ''}`}>
            <div className="miniatura">{i.foto ? <img src={i.foto} alt="" loading="lazy" /> : <Icone nome="foto" tamanho={22} />}</div>
            <div className="cartao-info">
              <div className="cartao-linha1"><strong className="cartao-titulo">{i.cliente}</strong><Selo status={i.status} /></div>
              <span className="suave">{[i.bairro, i.cidade].filter(Boolean).join(', ')}</span>
              <span className="suave linha-icone"><Icone nome="pessoa" tamanho={14} /> {i.montador}</span>
              <Proxima item={i} />
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Proxima({ item, curta }: { item: Item; curta?: boolean }) {
  if (!item.prox) return <span className="proxima suave">Sem visita agendada</span>;
  return (
    <span className={`proxima ${item.atrasada ? 'atrasada' : ''}`}>
      <Icone nome={item.atrasada ? 'alerta' : 'relogio'} tamanho={14} />
      {curta ? '' : `${NOME_VISITA[item.prox.tipo]} · `}{dataRelativa(item.prox.data)}, {item.prox.hora}
    </span>
  );
}

/* ===== B. Lista compacta ===== */
function Lista({ itens, selecionada }: { itens: Item[]; selecionada?: Id }) {
  return (
    <ul className="lista-compacta cartao">
      {itens.map((i) => (
        <li key={i.id}>
          <a href={`#/obra/${i.id}`} className={`linha-obra st-${i.status} ${selecionada === i.id ? 'selecionado' : ''}`}>
            <i className="faixa" />
            <div className="linha-principal">
              <strong>{i.cliente}</strong>
              <span className="suave">{i.cidade} · {primeiroNome(i.montador)}</span>
            </div>
            <div className="linha-lado">
              <span className={`quando ${i.atrasada ? 'atrasada' : ''}`}>{i.prox ? `${dataRelativa(i.prox.data)}` : '—'}</span>
              <span className="suave">{i.prox ? i.prox.hora : 'Sem visita'}</span>
            </div>
            {i.pendencias > 0 && <span className="pend" title="Pendências abertas">{i.pendencias}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}

/* ===== C. Quadro por status ===== */
function Quadro({ itens, selecionada }: { itens: Item[]; selecionada?: Id }) {
  return (
    <div className="quadro">
      {ORDEM_STATUS.map((s) => {
        const col = itens.filter((i) => i.status === s);
        return (
          <section key={s} className={`coluna st-${s}`}>
            <header><i className="ponto" /> {NOME_STATUS[s]} <span className="contagem">{col.length}</span></header>
            <ul>
              {col.map((i) => (
                <li key={i.id}>
                  <a href={`#/obra/${i.id}`} className={`cartao mini-obra ${selecionada === i.id ? 'selecionado' : ''}`}>
                    <strong>{i.cliente}</strong>
                    <span className="suave">{i.cidade} · {primeiroNome(i.montador)}</span>
                    <Proxima item={i} curta />
                    {i.pendencias > 0 && <span className="pend-texto">{i.pendencias} {i.pendencias === 1 ? 'pendência' : 'pendências'}</span>}
                  </a>
                </li>
              ))}
              {col.length === 0 && <li className="coluna-vazia">Nenhuma obra</li>}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* ===== D/E. Agrupados ===== */
interface GrupoObras { titulo: string; destaque?: boolean; itens: Item[] }

function porData(itens: Item[], dia: string): GrupoObras[] {
  const faixas: GrupoObras[] = [
    { titulo: 'Atrasadas', destaque: true, itens: [] }, { titulo: 'Hoje', itens: [] }, { titulo: 'Amanhã', itens: [] },
    { titulo: 'Próximos 7 dias', itens: [] }, { titulo: 'Mais adiante', itens: [] }, { titulo: 'Sem visita agendada', itens: [] },
  ];
  for (const i of itens) {
    const d = i.prox ? diferencaDias(i.prox.data, dia) : null;
    const k = d === null ? 5 : d < 0 ? 0 : d === 0 ? 1 : d === 1 ? 2 : d <= 7 ? 3 : 4;
    faixas[k].itens.push(i);
  }
  return faixas.filter((g) => g.itens.length);
}

function porCidade(itens: Item[]): GrupoObras[] {
  const mapa = new Map<string, Item[]>();
  for (const i of itens) mapa.set(i.cidade, [...(mapa.get(i.cidade) ?? []), i]);
  return [...mapa].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0])).map(([titulo, l]) => ({ titulo, itens: l }));
}

function Grupos({ grupos, selecionada, mostrarCidade = true }: { grupos: GrupoObras[]; selecionada?: Id; mostrarCidade?: boolean }) {
  return (
    <div className="grupos">
      {grupos.map((g) => (
        <section key={g.titulo} className={`grupo ${g.destaque ? 'destaque' : ''}`}>
          <h3 className="secao-titulo">{g.titulo} <span className="contagem-grupo">{g.itens.length}</span></h3>
          <ul className="lista-compacta cartao">
            {g.itens.map((i) => (
              <li key={i.id}>
                <a href={`#/obra/${i.id}`} className={`linha-obra st-${i.status} ${selecionada === i.id ? 'selecionado' : ''}`}>
                  <i className="faixa" />
                  <div className="linha-principal">
                    <strong>{i.cliente}</strong>
                    <span className="suave">{mostrarCidade ? `${i.prox ? NOME_VISITA[i.prox.tipo] : 'Sem visita'} · ${i.cidade}` : `${i.bairro} · ${primeiroNome(i.montador)}`}</span>
                  </div>
                  <div className="linha-lado">
                    <span className={`quando ${i.atrasada ? 'atrasada' : ''}`}>{i.prox ? dataRelativa(i.prox.data) : '—'}</span>
                    <span className="suave">{i.prox ? i.prox.hora : ''}</span>
                  </div>
                  {i.pendencias > 0 && <span className="pend" title="Pendências abertas">{i.pendencias}</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

