import { useState, type ReactNode } from 'react';
import { Icone } from './Icone';
import { Modal } from './Modal';

export interface OpcaoEscolha<T extends string> {
  valor: T;
  titulo: string;
  detalhe?: ReactNode;
  /** Texto usado na busca, além do título. */
  termos?: string;
}

const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Lista de escolha própria do app (nunca o seletor do aparelho), numa janela como o calendário. */
export function CampoEscolha<T extends string>({ valor, aoMudar, rotulo, opcoes, vazio, busca = false, focoInicial = false }: {
  valor: T | null;
  aoMudar: (v: T | null) => void;
  rotulo: string;
  opcoes: OpcaoEscolha<T>[];
  /** Texto da opção "nenhum" (ex.: "Sem montador"). Sem ele, não há opção vazia. */
  vazio?: string;
  busca?: boolean;
  focoInicial?: boolean;
}) {
  const [aberto, setAberto] = useState(false);
  const [termo, setTermo] = useState('');
  const atual = opcoes.find((o) => o.valor === valor);
  const t = normalizar(termo.trim());
  const visiveis = t ? opcoes.filter((o) => normalizar(`${o.titulo} ${o.termos ?? ''}`).includes(t)) : opcoes;
  const escolher = (v: T | null) => { aoMudar(v); setAberto(false); setTermo(''); };
  const fechar = () => { setAberto(false); setTermo(''); };

  return (
    <>
      <button
        type="button" className={`campo campo-botao ${atual ? '' : 'vazio-campo'}`} onClick={() => setAberto(true)}
        aria-haspopup="dialog" aria-label={`${rotulo}: ${atual?.titulo ?? vazio ?? 'nada escolhido'}`}
        {...(focoInicial ? { 'data-foco-inicial': true } : {})}
      >
        <span className="escolha-texto">{atual?.titulo ?? vazio ?? `Escolher ${rotulo.toLowerCase()}`}</span>
        <Icone nome="abaixo" tamanho={18} />
      </button>
      {aberto && (
        <Modal titulo={rotulo} largura="estreita" aoFechar={fechar}>
          <div className="escolha">
            {busca && (
              <label className="busca">
                <Icone nome="busca" tamanho={18} />
                <input value={termo} onChange={(e) => setTermo(e.target.value)} placeholder="Buscar" aria-label={`Buscar ${rotulo.toLowerCase()}`} data-foco-inicial />
              </label>
            )}
            <ul className="escolha-opcoes" role="listbox" aria-label={rotulo}>
              {vazio && !t && (
                <li><Opcao ativo={valor === null} titulo={vazio} aoEscolher={() => escolher(null)} foco={!busca && valor === null} /></li>
              )}
              {visiveis.map((o) => (
                <li key={o.valor}><Opcao ativo={o.valor === valor} titulo={o.titulo} detalhe={o.detalhe} aoEscolher={() => escolher(o.valor)} foco={!busca && o.valor === valor} /></li>
              ))}
              {visiveis.length === 0 && <li className="escolha-nada">Nada encontrado.</li>}
            </ul>
          </div>
        </Modal>
      )}
    </>
  );
}

function Opcao({ ativo, titulo, detalhe, aoEscolher, foco }: { ativo: boolean; titulo: string; detalhe?: ReactNode; aoEscolher: () => void; foco: boolean }) {
  return (
    <button type="button" role="option" aria-selected={ativo} className={`escolha-opcao ${ativo ? 'escolhido' : ''}`} onClick={aoEscolher} {...(foco ? { 'data-foco-inicial': true } : {})}>
      <span className="escolha-corpo">
        <span className="escolha-titulo">{titulo}</span>
        {detalhe && <span className="escolha-detalhe">{detalhe}</span>}
      </span>
      {ativo && <Icone nome="check" tamanho={20} />}
    </button>
  );
}
