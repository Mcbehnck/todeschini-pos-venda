import { useState } from 'react';
import type { Fase, Obra, Pendencia } from '../../dados/tipos';
import { criarId, useDados } from '../../estado/Dados';
import { formatarCarimbo } from '../../regras/datas';
import { NOME_FASE, TIPOS_PENDENCIA } from '../../regras/visitas';
import { Icone } from '../../componentes/Icone';
import { Modal } from '../../componentes/Modal';
import { Rotulo } from '../../componentes/Campos';
import { Vazio } from '../../componentes/Estados';

export function SecaoPendencias({ obra }: { obra: Obra }) {
  const { pendencias, executar } = useDados();
  const [nova, setNova] = useState(false);
  const daObra = pendencias.filter((p) => p.obra_id === obra.id);
  const abertas = daObra.filter((p) => !p.resolvida_em).sort((a, b) => b.aberta_em.localeCompare(a.aberta_em));
  const resolvidas = daObra.filter((p) => p.resolvida_em).sort((a, b) => b.resolvida_em!.localeCompare(a.resolvida_em!));

  const marcar = (p: Pendencia, resolvida: boolean) =>
    executar([{ op: 'atualizar', colecao: 'pendencias', id: p.id, campos: { resolvida_em: resolvida ? new Date().toISOString() : null } }]);

  return (
    <section className="cartao">
      <div className="secao-topo">
        <h3 className="secao-titulo">Pendências {abertas.length > 0 && <span className="contador">{abertas.length}</span>}</h3>
        <button className="botao pequeno" onClick={() => setNova(true)}><Icone nome="mais" tamanho={16} /> Adicionar</button>
      </div>
      {daObra.length === 0 ? (
        <Vazio icone="check" titulo="Nenhuma pendência" />
      ) : (
        <ul className="pendencias">
          {[...abertas, ...resolvidas].map((p) => (
            <li key={p.id} className={`pendencia ${p.resolvida_em ? 'resolvida' : ''} fase-${p.fase}`}>
              <div className="pendencia-info">
                <div className="pendencia-titulo">
                  <strong>{p.tipo}</strong>
                  <span className={`etiqueta fase-${p.fase}`}>{NOME_FASE[p.fase]}</span>
                </div>
                {p.descricao && <span>{p.descricao}</span>}
                <span className="suave">
                  Aberta em {formatarCarimbo(p.aberta_em)}
                  {p.resolvida_em && ` · resolvida em ${formatarCarimbo(p.resolvida_em)}`}
                </span>
              </div>
              {p.resolvida_em ? (
                <button className="botao pequeno texto" onClick={() => marcar(p, false)}>Reabrir</button>
              ) : (
                <button className="botao pequeno" onClick={() => marcar(p, true)}><Icone nome="check" tamanho={16} /> Resolvida</button>
              )}
            </li>
          ))}
        </ul>
      )}
      {nova && <NovaPendencia obra={obra} aoFechar={() => setNova(false)} />}
    </section>
  );
}

function NovaPendencia({ obra, aoFechar }: { obra: Obra; aoFechar: () => void }) {
  const { executar } = useDados();
  const [fase, setFase] = useState<Fase>('cliente');
  const [tipo, setTipo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [erro, setErro] = useState('');

  const salvar = () => {
    if (!tipo) return setErro('Escolha o tipo.');
    executar([{ op: 'inserir', colecao: 'pendencias', item: { id: criarId('p'), obra_id: obra.id, visita_id: null, fase, tipo, descricao: descricao.trim(), aberta_em: new Date().toISOString(), resolvida_em: null } }]);
    aoFechar();
  };

  return (
    <Modal titulo="Nova pendência" aoFechar={aoFechar} rodape={<><button className="botao" onClick={aoFechar}>Cancelar</button><button className="botao primario" onClick={salvar}>Salvar</button></>}>
      <div className="form">
        <fieldset className="grupo">
          <legend>Fase</legend>
          <div className="segmentos">
            {(['cliente', 'montagem'] as Fase[]).map((f) => (
              <button type="button" key={f} className={fase === f ? 'ativo' : ''} aria-pressed={fase === f} onClick={() => { setFase(f); setTipo(''); }}>{NOME_FASE[f]}</button>
            ))}
          </div>
        </fieldset>
        <fieldset className="grupo">
          <legend>Tipo</legend>
          <div className="chips">
            {TIPOS_PENDENCIA[fase].map((t) => (
              <button type="button" key={t} className={`chip ${tipo === t ? 'ativo' : ''}`} aria-pressed={tipo === t} onClick={() => setTipo(t)}>{t}</button>
            ))}
          </div>
        </fieldset>
        <Rotulo texto="Descrição (opcional)">
          <textarea className="campo" rows={2} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </Rotulo>
        {erro && <p className="erro-texto" role="alert">{erro}</p>}
      </div>
    </Modal>
  );
}
