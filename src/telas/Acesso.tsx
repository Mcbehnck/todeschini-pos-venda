import { useState, type FormEvent } from 'react';
import { repositorio } from '../dados';

const BASE = import.meta.env.BASE_URL;

/** Tela de senha. No modo de exemplo qualquer senha entra; a verificação fica na camada de dados. */
export function Acesso({ aoEntrar }: { aoEntrar: () => void }) {
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');

  const entrar = async (e: FormEvent) => {
    e.preventDefault();
    if (!senha) return setErro('Digite a senha.');
    setEnviando(true);
    setErro('');
    try {
      if (await repositorio.entrar(senha)) aoEntrar();
      else setErro('Senha incorreta.');
    } catch {
      setErro('Sem conexão. Tente de novo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="acesso">
      <form className="acesso-caixa" onSubmit={entrar}>
        <img className="acesso-logo lg-clara" src={`${BASE}marca/logo.svg`} alt="Todeschini" />
        <img className="acesso-logo lg-escura" src={`${BASE}marca/logo-clara.svg`} alt="Todeschini" />
        <p className="suave">Pós-venda e montagem</p>
        <label className="rotulo">
          <span className="rotulo-texto">Senha</span>
          <input className="campo" type="password" autoComplete="current-password" value={senha} onChange={(e) => setSenha(e.target.value)} autoFocus />
        </label>
        {erro && <p className="erro-texto" role="alert">{erro}</p>}
        <button className="botao primario largo" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        <p className="dica centro">Modo de exemplo: qualquer senha entra.</p>
      </form>
    </div>
  );
}
