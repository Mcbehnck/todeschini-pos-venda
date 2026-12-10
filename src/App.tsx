import { useState, type ReactNode } from 'react';
import { repositorio } from './dados';
import { ProvedorAvisos } from './estado/Avisos';
import { ProvedorDados } from './estado/Dados';
import { useTema } from './estado/Tema';
import { ir, useComputador, useRota } from './estado/uteis';
import { ProvedorConfirmar } from './componentes/Confirmar';
import { Icone, type NomeIcone } from './componentes/Icone';
import { Acesso } from './telas/Acesso';
import { TelaObras } from './telas/Obras';
import { Agenda } from './telas/Agenda';
import { Ajustes } from './telas/Ajustes';
import { NovaObra } from './telas/NovaObra';

const BASE = import.meta.env.BASE_URL;

const ABAS: { id: string; nome: string; icone: NomeIcone }[] = [
  { id: 'obras', nome: 'Obras', icone: 'obras' },
  { id: 'agenda', nome: 'Agenda', icone: 'agenda' },
  { id: 'ajustes', nome: 'Ajustes', icone: 'ajustes' },
];

export function App() {
  const [tema, setTema] = useTema();
  const [entrou, setEntrou] = useState(() => repositorio.sessaoAtiva());

  return (
    <ProvedorAvisos>
      <ProvedorConfirmar>
        {entrou ? (
          <ProvedorDados>
            <Painel tema={tema} setTema={setTema} aoSair={() => setEntrou(false)} />
          </ProvedorDados>
        ) : (
          <Acesso aoEntrar={() => setEntrou(true)} />
        )}
      </ProvedorConfirmar>
    </ProvedorAvisos>
  );
}

function Painel({ tema, setTema, aoSair }: { tema: ReturnType<typeof useTema>[0]; setTema: ReturnType<typeof useTema>[1]; aoSair: () => void }) {
  const rota = useRota();
  const computador = useComputador();
  const [novaObra, setNovaObra] = useState(false);
  const aba = rota[0] === 'obra' || !rota[0] ? 'obras' : rota[0];
  const obraId = rota[0] === 'obra' ? rota[1] : undefined;
  const dentroDaObra = !!obraId && !computador;

  const titulo = dentroDaObra ? 'Obra' : ABAS.find((a) => a.id === aba)?.nome ?? 'Obras';

  let conteudo: ReactNode;
  if (aba === 'agenda') conteudo = <Agenda />;
  else if (aba === 'ajustes') conteudo = <Ajustes tema={tema} setTema={setTema} aoSair={aoSair} />;
  else conteudo = <TelaObras obraId={obraId} />;

  return (
    <div className={`app ${computador ? 'app-pc' : 'app-cel'}`}>
      {computador && (
        <nav className="menu-lateral" aria-label="Menu">
          <img className="menu-logo lg-clara" src={`${BASE}marca/logo.svg`} alt="Todeschini" />
          <img className="menu-logo lg-escura" src={`${BASE}marca/logo-clara.svg`} alt="Todeschini" />
          {ABAS.map((a) => (
            <a key={a.id} href={`#/${a.id}`} className={`menu-item ${aba === a.id ? 'ativo' : ''}`} aria-current={aba === a.id ? 'page' : undefined}>
              <Icone nome={a.icone} /> {a.nome}
            </a>
          ))}
        </nav>
      )}
      <div className="principal">
        <header className="topo">
          {dentroDaObra && (
            <button className="botao-icone voltar" onClick={() => (history.length > 1 ? history.back() : ir('obras'))} aria-label="Voltar">
              <Icone nome="voltar" />
            </button>
          )}
          <h1 className="titulo-aba">{titulo}</h1>
          {computador && (
            <button className="botao primario" onClick={() => setNovaObra(true)}>
              <Icone nome="mais" tamanho={18} /> Nova obra
            </button>
          )}
        </header>
        <main className="conteudo">{conteudo}</main>
      </div>
      {!computador && (
        <nav className="abas" aria-label="Abas">
          {ABAS.map((a) => (
            <a key={a.id} href={`#/${a.id}`} className={`aba ${aba === a.id ? 'ativa' : ''}`} aria-current={aba === a.id ? 'page' : undefined}>
              <Icone nome={a.icone} />
              <span>{a.nome}</span>
            </a>
          ))}
        </nav>
      )}
      {computador && novaObra && <NovaObra aoFechar={() => setNovaObra(false)} />}
    </div>
  );
}
