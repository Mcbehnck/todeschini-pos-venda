import { useState } from 'react';
import type { DataISO, Id, Obra, TipoVisita, Visita } from '../../dados/tipos';
import { criarId, useDados, type Operacao } from '../../estado/Dados';
import { useAvisar } from '../../estado/Avisos';
import { Modal } from '../../componentes/Modal';
import { CampoData } from '../../componentes/Calendario';
import { CampoHora, CampoMontador, Rotulo } from '../../componentes/Campos';
import { agoraHora, hoje, somarDias } from '../../regras/datas';
import { NOME_FASE, NOME_VISITA, SEQUENCIA_VISITAS, TIPOS_PENDENCIA, faseDaVisita, proximoTipo } from '../../regras/visitas';

/** Registra a visita feita, as pendências encontradas e sugere a próxima visita. */
export function VisitaFeita({ visita, obra, aoFechar }: { visita: Visita; obra: Obra; aoFechar: () => void }) {
  const { executar } = useDados();
  const avisar = useAvisar();
  const [data, setData] = useState<DataISO | null>(hoje());
  const [hora, setHora] = useState(agoraHora());
  const fase = faseDaVisita(visita.tipo);
  const [achou, setAchou] = useState(false);
  const [marcadas, setMarcadas] = useState<Record<string, string>>({});
  const seguinte = proximoTipo(visita.tipo);
  const [agendar, setAgendar] = useState(!!seguinte);
  const [prox, setProx] = useState<{ tipo: TipoVisita; data: DataISO | null; hora: string; montador: Id | null }>({
    tipo: seguinte ?? visita.tipo,
    data: somarDias(hoje(), 7),
    hora: '08:00',
    montador: visita.montador_id ?? obra.montador_id,
  });
  const [erro, setErro] = useState('');

  const alternar = (tipo: string) =>
    setMarcadas((m) => {
      const n = { ...m };
      if (tipo in n) delete n[tipo];
      else n[tipo] = '';
      return n;
    });

  const salvar = () => {
    if (!data) return setErro('Escolha a data da visita.');
    if (achou && Object.keys(marcadas).length === 0) return setErro('Marque as pendências encontradas.');
    if (agendar && !prox.data) return setErro('Escolha a data da próxima visita.');
    const agora = new Date().toISOString();
    const ops: Operacao[] = [
      { op: 'atualizar', colecao: 'visitas', id: visita.id, campos: { feita: true, data, hora, feita_em: new Date(`${data}T${hora}:00`).toISOString() } },
    ];
    if (achou) {
      for (const [tipo, descricao] of Object.entries(marcadas)) {
        ops.push({ op: 'inserir', colecao: 'pendencias', item: { id: criarId('p'), obra_id: obra.id, visita_id: visita.id, fase, tipo, descricao: descricao.trim(), aberta_em: agora, resolvida_em: null } });
      }
    }
    if (agendar && prox.data) {
      ops.push({ op: 'inserir', colecao: 'visitas', item: { id: criarId('v'), obra_id: obra.id, tipo: prox.tipo, data: prox.data, hora: prox.hora, montador_id: prox.montador, observacao: '', feita: false, feita_em: null } });
    }
    executar(ops).then((ok) => ok && avisar('Visita registrada.', 'ok'));
    aoFechar();
  };

  return (
    <Modal
      titulo="Visita feita"
      aoFechar={aoFechar}
      rodape={<><button className="botao" onClick={aoFechar}>Cancelar</button><button className="botao primario" onClick={salvar}>Salvar</button></>}
    >
      <div className="form">
        <p className="destaque">{NOME_VISITA[visita.tipo]}</p>
        <div className="form-linha">
          <Rotulo texto="Data"><CampoData rotulo="Data da visita" valor={data} aoMudar={setData} /></Rotulo>
          <Rotulo texto="Hora"><CampoHora rotulo="Hora da visita" valor={hora} aoMudar={setHora} /></Rotulo>
        </div>

        <fieldset className="grupo">
          <legend>Encontrou pendências?</legend>
          <div className="segmentos">
            <button type="button" className={!achou ? 'ativo' : ''} aria-pressed={!achou} onClick={() => setAchou(false)}>Não</button>
            <button type="button" className={achou ? 'ativo' : ''} aria-pressed={achou} onClick={() => setAchou(true)}>Sim</button>
          </div>
        </fieldset>

        {achou && (
          <fieldset className="grupo">
            <legend>Pendências da fase {NOME_FASE[fase]}</legend>
            <div className="chips">
              {TIPOS_PENDENCIA[fase].map((t) => (
                <button type="button" key={t} className={`chip ${t in marcadas ? 'ativo' : ''}`} aria-pressed={t in marcadas} onClick={() => alternar(t)}>{t}</button>
              ))}
            </div>
            {Object.keys(marcadas).map((t) => (
              <Rotulo key={t} texto={`${t}: descrição (opcional)`}>
                <input className="campo" value={marcadas[t]} onChange={(e) => setMarcadas((m) => ({ ...m, [t]: e.target.value }))} />
              </Rotulo>
            ))}
          </fieldset>
        )}

        <fieldset className="grupo cartao-suave">
          <label className="caixa-marcar">
            <input type="checkbox" checked={agendar} onChange={(e) => setAgendar(e.target.checked)} />
            <span>Agendar a próxima visita</span>
          </label>
          {agendar && (
            <>
              <Rotulo texto="Tipo">
                <select className="campo" value={prox.tipo} onChange={(e) => setProx({ ...prox, tipo: e.target.value as TipoVisita })}>
                  {SEQUENCIA_VISITAS.map((t) => <option key={t} value={t}>{NOME_VISITA[t]}</option>)}
                </select>
              </Rotulo>
              <div className="form-linha">
                <Rotulo texto="Data"><CampoData rotulo="Data da próxima visita" valor={prox.data} aoMudar={(d) => setProx({ ...prox, data: d })} /></Rotulo>
                <Rotulo texto="Hora"><CampoHora rotulo="Hora da próxima visita" valor={prox.hora} aoMudar={(h) => setProx({ ...prox, hora: h })} data={prox.data} montador={prox.montador} /></Rotulo>
              </div>
              <Rotulo texto="Montador">
                <CampoMontador valor={prox.montador} aoMudar={(m) => setProx({ ...prox, montador: m })} data={prox.data} hora={prox.hora} />
              </Rotulo>
            </>
          )}
        </fieldset>
        {erro && <p className="erro-texto" role="alert">{erro}</p>}
      </div>
    </Modal>
  );
}
