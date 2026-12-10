import { useState, type InputHTMLAttributes, type ReactNode } from 'react';
import type { DataISO, Hora, Id, TipoVisita, Visita } from '../dados/tipos';
import { HORARIOS } from '../regras/datas';
import { disponibilidade } from '../regras/disponibilidade';
import { NOME_VISITA, SEQUENCIA_VISITAS } from '../regras/visitas';
import { useDados } from '../estado/Dados';
import { Icone } from './Icone';
import { Modal } from './Modal';
import { CampoEscolha } from './Escolha';
import type { Disponibilidade } from '../regras/disponibilidade';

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

const PERIODOS: { nome: string; de: number; ate: number }[] = [
  { nome: 'Manhã', de: 0, ate: 12 },
  { nome: 'Tarde', de: 12, ate: 18 },
  { nome: 'Noite', de: 18, ate: 24 },
];

/** Horário próprio do app (nunca o seletor do aparelho): lista de 30 em 30 min numa janela, como o calendário. */
export function CampoHora({ valor, aoMudar, rotulo = 'Hora', data, montador, ignorarVisita }: { valor: Hora; aoMudar: (h: Hora) => void; rotulo?: string; data?: DataISO | null; montador?: Id | null; ignorarVisita?: Id }) {
  const [aberto, setAberto] = useState(false);
  const { visitas } = useDados();
  const opcoes = HORARIOS.includes(valor) || !valor ? HORARIOS : [...HORARIOS, valor].sort();
  const ocupadas = new Set(data && montador ? disponibilidade(visitas, montador, data, null, ignorarVisita).noDia.map((v) => v.hora) : []);
  const grupos = PERIODOS.map((p) => ({ ...p, horas: opcoes.filter((h) => { const n = Number(h.slice(0, 2)); return n >= p.de && n < p.ate; }) })).filter((g) => g.horas.length > 0);
  return (
    <>
      <button type="button" className={`campo campo-botao ${valor ? '' : 'vazio-campo'}`} onClick={() => setAberto(true)} aria-label={`${rotulo}: ${valor || 'sem horário'}`}>
        <span>{valor || 'Escolher hora'}</span>
        <Icone nome="relogio" tamanho={18} />
      </button>
      {aberto && (
        <Modal titulo={rotulo} largura="estreita" aoFechar={() => setAberto(false)}>
          <div className="horario">
            {grupos.map((g) => (
              <div key={g.nome} className="hor-grupo" role="group" aria-label={g.nome}>
                <span className="hor-periodo">{g.nome}</span>
                <div className="hor-grade">
                  {g.horas.map((h) => {
                    const classes = ['hor-item'];
                    if (h === valor) classes.push('escolhido');
                    if (ocupadas.has(h)) classes.push('ocupado');
                    return (
                      <button
                        type="button" key={h} className={classes.join(' ')} aria-pressed={h === valor}
                        aria-label={ocupadas.has(h) ? `${h}, montador já tem visita` : h}
                        data-foco-inicial={h === valor ? true : undefined}
                        onClick={() => { aoMudar(h); setAberto(false); }}
                      >
                        {h}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {ocupadas.size > 0 && <span className="hor-legenda"><i className="hor-ponto" aria-hidden="true" /> Montador já tem visita neste horário</span>}
          </div>
        </Modal>
      )}
    </>
  );
}

/** Escolha de montador com aviso de agenda naquele dia e horário. */
export function CampoMontador({ valor, aoMudar, data, hora, ignorarVisita, semAviso }: { valor: Id | null; aoMudar: (id: Id | null) => void; data?: DataISO | null; hora?: Hora | null; ignorarVisita?: Id; semAviso?: boolean }) {
  const { montadores, visitas, obras, clientes } = useDados();
  const disp = data ? disponibilidade(visitas, valor, data, hora ?? null, ignorarVisita) : null;
  const nomeObra = (v: Visita) => clientes.find((c) => c.id === obras.find((o) => o.id === v.obra_id)?.cliente_id)?.nome ?? 'Obra';
  return (
    <>
      <CampoEscolha
        rotulo="Montador" valor={valor} aoMudar={aoMudar} vazio="Sem montador"
        opcoes={montadores.map((m) => ({ valor: m.id, titulo: m.nome, detalhe: data ? <DispMontador visitas={disponibilidade(visitas, m.id, data, hora ?? null, ignorarVisita)} hora={hora} /> : undefined }))}
      />
      {!semAviso && disp && valor && (
        disp.noHorario.length > 0 ? (
          <span className="disp ocupado"><Icone nome="alerta" tamanho={16} /> Já tem visita às {hora}: {nomeObra(disp.noHorario[0])}. Escolha outro horário.</span>
        ) : disp.noDia.length > 0 ? (
          <span className="disp livre"><Icone nome="check" tamanho={16} /> Livre{hora ? ` às ${hora}` : ''}. Outras visitas no dia: {disp.noDia.map((v) => `${v.hora} ${nomeObra(v).split(' ')[0]}`).join(', ')}.</span>
        ) : (
          <span className="disp livre"><Icone nome="check" tamanho={16} /> Livre neste dia.</span>
        )
      )}
    </>
  );
}

function DispMontador({ visitas: d, hora }: { visitas: Disponibilidade; hora?: Hora | null }) {
  const dia = d.noDia.length > 0 ? ` · no dia: ${d.noDia.map((v) => v.hora).join(', ')}` : '';
  if (d.noHorario.length > 0) return <span className="escolha-detalhe ocupado">Ocupado às {hora}{dia}</span>;
  if (d.noDia.length > 0) return <span className="escolha-detalhe livre">Livre{hora ? ` às ${hora}` : ''}{dia}</span>;
  return <span className="escolha-detalhe livre">Livre o dia todo</span>;
}

/** Tipo de visita, na ordem do processo. */
export function CampoTipoVisita({ valor, aoMudar }: { valor: TipoVisita; aoMudar: (t: TipoVisita) => void }) {
  return (
    <CampoEscolha
      rotulo="Tipo de visita" valor={valor} aoMudar={(t) => t && aoMudar(t)}
      opcoes={SEQUENCIA_VISITAS.map((t, i) => ({ valor: t, titulo: NOME_VISITA[t], detalhe: `Etapa ${i + 1} de ${SEQUENCIA_VISITAS.length}` }))}
    />
  );
}
