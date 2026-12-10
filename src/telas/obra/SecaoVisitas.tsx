import { useState } from 'react';
import type { Obra, Visita } from '../../dados/tipos';
import { useDados } from '../../estado/Dados';
import { nomeMontador } from '../../estado/consultas';
import { DIAS_CURTOS, dataRelativa, deISO, diferencaDias, formatarCarimbo, formatarData, hoje } from '../../regras/datas';
import { NOME_VISITA, ordenarVisitas } from '../../regras/visitas';
import { Icone } from '../../componentes/Icone';
import { Vazio } from '../../componentes/Estados';
import { useConfirmar } from '../../componentes/Confirmar';
import { FormVisita } from './FormVisita';
import { VisitaFeita } from './VisitaFeita';

function dataVisita(d: string) {
  if (Math.abs(diferencaDias(d, hoje())) <= 1) return `${dataRelativa(d)}, ${formatarData(d)}`;
  return `${DIAS_CURTOS[deISO(d).getDay()]}, ${formatarData(d)}`;
}

export function SecaoVisitas({ obra }: { obra: Obra }) {
  const { visitas, montadores, executar } = useDados();
  const confirmar = useConfirmar();
  const [form, setForm] = useState<{ visita?: Visita } | null>(null);
  const [feita, setFeita] = useState<Visita | null>(null);
  const lista = ordenarVisitas(visitas.filter((v) => v.obra_id === obra.id));

  const excluir = async (v: Visita) => {
    const ok = await confirmar({ titulo: 'Excluir esta visita?', texto: `${NOME_VISITA[v.tipo]}, ${formatarData(v.data)} às ${v.hora}.`, confirmar: 'Excluir', perigo: true });
    if (ok) executar([{ op: 'excluir', colecao: 'visitas', id: v.id }]);
  };

  return (
    <section className="cartao">
      <div className="secao-topo">
        <h3 className="secao-titulo">Visitas</h3>
        <button className="botao pequeno" onClick={() => setForm({})}><Icone nome="mais" tamanho={16} /> Agendar</button>
      </div>
      {lista.length === 0 ? (
        <Vazio icone="agenda" titulo="Nenhuma visita" texto="Agende a primeira visita da obra." />
      ) : (
        <ul className="visitas">
          {lista.map((v) => (
            <li key={v.id} className={`visita ${v.feita ? 'feita' : ''}`}>
              <div className="visita-info">
                <strong>{NOME_VISITA[v.tipo]}</strong>
                <span>{dataVisita(v.data)} às {v.hora}</span>
                <span className="suave">{nomeMontador(montadores, v.montador_id)}</span>
                {v.observacao && <span className="suave obs">{v.observacao}</span>}
                <span className={`marca-visita ${v.feita ? 'ok' : ''}`}>
                  {v.feita ? <><Icone nome="check" tamanho={14} /> Feita em {formatarCarimbo(v.feita_em)}</> : 'Agendada'}
                </span>
              </div>
              <div className="acoes-icone">
                <button className="botao-icone" onClick={() => setForm({ visita: v })} aria-label="Alterar visita"><Icone nome="editar" tamanho={20} /></button>
                <button className="botao-icone" onClick={() => excluir(v)} aria-label="Excluir visita"><Icone nome="lixeira" tamanho={20} /></button>
              </div>
              {!v.feita && <button className="botao primario visita-feita" onClick={() => setFeita(v)}><Icone nome="check" tamanho={18} /> Visita feita</button>}
            </li>
          ))}
        </ul>
      )}
      {form && <FormVisita obra={obra} visita={form.visita} aoFechar={() => setForm(null)} />}
      {feita && <VisitaFeita visita={feita} obra={obra} aoFechar={() => setFeita(null)} />}
    </section>
  );
}
