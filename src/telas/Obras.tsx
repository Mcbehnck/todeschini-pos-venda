import { useMemo, useState } from 'react';
import type { Id, StatusObra } from '../dados/tipos';
import { useDados } from '../estado/Dados';
import { enderecoObra, nomeCliente, nomeMontador, normalizar, porId } from '../estado/consultas';
import { useComputador, useLocal } from '../estado/uteis';
import { chaveTempo, dataRelativa } from '../regras/datas';
import { NOME_STATUS, ORDEM_STATUS } from '../regras/status';
import { NOME_VISITA, proximaVisita } from '../regras/visitas';
import { Icone } from '../componentes/Icone';
import { Selo } from '../componentes/Selo';
import { Erro, Esqueleto, Vazio } from '../componentes/Estados';
import { ObraDetalhe } from './ObraDetalhe';

export function TelaObras({ obraId }: { obraId?: Id }) {
  const computador = useComputador();
  if (!computador) return obraId ? <ObraDetalhe id={obraId} /> : <ListaObras />;
  return (
    <div className="obras-painel">
      <section className="obras-lista-col"><ListaObras selecionada={obraId} /></section>
      <section className="obras-detalhe-col">
        {obraId ? <ObraDetalhe id={obraId} key={obraId} /> : <Vazio titulo="Escolha uma obra" texto="Toque numa obra da lista para ver os detalhes." />}
      </section>
    </div>
  );
}

function ListaObras({ selecionada }: { selecionada?: Id }) {
  const { obras, clientes, montadores, visitas, fotos, status, carregando, erro, recarregar } = useDados();
  const [filtro, setFiltro] = useLocal<StatusObra | 'todas'>('tpv.filtro', 'todas');
  const [busca, setBusca] = useState('');

  const itens = useMemo(() => {
    return obras.map((o) => {
      const cliente = porId(clientes, o.cliente_id);
      const prox = proximaVisita(visitas.filter((v) => v.obra_id === o.id));
      const fotosObra = fotos.filter((f) => f.obra_id === o.id).sort((a, b) => b.criada_em.localeCompare(a.criada_em));
      return { obra: o, cliente, prox, foto: fotosObra[0], status: status.get(o.id)! };
    }).sort((a, b) => {
      const ka = a.prox ? chaveTempo(a.prox.data, a.prox.hora) : '9999';
      const kb = b.prox ? chaveTempo(b.prox.data, b.prox.hora) : '9999';
      return ka.localeCompare(kb) || b.obra.criada_em.localeCompare(a.obra.criada_em);
    });
  }, [obras, clientes, visitas, fotos, status]);

  const termo = normalizar(busca.trim());
  const buscados = termo
    ? itens.filter((i) => normalizar([i.cliente?.nome, enderecoObra(i.obra), nomeMontador(montadores, i.obra.montador_id)].join(' ')).includes(termo))
    : itens;
  const contagem = (s: StatusObra | 'todas') => (s === 'todas' ? buscados.length : buscados.filter((i) => i.status === s).length);
  const visiveis = filtro === 'todas' ? buscados : buscados.filter((i) => i.status === filtro);

  return (
    <div className="lista-obras">
      <div className="busca">
        <Icone nome="busca" tamanho={18} />
        <input type="search" placeholder="Buscar cliente, endereço ou montador" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar obras" />
      </div>
      <div className="filtros" role="tablist" aria-label="Filtrar por status">
        {(['todas', ...ORDEM_STATUS] as const).map((s) => (
          <button key={s} role="tab" aria-selected={filtro === s} className={`filtro ${filtro === s ? 'ativo' : ''} ${s !== 'todas' ? `fl-${s}` : ''}`} onClick={() => setFiltro(s)}>
            {s !== 'todas' && <i className={`ponto st-${s}`} />}
            {s === 'todas' ? 'Todas' : NOME_STATUS[s]}
            <span className="contagem">{carregando ? '–' : contagem(s)}</span>
          </button>
        ))}
      </div>

      {carregando ? (
        <Esqueleto linhas={5} />
      ) : erro ? (
        <Erro texto={erro} aoTentar={recarregar} />
      ) : visiveis.length === 0 ? (
        <Vazio titulo={obras.length === 0 ? 'Nenhuma obra cadastrada' : 'Nenhuma obra encontrada'} texto={obras.length === 0 ? 'As obras cadastradas pelo escritório aparecem aqui.' : 'Mude a busca ou o filtro.'} />
      ) : (
        <ul className="cartoes">
          {visiveis.map(({ obra, cliente, prox, foto, status: st }) => (
            <li key={obra.id}>
              <a href={`#/obra/${obra.id}`} className={`cartao cartao-obra ${selecionada === obra.id ? 'selecionado' : ''}`} aria-current={selecionada === obra.id ? 'true' : undefined}>
                <div className="miniatura">
                  {foto ? <img src={foto.miniatura_url} alt="" loading="lazy" decoding="async" /> : <Icone nome="foto" tamanho={22} />}
                </div>
                <div className="cartao-info">
                  <div className="cartao-linha1">
                    <strong className="cartao-titulo">{cliente ? cliente.nome : nomeCliente(clientes, obra.cliente_id)}</strong>
                    <Selo status={st} />
                  </div>
                  <span className="suave">{[obra.bairro, obra.cidade].filter(Boolean).join(', ')}</span>
                  <span className="suave linha-icone"><Icone nome="pessoa" tamanho={14} /> {nomeMontador(montadores, obra.montador_id)}</span>
                  <span className="proxima">
                    {prox ? <><Icone nome="relogio" tamanho={14} /> {NOME_VISITA[prox.tipo]} · {dataRelativa(prox.data)}, {prox.hora}</> : <span className="suave">Sem visita agendada</span>}
                  </span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
