import type { InputHTMLAttributes, ReactNode } from 'react';
import type { DataISO, Hora, Id, Visita } from '../dados/tipos';
import { HORARIOS } from '../regras/datas';
import { disponibilidade } from '../regras/disponibilidade';
import { NOME_VISITA } from '../regras/visitas';
import { useDados } from '../estado/Dados';
import { Icone } from './Icone';

export function Rotulo({ texto, children, dica, className = '' }: { texto: string; children: ReactNode; dica?: ReactNode; className?: string }) {
  return (
    <label className={`rotulo ${className}`}>
      <span className="rotulo-texto">{texto}</span>
      {children}
      {dica && <span className="dica">{dica}</span>}
    </label>
  );
}

export function Texto({ valor, aoMudar, mascara, ...resto }: { valor: string; aoMudar: (v: string) => void; mascara?: (v: string) => string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  return <input className="campo" value={valor} onChange={(e) => aoMudar(mascara ? mascara(e.target.value) : e.target.value)} {...resto} />;
}

export function CampoHora({ valor, aoMudar }: { valor: Hora; aoMudar: (h: Hora) => void }) {
  const opcoes = HORARIOS.includes(valor) || !valor ? HORARIOS : [...HORARIOS, valor].sort();
  return (
    <select className="campo" value={valor} onChange={(e) => aoMudar(e.target.value)}>
      {opcoes.map((h) => <option key={h} value={h}>{h}</option>)}
    </select>
  );
}

/** Escolha de montador com aviso de agenda naquele dia e horário. */
export function CampoMontador({ valor, aoMudar, data, hora, ignorarVisita, semAviso }: { valor: Id | null; aoMudar: (id: Id | null) => void; data?: DataISO | null; hora?: Hora | null; ignorarVisita?: Id; semAviso?: boolean }) {
  const { montadores, visitas, obras, clientes } = useDados();
  const disp = data ? disponibilidade(visitas, valor, data, hora ?? null, ignorarVisita) : null;
  const nomeObra = (v: Visita) => clientes.find((c) => c.id === obras.find((o) => o.id === v.obra_id)?.cliente_id)?.nome ?? 'Obra';
  return (
    <>
      <select className="campo" value={valor ?? ''} onChange={(e) => aoMudar(e.target.value || null)}>
        <option value="">Sem montador</option>
        {montadores.map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
      </select>
      {!semAviso && disp && valor && (
        disp.noHorario.length > 0 ? (
          <span className="disp ocupado"><Icone nome="alerta" tamanho={16} /> Já tem visita neste horário: {nomeObra(disp.noHorario[0])}.</span>
        ) : disp.noDia.length > 0 ? (
          <span className="disp atencao"><Icone nome="relogio" tamanho={16} /> Neste dia: {disp.noDia.map((v) => `${v.hora} ${NOME_VISITA[v.tipo].split(' ')[0]} (${nomeObra(v).split(' ')[0]})`).join(', ')}.</span>
        ) : (
          <span className="disp livre"><Icone nome="check" tamanho={16} /> Livre neste dia.</span>
        )
      )}
    </>
  );
}
