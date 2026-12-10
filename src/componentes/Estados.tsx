import type { ReactNode } from 'react';
import { Icone, type NomeIcone } from './Icone';

export function Vazio({ icone = 'obras', titulo, texto, children }: { icone?: NomeIcone; titulo: string; texto?: string; children?: ReactNode }) {
  return (
    <div className="vazio">
      <Icone nome={icone} tamanho={34} />
      <strong>{titulo}</strong>
      {texto && <p>{texto}</p>}
      {children}
    </div>
  );
}

export function Erro({ texto, aoTentar }: { texto: string; aoTentar: () => void }) {
  return (
    <div className="vazio erro">
      <Icone nome="alerta" tamanho={34} />
      <strong>{texto}</strong>
      <button className="botao" onClick={aoTentar}><Icone nome="recarregar" tamanho={18} /> Tentar de novo</button>
    </div>
  );
}

export function Esqueleto({ linhas = 4, altura = 92 }: { linhas?: number; altura?: number }) {
  return (
    <div className="esqueletos" aria-busy="true" aria-label="Carregando">
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="esqueleto" style={{ height: altura }} />
      ))}
    </div>
  );
}
