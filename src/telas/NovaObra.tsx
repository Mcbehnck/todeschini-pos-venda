import { useState } from 'react';
import type { Cliente, DataISO, Id, TipoVisita } from '../dados/tipos';
import { repositorio } from '../dados';
import { criarId, useDados, type Operacao } from '../estado/Dados';
import { useAvisar } from '../estado/Avisos';
import { normalizar } from '../estado/consultas';
import { ir } from '../estado/uteis';
import { Modal } from '../componentes/Modal';
import { CampoData } from '../componentes/Calendario';
import { CampoHora, CampoMontador, Rotulo, Texto } from '../componentes/Campos';
import { mascaraCep, mascaraCpf, mascaraTelefone, soDigitos } from '../regras/mascaras';
import { NOME_VISITA, SEQUENCIA_VISITAS } from '../regras/visitas';

type Endereco = Pick<Cliente, 'cep' | 'rua_numero' | 'complemento' | 'bairro' | 'cidade'>;
const enderecoVazio: Endereco = { cep: '', rua_numero: '', complemento: '', bairro: '', cidade: '' };
const clienteVazio = { nome: '', cpf: '', telefone: '', email: '', ...enderecoVazio };

/** Campos de endereço com máscara de CEP e ponto de encaixe para buscar o endereço. */
export function CamposEndereco({ valor, aoMudar }: { valor: Endereco; aoMudar: (e: Endereco) => void }) {
  const mudarCep = async (cep: string) => {
    aoMudar({ ...valor, cep });
    if (soDigitos(cep).length === 8) {
      const achado = await repositorio.buscarCep(cep).catch(() => null);
      if (achado) aoMudar({ ...valor, cep, rua_numero: achado.rua, bairro: achado.bairro, cidade: achado.cidade });
    }
  };
  return (
    <div className="form-grade">
      <Rotulo texto="CEP"><Texto valor={valor.cep} aoMudar={mudarCep} mascara={mascaraCep} inputMode="numeric" placeholder="00000-000" /></Rotulo>
      <Rotulo texto="Rua e número" className="largo2"><Texto valor={valor.rua_numero} aoMudar={(v) => aoMudar({ ...valor, rua_numero: v })} /></Rotulo>
      <Rotulo texto="Complemento"><Texto valor={valor.complemento} aoMudar={(v) => aoMudar({ ...valor, complemento: v })} /></Rotulo>
      <Rotulo texto="Bairro"><Texto valor={valor.bairro} aoMudar={(v) => aoMudar({ ...valor, bairro: v })} /></Rotulo>
      <Rotulo texto="Cidade"><Texto valor={valor.cidade} aoMudar={(v) => aoMudar({ ...valor, cidade: v })} /></Rotulo>
    </div>
  );
}

export function NovaObra({ aoFechar }: { aoFechar: () => void }) {
  const { clientes, executar } = useDados();
  const avisar = useAvisar();
  const [modoCliente, setModoCliente] = useState<'existente' | 'novo'>('existente');
  const [busca, setBusca] = useState('');
  const [clienteId, setClienteId] = useState<Id | null>(null);
  const [novoCliente, setNovoCliente] = useState(clienteVazio);
  const [endereco, setEndereco] = useState<Endereco>(enderecoVazio);
  const [comodos, setComodos] = useState('1');
  const [contrato, setContrato] = useState<DataISO | null>(null);
  const [montagem, setMontagem] = useState<DataISO | null>(null);
  const [montador, setMontador] = useState<Id | null>(null);
  const [observacao, setObservacao] = useState('');
  const [visita, setVisita] = useState<{ tipo: TipoVisita; data: DataISO | null; hora: string; montador: Id | null; mexeu: boolean }>({ tipo: 'vistoria_pre', data: null, hora: '08:00', montador: null, mexeu: false });
  const [erro, setErro] = useState('');

  const termo = normalizar(busca.trim());
  const achados = clientes.filter((c) => !termo || normalizar(`${c.nome} ${c.cpf} ${c.telefone}`).includes(termo)).sort((a, b) => a.nome.localeCompare(b.nome));

  const escolherCliente = (c: Cliente) => {
    setClienteId(c.id);
    setEndereco({ cep: c.cep, rua_numero: c.rua_numero, complemento: c.complemento, bairro: c.bairro, cidade: c.cidade });
  };

  const mudarNovoCliente = (campos: Partial<typeof clienteVazio>) => {
    const n = { ...novoCliente, ...campos };
    setNovoCliente(n);
    // Endereço da obra acompanha o do cliente novo enquanto ninguém mexe nele.
    const mudouEndereco = Object.keys(campos).some((k) => k in enderecoVazio);
    if (mudouEndereco) setEndereco({ cep: n.cep, rua_numero: n.rua_numero, complemento: n.complemento, bairro: n.bairro, cidade: n.cidade });
  };

  const escolherMontador = (m: Id | null) => {
    setMontador(m);
    if (!visita.mexeu) setVisita({ ...visita, montador: m });
  };

  const salvar = () => {
    if (modoCliente === 'existente' && !clienteId) return setErro('Escolha o cliente.');
    if (modoCliente === 'novo' && !novoCliente.nome.trim()) return setErro('Escreva o nome do cliente.');
    if (!endereco.rua_numero.trim() || !endereco.cidade.trim()) return setErro('Preencha rua, número e cidade da obra.');
    if (!visita.data) return setErro('Escolha a data da primeira visita.');
    const ops: Operacao[] = [];
    let cid = clienteId;
    if (modoCliente === 'novo') {
      cid = criarId('c');
      ops.push({ op: 'inserir', colecao: 'clientes', item: { id: cid, ...novoCliente, nome: novoCliente.nome.trim() } });
    }
    const obraId = criarId('o');
    ops.push({
      op: 'inserir', colecao: 'obras',
      item: { id: obraId, cliente_id: cid!, ...endereco, comodos: Math.max(1, Number(comodos) || 1), data_contrato: contrato, data_montagem: montagem, montador_id: montador, observacao: observacao.trim(), criada_em: new Date().toISOString() },
    });
    ops.push({
      op: 'inserir', colecao: 'visitas',
      item: { id: criarId('v'), obra_id: obraId, tipo: visita.tipo, data: visita.data, hora: visita.hora, montador_id: visita.montador, observacao: '', feita: false, feita_em: null },
    });
    executar(ops, 'Não foi possível criar a obra.').then((ok) => ok && avisar('Obra criada.', 'ok'));
    ir(`obra/${obraId}`);
    aoFechar();
  };

  return (
    <Modal titulo="Nova obra" largura="larga" aoFechar={aoFechar} rodape={<><button className="botao" onClick={aoFechar}>Cancelar</button><button className="botao primario" onClick={salvar}>Criar obra</button></>}>
      <div className="form">
        <fieldset className="grupo">
          <legend>Cliente</legend>
          <div className="segmentos">
            <button type="button" className={modoCliente === 'existente' ? 'ativo' : ''} aria-pressed={modoCliente === 'existente'} onClick={() => setModoCliente('existente')}>Cliente cadastrado</button>
            <button type="button" className={modoCliente === 'novo' ? 'ativo' : ''} aria-pressed={modoCliente === 'novo'} onClick={() => { setModoCliente('novo'); setClienteId(null); setEndereco({ cep: novoCliente.cep, rua_numero: novoCliente.rua_numero, complemento: novoCliente.complemento, bairro: novoCliente.bairro, cidade: novoCliente.cidade }); }}>Cliente novo</button>
          </div>
          {modoCliente === 'existente' ? (
            <>
              <input className="campo" type="search" placeholder="Buscar por nome, CPF ou telefone" value={busca} onChange={(e) => setBusca(e.target.value)} data-foco-inicial />
              <ul className="escolha-lista" role="listbox" aria-label="Clientes">
                {achados.length === 0 && <li className="suave">Nenhum cliente encontrado.</li>}
                {achados.map((c) => (
                  <li key={c.id}>
                    <button type="button" role="option" aria-selected={clienteId === c.id} className={clienteId === c.id ? 'ativo' : ''} onClick={() => escolherCliente(c)}>
                      <strong>{c.nome}</strong>
                      <span className="suave">{c.bairro}, {c.cidade} · {c.telefone}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <div className="form-grade">
              <Rotulo texto="Nome" className="largo2"><Texto valor={novoCliente.nome} aoMudar={(v) => mudarNovoCliente({ nome: v })} /></Rotulo>
              <Rotulo texto="CPF"><Texto valor={novoCliente.cpf} aoMudar={(v) => mudarNovoCliente({ cpf: v })} mascara={mascaraCpf} inputMode="numeric" /></Rotulo>
              <Rotulo texto="Telefone"><Texto valor={novoCliente.telefone} aoMudar={(v) => mudarNovoCliente({ telefone: v })} mascara={mascaraTelefone} inputMode="tel" /></Rotulo>
              <Rotulo texto="E-mail" className="largo2"><Texto valor={novoCliente.email} aoMudar={(v) => mudarNovoCliente({ email: v })} type="email" /></Rotulo>
              <div className="largo3"><CamposEndereco valor={novoCliente} aoMudar={(e) => mudarNovoCliente(e)} /></div>
            </div>
          )}
        </fieldset>

        <fieldset className="grupo">
          <legend>Endereço da obra</legend>
          <p className="dica">Vem do cadastro do cliente. Pode ser alterado.</p>
          <CamposEndereco valor={endereco} aoMudar={setEndereco} />
        </fieldset>

        <fieldset className="grupo">
          <legend>Obra</legend>
          <div className="form-grade">
            <Rotulo texto="Cômodos"><Texto valor={comodos} aoMudar={(v) => setComodos(v.replace(/\D/g, '').slice(0, 2))} inputMode="numeric" /></Rotulo>
            <Rotulo texto="Fechamento do contrato"><CampoData rotulo="Fechamento do contrato" valor={contrato} aoMudar={setContrato} permitirVazio /></Rotulo>
            <Rotulo texto="Data da montagem"><CampoData rotulo="Data da montagem" valor={montagem} aoMudar={setMontagem} permitirVazio /></Rotulo>
            <Rotulo texto="Montador" className="largo2"><CampoMontador valor={montador} aoMudar={escolherMontador} semAviso /></Rotulo>
            <Rotulo texto="Observação" className="largo3"><textarea className="campo" rows={2} value={observacao} onChange={(e) => setObservacao(e.target.value)} /></Rotulo>
          </div>
          <p className="dica">O status é calculado pelas visitas e pendências.</p>
        </fieldset>

        <fieldset className="grupo">
          <legend>Primeira visita</legend>
          <div className="form-grade">
            <Rotulo texto="Tipo" className="largo2">
              <select className="campo" value={visita.tipo} onChange={(e) => setVisita({ ...visita, tipo: e.target.value as TipoVisita })}>
                {SEQUENCIA_VISITAS.map((t) => <option key={t} value={t}>{NOME_VISITA[t]}</option>)}
              </select>
            </Rotulo>
            <Rotulo texto="Data"><CampoData rotulo="Data da primeira visita" valor={visita.data} aoMudar={(d) => setVisita({ ...visita, data: d })} /></Rotulo>
            <Rotulo texto="Hora"><CampoHora rotulo="Hora da primeira visita" valor={visita.hora} aoMudar={(h) => setVisita({ ...visita, hora: h })} data={visita.data} montador={visita.montador} /></Rotulo>
            <Rotulo texto="Montador" className="largo2">
              <CampoMontador valor={visita.montador} aoMudar={(m) => setVisita({ ...visita, montador: m, mexeu: true })} data={visita.data} hora={visita.hora} />
            </Rotulo>
          </div>
        </fieldset>
        {erro && <p className="erro-texto" role="alert">{erro}</p>}
      </div>
    </Modal>
  );
}
