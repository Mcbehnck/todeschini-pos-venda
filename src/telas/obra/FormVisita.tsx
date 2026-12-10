import { useState } from 'react';
import type { DataISO, Id, Obra, TipoVisita, Visita } from '../../dados/tipos';
import { criarId, useDados, type Operacao } from '../../estado/Dados';
import { nomeCliente } from '../../estado/consultas';
import { Modal } from '../../componentes/Modal';
import { CampoEscolha } from '../../componentes/Escolha';
import { CampoData } from '../../componentes/Calendario';
import { CampoHora, CampoTipoVisita, CampoMontador, Rotulo } from '../../componentes/Campos';
import { ordenarVisitas, proximoTipo } from '../../regras/visitas';
import { primeiroHorarioLivre } from '../../regras/disponibilidade';
import { HORARIOS } from '../../regras/datas';
import { useAvisar } from '../../estado/Avisos';

interface Props {
  obra?: Obra;
  visita?: Visita;
  inicial?: { montador_id?: Id | null; data?: DataISO };
  aoFechar: () => void;
}

/** Tipo sugerido: o seguinte ao último feito. */
export function tipoSugerido(visitas: Visita[]): TipoVisita {
  const feitas = ordenarVisitas(visitas.filter((v) => v.feita));
  const ultima = feitas[feitas.length - 1];
  return ultima ? proximoTipo(ultima.tipo) ?? ultima.tipo : 'vistoria_pre';
}

/** Agendar ou alterar visita. Sem obra, pede para escolher (vindo da Agenda). */
export function FormVisita({ obra, visita, inicial, aoFechar }: Props) {
  const { visitas, obras, clientes, executar } = useDados();
  const avisar = useAvisar();
  const [obraId, setObraId] = useState<Id>(visita?.obra_id ?? obra?.id ?? '');
  const obraAtual = obras.find((o) => o.id === obraId);
  const [tipo, setTipo] = useState<TipoVisita>(visita?.tipo ?? tipoSugerido(visitas.filter((v) => v.obra_id === obraId)));
  const [data, setData] = useState<DataISO | null>(visita?.data ?? inicial?.data ?? null);
  const [hora, setHora] = useState(() => visita?.hora ?? (inicial?.montador_id && inicial.data ? primeiroHorarioLivre(visitas, inicial.montador_id, inicial.data, HORARIOS) : '08:00'));
  const [montador, setMontador] = useState<Id | null>(visita ? visita.montador_id : inicial?.montador_id !== undefined ? inicial.montador_id : obra?.montador_id ?? null);
  const [observacao, setObservacao] = useState(visita?.observacao ?? '');
  const [erro, setErro] = useState('');

  const escolherObra = (id: Id) => {
    setObraId(id);
    setTipo(tipoSugerido(visitas.filter((v) => v.obra_id === id)));
    if (inicial?.montador_id === undefined) setMontador(obras.find((o) => o.id === id)?.montador_id ?? null);
  };

  const salvar = () => {
    if (!obraId) return setErro('Escolha a obra.');
    if (!data) return setErro('Escolha a data.');
    const campos = { tipo, data, hora, montador_id: montador, observacao: observacao.trim() };
    const op: Operacao = visita
      ? { op: 'atualizar', colecao: 'visitas', id: visita.id, campos }
      : { op: 'inserir', colecao: 'visitas', item: { id: criarId('v'), obra_id: obraId, feita: false, feita_em: null, ...campos } };
    executar([op]).then((ok) => ok && avisar(visita ? 'Visita alterada.' : 'Visita agendada.', 'ok'));
    aoFechar();
  };

  return (
    <Modal
      titulo={visita ? 'Alterar visita' : 'Agendar visita'}
      aoFechar={aoFechar}
      rodape={<><button className="botao" onClick={aoFechar}>Cancelar</button><button className="botao primario" onClick={salvar}>Salvar</button></>}
    >
      <div className="form">
        {!obra && !visita && (
          <Rotulo texto="Obra">
            <CampoEscolha
              rotulo="Obra" valor={obraId || null} aoMudar={(id) => id && escolherObra(id)} busca focoInicial
              opcoes={[...obras].sort((x, y) => nomeCliente(clientes, x.cliente_id).localeCompare(nomeCliente(clientes, y.cliente_id))).map((o) => ({
                valor: o.id, titulo: nomeCliente(clientes, o.cliente_id), detalhe: `${o.bairro}, ${o.cidade}`, termos: `${o.bairro} ${o.cidade} ${o.rua_numero}`,
              }))}
            />
          </Rotulo>
        )}
        {obraAtual && !obra && visita && <p className="suave">{nomeCliente(clientes, obraAtual.cliente_id)}</p>}
        <Rotulo texto="Tipo">
          <CampoTipoVisita valor={tipo} aoMudar={(t) => setTipo(t)} />
        </Rotulo>
        <div className="form-linha">
          <Rotulo texto="Data"><CampoData rotulo="Data da visita" valor={data} aoMudar={setData} /></Rotulo>
          <Rotulo texto="Hora"><CampoHora rotulo="Hora da visita" valor={hora} aoMudar={setHora} data={data} montador={montador} ignorarVisita={visita?.id} /></Rotulo>
        </div>
        <Rotulo texto="Montador">
          <CampoMontador valor={montador} aoMudar={setMontador} data={data} hora={hora} ignorarVisita={visita?.id} />
        </Rotulo>
        <Rotulo texto="Observação">
          <textarea className="campo" rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} />
        </Rotulo>
        {erro && <p className="erro-texto" role="alert">{erro}</p>}
      </div>
    </Modal>
  );
}
