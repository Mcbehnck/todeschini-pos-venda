import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Foto, Id, Obra } from '../../dados/tipos';
import { useDados } from '../../estado/Dados';
import { nomeMontador } from '../../estado/consultas';
import { useLocal, useMidia } from '../../estado/uteis';
import { formatarCarimbo } from '../../regras/datas';
import { Icone } from '../../componentes/Icone';
import { Modal } from '../../componentes/Modal';
import { CampoMontador, Rotulo } from '../../componentes/Campos';
import { Vazio } from '../../componentes/Estados';
import { useConfirmar } from '../../componentes/Confirmar';

export const COMODOS = ['Cozinha', 'Sala', 'Quarto', 'Banheiro', 'Lavanderia', 'Área gourmet', 'Escritório', 'Outro'];

export function SecaoFotos({ obra }: { obra: Obra }) {
  const { fotos, montadores, fila, reenviar, descartarFila } = useDados();
  const [enviar, setEnviar] = useState(false);
  const [aberta, setAberta] = useState<number | null>(null);

  const daObra = fotos.filter((f) => f.obra_id === obra.id).sort((a, b) => a.criada_em.localeCompare(b.criada_em));
  const grupos = new Map<string, Foto[]>();
  for (const f of daObra) grupos.set(f.comodo, [...(grupos.get(f.comodo) ?? []), f]);
  const ordenadas = [...grupos.values()].flat();
  const filaObra = fila.filter((i) => i.obraId === obra.id);

  return (
    <section className="cartao">
      <div className="secao-topo">
        <h3 className="secao-titulo">Fotos {daObra.length > 0 && <span className="suave">({daObra.length})</span>}</h3>
      </div>
      <button className="botao primario largo grande" onClick={() => setEnviar(true)}><Icone nome="camera" /> Adicionar fotos</button>

      {filaObra.length > 0 && (
        <ul className="fila" aria-label="Fila de envio">
          {filaObra.map((i) => (
            <li key={i.id} className={`fila-item ${i.estado}`}>
              <img src={i.previa} alt="" />
              <div className="fila-info">
                <span>{i.comodo}</span>
                <span className="suave">
                  {i.estado === 'aguardando' && 'Na fila'}
                  {i.estado === 'comprimindo' && 'Comprimindo…'}
                  {i.estado === 'enviando' && `Enviando ${Math.round(i.progresso * 100)}%`}
                  {i.estado === 'ok' && 'Enviada'}
                  {i.estado === 'erro' && 'Falhou'}
                </span>
                <div className="barra"><div style={{ width: `${Math.round(i.progresso * 100)}%` }} /></div>
              </div>
              {i.estado === 'erro' && (
                <>
                  <button className="botao pequeno" onClick={() => reenviar(i.id)}>Reenviar</button>
                  <button className="botao-icone" onClick={() => descartarFila(i.id)} aria-label="Descartar"><Icone nome="fechar" tamanho={18} /></button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      {daObra.length === 0 && filaObra.length === 0 ? (
        <Vazio icone="foto" titulo="Nenhuma foto" texto="As fotos ficam separadas por cômodo." />
      ) : (
        [...grupos.entries()].map(([comodo, lista]) => (
          <div key={comodo} className="galeria-grupo">
            <h4>{comodo} <span className="suave">· {lista.length}</span></h4>
            <div className="galeria">
              {lista.map((f) => (
                <button key={f.id} className="galeria-item" onClick={() => setAberta(ordenadas.indexOf(f))} aria-label={`Abrir foto de ${comodo}`}>
                  <img src={f.miniatura_url} alt="" loading="lazy" decoding="async" />
                  <span className="galeria-legenda">{nomeMontador(montadores, f.montador_id).split(' ')[0]} · {formatarCarimbo(f.criada_em).slice(0, 5)}</span>
                </button>
              ))}
            </div>
          </div>
        ))
      )}

      {enviar && <EnviarFotos obra={obra} aoFechar={() => setEnviar(false)} />}
      {aberta !== null && ordenadas.length > 0 && (
        <Visualizador fotos={ordenadas} inicio={Math.min(aberta, ordenadas.length - 1)} aoFechar={() => setAberta(null)} />
      )}
    </section>
  );
}

function EnviarFotos({ obra, aoFechar }: { obra: Obra; aoFechar: () => void }) {
  const { enviarFotos } = useDados();
  const [ultimo, setUltimo] = useLocal('tpv.ultimoComodo', 'Cozinha');
  const [outroNome, setOutroNome] = useLocal('tpv.ultimoComodoOutro', '');
  const [ultimoMontador, setUltimoMontador] = useLocal<Id | null>('tpv.ultimoMontador', null);
  const [comodo, setComodo] = useState(ultimo);
  const [nomeOutro, setNomeOutro] = useState(outroNome);
  const [montador, setMontador] = useState<Id | null>(ultimoMontador ?? obra.montador_id);
  const [erro, setErro] = useState('');
  const entrada = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const toque = useMidia('(pointer: coarse)');

  const escolher = (alvo: typeof entrada) => {
    if (comodo === 'Outro' && !nomeOutro.trim()) return setErro('Escreva o nome do cômodo.');
    alvo.current?.click();
  };

  const aoEscolherArquivos = (lista: FileList | null) => {
    const arquivos = Array.from(lista ?? []).filter((f) => f.type.startsWith('image/'));
    if (arquivos.length === 0) return;
    const nome = comodo === 'Outro' ? nomeOutro.trim() : comodo;
    setUltimo(comodo);
    if (comodo === 'Outro') setOutroNome(nomeOutro.trim());
    setUltimoMontador(montador);
    enviarFotos(obra.id, nome, montador, arquivos);
    aoFechar();
  };

  return (
    <Modal titulo="Adicionar fotos" aoFechar={aoFechar} rodape={toque ? <>
      <button className="botao grande" onClick={() => escolher(entrada)}><Icone nome="foto" /> Galeria</button>
      <button className="botao primario grande" onClick={() => escolher(camera)}><Icone nome="camera" /> Tirar foto</button>
    </> : <button className="botao primario largo grande" onClick={() => escolher(entrada)}><Icone nome="camera" /> Escolher fotos</button>}>
      <div className="form">
        <fieldset className="grupo">
          <legend>Cômodo</legend>
          <div className="chips">
            {COMODOS.map((c) => (
              <button type="button" key={c} className={`chip ${comodo === c ? 'ativo' : ''}`} aria-pressed={comodo === c} onClick={() => { setComodo(c); setErro(''); }}>{c}</button>
            ))}
          </div>
        </fieldset>
        {comodo === 'Outro' && (
          <Rotulo texto="Nome do cômodo">
            <input className="campo" value={nomeOutro} onChange={(e) => setNomeOutro(e.target.value)} placeholder="Ex.: Closet" />
          </Rotulo>
        )}
        <Rotulo texto="Montador"><CampoMontador valor={montador} aoMudar={setMontador} semAviso /></Rotulo>
        <p className="dica">{toque ? 'Tire uma foto na hora ou escolha várias da galeria.' : 'Pode escolher várias de uma vez.'} As fotos são reduzidas antes do envio.</p>
        {erro && <p className="erro-texto" role="alert">{erro}</p>}
        <input ref={entrada} type="file" accept="image/*" multiple hidden onChange={(e) => aoEscolherArquivos(e.target.files)} />
        <input ref={camera} type="file" accept="image/*" capture="environment" hidden onChange={(e) => aoEscolherArquivos(e.target.files)} />
      </div>
    </Modal>
  );
}

function Visualizador({ fotos, inicio, aoFechar }: { fotos: Foto[]; inicio: number; aoFechar: () => void }) {
  const { montadores, executar } = useDados();
  const confirmar = useConfirmar();
  const [i, setI] = useState(inicio);
  const [arraste, setArraste] = useState(0);
  const toque = useRef<{ x: number; y: number } | null>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const indice = Math.min(i, fotos.length - 1);
  const foto = fotos[indice];
  const ir = (n: number) => setI((a) => Math.max(0, Math.min(fotos.length - 1, a + n)));

  useEffect(() => {
    document.body.classList.add('sem-rolagem');
    const tecla = (e: KeyboardEvent) => {
      // Só responde se o visualizador for a camada de cima (uma confirmação aberta por cima tem prioridade).
      if (caixa.current && document.body.lastElementChild !== caixa.current) return;
      if (e.key === 'ArrowLeft') ir(-1);
      if (e.key === 'ArrowRight') ir(1);
      if (e.key === 'Escape') aoFechar();
    };
    addEventListener('keydown', tecla);
    return () => { removeEventListener('keydown', tecla); document.body.classList.remove('sem-rolagem'); };
  });

  if (!foto) return null;

  const excluir = async () => {
    const ok = await confirmar({ titulo: 'Excluir esta foto?', confirmar: 'Excluir', perigo: true });
    if (!ok) return;
    if (fotos.length === 1) aoFechar();
    executar([{ op: 'excluir', colecao: 'fotos', id: foto.id }]);
  };

  return createPortal(
    <div
      ref={caixa}
      className="visualizador"
      role="dialog"
      aria-modal="true"
      aria-label="Foto"
      onTouchStart={(e) => (toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchMove={(e) => toque.current && setArraste(e.touches[0].clientX - toque.current.x)}
      onTouchEnd={() => {
        if (Math.abs(arraste) > 60) ir(arraste < 0 ? 1 : -1);
        setArraste(0);
        toque.current = null;
      }}
    >
      <div className="vis-topo">
        <div>
          <strong>{foto.comodo}</strong>
          <span>{nomeMontador(montadores, foto.montador_id)} · {formatarCarimbo(foto.criada_em)}</span>
        </div>
        <span className="vis-contagem">{indice + 1} de {fotos.length}</span>
        <button className="botao-icone" onClick={excluir} aria-label="Excluir foto"><Icone nome="lixeira" /></button>
        <button className="botao-icone" onClick={aoFechar} aria-label="Fechar" autoFocus><Icone nome="fechar" /></button>
      </div>
      <div className="vis-palco">
        <img key={foto.id} src={foto.url} alt={`${foto.comodo}`} style={{ transform: `translateX(${arraste}px)` }} />
        {indice > 0 && <button className="vis-seta esq" onClick={() => ir(-1)} aria-label="Anterior"><Icone nome="voltar" tamanho={28} /></button>}
        {indice < fotos.length - 1 && <button className="vis-seta dir" onClick={() => ir(1)} aria-label="Próxima"><Icone nome="avancar" tamanho={28} /></button>}
      </div>
    </div>,
    document.body,
  );
}
