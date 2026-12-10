import { useState } from 'react';
import type { Cliente, Montador } from '../dados/tipos';
import { modoExemplo, repositorio } from '../dados';
import { criarId, useDados } from '../estado/Dados';
import { useAvisar } from '../estado/Avisos';
import { normalizar } from '../estado/consultas';
import type { Tema } from '../estado/Tema';
import { useComputador } from '../estado/uteis';
import { efeitoExcluirMontador, plural, podeExcluirCliente } from '../regras/exclusao';
import { mascaraCpf, mascaraTelefone } from '../regras/mascaras';
import { Icone } from '../componentes/Icone';
import { Modal } from '../componentes/Modal';
import { Rotulo, Texto } from '../componentes/Campos';
import { Erro, Esqueleto, Vazio } from '../componentes/Estados';
import { useConfirmar } from '../componentes/Confirmar';
import { CamposEndereco } from './NovaObra';

interface Props { tema: Tema; setTema: (t: Tema) => void; aoSair: () => void }

export function Ajustes({ tema, setTema, aoSair }: Props) {
  const computador = useComputador();
  const confirmar = useConfirmar();
  const dados = useDados();
  const avisar = useAvisar();

  const sair = async () => {
    if (!(await confirmar({ titulo: 'Sair do app?', confirmar: 'Sair' }))) return;
    await repositorio.sair();
    aoSair();
  };

  const restaurar = async () => {
    const ok = await confirmar({ titulo: 'Restaurar dados de exemplo?', texto: 'Tudo o que foi alterado neste aparelho volta ao início.', confirmar: 'Restaurar', perigo: true });
    if (!ok || !repositorio.restaurarExemplo) return;
    await repositorio.restaurarExemplo();
    dados.recarregar();
    avisar('Dados de exemplo restaurados.', 'ok');
  };

  const blocoTema = (
    <section className="cartao">
      <h3 className="secao-titulo">Tema</h3>
      <div className="segmentos" role="radiogroup" aria-label="Tema">
        {(['sistema', 'claro', 'escuro'] as Tema[]).map((t) => (
          <button key={t} role="radio" aria-checked={tema === t} className={tema === t ? 'ativo' : ''} onClick={() => setTema(t)}>
            {t === 'sistema' ? 'Sistema' : t === 'claro' ? 'Claro' : 'Escuro'}
          </button>
        ))}
      </div>
      <p className="dica">Sistema segue o tema do aparelho.</p>
    </section>
  );

  const blocoSair = (
    <button className="botao largo" onClick={sair}><Icone nome="sair" tamanho={18} /> Sair</button>
  );

  if (!computador) {
    return (
      <div className="ajustes">
        {blocoTema}
        <section className="cartao">
          <h3 className="secao-titulo">Sobre o app</h3>
          <p>Pós-venda Todeschini, versão 2.0.</p>
          <p className="suave">Obras, visitas, pendências e fotos da montagem.{modoExemplo && ' Rodando com dados de exemplo.'}</p>
        </section>
        {blocoSair}
      </div>
    );
  }

  return (
    <div className="ajustes ajustes-pc">
      <div className="ajustes-esq">
        {blocoTema}
        <section className="cartao">
          <h3 className="secao-titulo">Dados</h3>
          <dl className="dados">
            <div><dt>Obras</dt><dd>{dados.obras.length}</dd></div>
            <div><dt>Clientes</dt><dd>{dados.clientes.length}</dd></div>
            <div><dt>Montadores</dt><dd>{dados.montadores.length}</dd></div>
            <div><dt>Fotos</dt><dd>{dados.fotos.length}</dd></div>
          </dl>
          {modoExemplo && (
            <>
              <p className="dica">Modo de exemplo: os dados ficam só neste navegador.</p>
              <button className="botao" onClick={restaurar}><Icone nome="recarregar" tamanho={18} /> Restaurar dados de exemplo</button>
            </>
          )}
        </section>
        <section className="cartao">
          <h3 className="secao-titulo">Acesso</h3>
          <p className="suave">Acesso por senha. {modoExemplo && 'No modo de exemplo qualquer senha entra.'}</p>
          {blocoSair}
        </section>
      </div>
      <div className="ajustes-dir"><Cadastros /></div>
    </div>
  );
}

function Cadastros() {
  const { clientes, montadores, obras, carregando, erro, recarregar } = useDados();
  const [aba, setAba] = useState<'clientes' | 'montadores'>('clientes');
  const [busca, setBusca] = useState('');
  const [editar, setEditar] = useState<{ tipo: 'cliente'; item?: Cliente } | { tipo: 'montador'; item?: Montador } | null>(null);
  const termo = normalizar(busca.trim());
  const filtrar = <T extends { nome: string; cpf: string; telefone: string; email: string }>(l: T[]) =>
    l.filter((x) => !termo || normalizar(`${x.nome} ${x.cpf} ${x.telefone} ${x.email}`).includes(termo)).sort((a, b) => a.nome.localeCompare(b.nome));

  return (
    <section className="cartao cadastros">
      <div className="secao-topo">
        <h3 className="secao-titulo">Cadastros</h3>
        <button className="botao pequeno" onClick={() => setEditar({ tipo: aba === 'clientes' ? 'cliente' : 'montador' })}>
          <Icone nome="mais" tamanho={16} /> {aba === 'clientes' ? 'Novo cliente' : 'Novo montador'}
        </button>
      </div>
      <div className="segmentos" role="tablist">
        <button role="tab" aria-selected={aba === 'clientes'} className={aba === 'clientes' ? 'ativo' : ''} onClick={() => setAba('clientes')}>Clientes <span className="contagem">{clientes.length}</span></button>
        <button role="tab" aria-selected={aba === 'montadores'} className={aba === 'montadores' ? 'ativo' : ''} onClick={() => setAba('montadores')}>Montadores <span className="contagem">{montadores.length}</span></button>
      </div>
      <div className="busca">
        <Icone nome="busca" tamanho={18} />
        <input type="search" placeholder="Buscar por nome, CPF, telefone ou e-mail" value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar cadastros" />
      </div>
      {carregando ? <Esqueleto linhas={5} altura={56} /> : erro ? <Erro texto={erro} aoTentar={recarregar} /> : aba === 'clientes' ? (
        filtrar(clientes).length === 0 ? <Vazio icone="pessoa" titulo="Nenhum cliente encontrado" /> : (
          <ul className="lista-cadastro">
            {filtrar(clientes).map((c) => {
              const n = obras.filter((o) => o.cliente_id === c.id).length;
              return (
                <li key={c.id}>
                  <button onClick={() => setEditar({ tipo: 'cliente', item: c })}>
                    <span><strong>{c.nome}</strong><span className="suave">{c.telefone} · {c.cidade}</span></span>
                    <span className="suave">{plural(n, 'obra', 'obras')}</span>
                    <Icone nome="avancar" tamanho={18} />
                  </button>
                </li>
              );
            })}
          </ul>
        )
      ) : filtrar(montadores).length === 0 ? <Vazio icone="pessoa" titulo="Nenhum montador encontrado" /> : (
        <ul className="lista-cadastro">
          {filtrar(montadores).map((m) => (
            <li key={m.id}>
              <button onClick={() => setEditar({ tipo: 'montador', item: m })}>
                <span><strong>{m.nome}</strong><span className="suave">{m.telefone} · {m.email}</span></span>
                <span className="suave">{plural(obras.filter((o) => o.montador_id === m.id).length, 'obra', 'obras')}</span>
                <Icone nome="avancar" tamanho={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {editar?.tipo === 'cliente' && <FormCliente cliente={editar.item} aoFechar={() => setEditar(null)} />}
      {editar?.tipo === 'montador' && <FormMontador montador={editar.item} aoFechar={() => setEditar(null)} />}
    </section>
  );
}

function FormCliente({ cliente, aoFechar }: { cliente?: Cliente; aoFechar: () => void }) {
  const { obras, executar } = useDados();
  const confirmar = useConfirmar();
  const [c, setC] = useState<Omit<Cliente, 'id'>>(cliente ?? { nome: '', cpf: '', telefone: '', email: '', cep: '', rua_numero: '', complemento: '', bairro: '', cidade: '' });
  const [erro, setErro] = useState('');

  const salvar = () => {
    if (!c.nome.trim()) return setErro('Escreva o nome.');
    const campos = { ...c, nome: c.nome.trim() };
    executar([cliente ? { op: 'atualizar', colecao: 'clientes', id: cliente.id, campos } : { op: 'inserir', colecao: 'clientes', item: { id: criarId('c'), ...campos } }]);
    aoFechar();
  };

  const excluir = async () => {
    if (!cliente) return;
    const r = podeExcluirCliente(cliente.id, obras);
    if (!r.pode) {
      await confirmar({ titulo: 'Não dá para excluir', texto: `${cliente.nome} tem ${plural(r.obras, 'obra', 'obras')}. Exclua as obras antes.`, aviso: true });
      return;
    }
    if (await confirmar({ titulo: 'Excluir este cliente?', texto: cliente.nome, confirmar: 'Excluir', perigo: true })) {
      executar([{ op: 'excluir', colecao: 'clientes', id: cliente.id }]);
      aoFechar();
    }
  };

  return (
    <Modal titulo={cliente ? 'Editar cliente' : 'Novo cliente'} largura="larga" aoFechar={aoFechar} rodape={
      <>
        {cliente && <button className="botao perigo-texto empurra" onClick={excluir}><Icone nome="lixeira" tamanho={18} /> Excluir</button>}
        <button className="botao" onClick={aoFechar}>Cancelar</button>
        <button className="botao primario" onClick={salvar}>Salvar</button>
      </>
    }>
      <div className="form form-grade">
        <Rotulo texto="Nome" className="largo2"><Texto valor={c.nome} aoMudar={(v) => setC({ ...c, nome: v })} data-foco-inicial /></Rotulo>
        <Rotulo texto="CPF"><Texto valor={c.cpf} aoMudar={(v) => setC({ ...c, cpf: v })} mascara={mascaraCpf} inputMode="numeric" placeholder="000.000.000-00" /></Rotulo>
        <Rotulo texto="Telefone"><Texto valor={c.telefone} aoMudar={(v) => setC({ ...c, telefone: v })} mascara={mascaraTelefone} inputMode="tel" placeholder="(51) 99999-9999" /></Rotulo>
        <Rotulo texto="E-mail" className="largo2"><Texto valor={c.email} aoMudar={(v) => setC({ ...c, email: v })} type="email" /></Rotulo>
        <div className="largo3"><CamposEndereco valor={c} aoMudar={(e) => setC({ ...c, ...e })} /></div>
        {erro && <p className="erro-texto largo3" role="alert">{erro}</p>}
      </div>
    </Modal>
  );
}

function FormMontador({ montador, aoFechar }: { montador?: Montador; aoFechar: () => void }) {
  const { obras, visitas, executar } = useDados();
  const confirmar = useConfirmar();
  const [m, setM] = useState<Omit<Montador, 'id'>>(montador ?? { nome: '', cpf: '', telefone: '', email: '', endereco: '' });
  const [erro, setErro] = useState('');

  const salvar = () => {
    if (!m.nome.trim()) return setErro('Escreva o nome.');
    const campos = { ...m, nome: m.nome.trim() };
    executar([montador ? { op: 'atualizar', colecao: 'montadores', id: montador.id, campos } : { op: 'inserir', colecao: 'montadores', item: { id: criarId('m'), ...campos } }]);
    aoFechar();
  };

  const excluir = async () => {
    if (!montador) return;
    const ef = efeitoExcluirMontador(montador.id, obras, visitas);
    const texto = ef.obras.length + ef.visitas.length > 0
      ? `${plural(ef.obras.length, 'obra', 'obras')} e ${plural(ef.visitas.length, 'visita', 'visitas')} de ${montador.nome} vão ficar sem montador.`
      : montador.nome;
    if (!(await confirmar({ titulo: 'Excluir este montador?', texto, confirmar: 'Excluir', perigo: true }))) return;
    executar([
      ...ef.obras.map((id) => ({ op: 'atualizar' as const, colecao: 'obras' as const, id, campos: { montador_id: null } })),
      ...ef.visitas.map((id) => ({ op: 'atualizar' as const, colecao: 'visitas' as const, id, campos: { montador_id: null } })),
      { op: 'excluir', colecao: 'montadores', id: montador.id },
    ]);
    aoFechar();
  };

  return (
    <Modal titulo={montador ? 'Editar montador' : 'Novo montador'} largura="larga" aoFechar={aoFechar} rodape={
      <>
        {montador && <button className="botao perigo-texto empurra" onClick={excluir}><Icone nome="lixeira" tamanho={18} /> Excluir</button>}
        <button className="botao" onClick={aoFechar}>Cancelar</button>
        <button className="botao primario" onClick={salvar}>Salvar</button>
      </>
    }>
      <div className="form form-grade">
        <Rotulo texto="Nome" className="largo2"><Texto valor={m.nome} aoMudar={(v) => setM({ ...m, nome: v })} data-foco-inicial /></Rotulo>
        <Rotulo texto="CPF"><Texto valor={m.cpf} aoMudar={(v) => setM({ ...m, cpf: v })} mascara={mascaraCpf} inputMode="numeric" placeholder="000.000.000-00" /></Rotulo>
        <Rotulo texto="Telefone"><Texto valor={m.telefone} aoMudar={(v) => setM({ ...m, telefone: v })} mascara={mascaraTelefone} inputMode="tel" placeholder="(51) 99999-9999" /></Rotulo>
        <Rotulo texto="E-mail" className="largo2"><Texto valor={m.email} aoMudar={(v) => setM({ ...m, email: v })} type="email" /></Rotulo>
        <Rotulo texto="Endereço completo" className="largo3"><Texto valor={m.endereco} aoMudar={(v) => setM({ ...m, endereco: v })} placeholder="Rua, número, bairro, cidade, CEP" /></Rotulo>
        {erro && <p className="erro-texto largo3" role="alert">{erro}</p>}
      </div>
    </Modal>
  );
}
