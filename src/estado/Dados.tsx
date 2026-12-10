// Estado do app em memória da tela. Lê tudo pela camada de dados e grava de forma otimista:
// a mudança aparece na hora e é salva em segundo plano; se falhar, é desfeita com um aviso.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { repositorio } from '../dados';
import { novoId } from '../dados/repositorio';
import type { Colecoes, Foto, Id, NomeColecao, StatusObra } from '../dados/tipos';
import { statusDaObra } from '../regras/status';
import { comprimirFoto } from '../util/comprimir';
import { useAvisar } from './Avisos';

type Listas = { [C in NomeColecao]: Colecoes[C][] };
const COLECOES: NomeColecao[] = ['clientes', 'montadores', 'obras', 'visitas', 'pendencias', 'fotos'];
const vazio = (): Listas => ({ clientes: [], montadores: [], obras: [], visitas: [], pendencias: [], fotos: [] });

export type Operacao =
  | { op: 'inserir'; colecao: NomeColecao; item: { id: Id } & Record<string, unknown> }
  | { op: 'atualizar'; colecao: NomeColecao; id: Id; campos: Record<string, unknown> }
  | { op: 'excluir'; colecao: NomeColecao; id: Id };

export interface ItemFila {
  id: string;
  obraId: Id;
  comodo: string;
  montadorId: Id | null;
  arquivo: File;
  previa: string;
  estado: 'aguardando' | 'comprimindo' | 'enviando' | 'erro' | 'ok';
  progresso: number;
}

interface ContextoDados extends Listas {
  carregando: boolean;
  erro: string | null;
  recarregar: () => void;
  status: Map<Id, StatusObra>;
  /** Aplica as operações na hora e salva em segundo plano. Resolve com true se salvou. */
  executar: (ops: Operacao[], erroMsg?: string) => Promise<boolean>;
  fila: ItemFila[];
  enviarFotos: (obraId: Id, comodo: string, montadorId: Id | null, arquivos: File[]) => void;
  reenviar: (id: string) => void;
  descartarFila: (id: string) => void;
}

const Ctx = createContext<ContextoDados | null>(null);
export const useDados = () => useContext(Ctx)!;
export const criarId = novoId;

function aplicar(listas: Listas, op: Operacao): Listas {
  const lista = listas[op.colecao] as { id: Id }[];
  let nova: { id: Id }[];
  if (op.op === 'inserir') nova = [...lista.filter((x) => x.id !== op.item.id), op.item];
  else if (op.op === 'atualizar') nova = lista.map((x) => (x.id === op.id ? { ...x, ...op.campos } : x));
  else nova = lista.filter((x) => x.id !== op.id);
  return { ...listas, [op.colecao]: nova };
}

function inversa(listas: Listas, op: Operacao): Operacao | null {
  const lista = listas[op.colecao] as unknown as ({ id: Id } & Record<string, unknown>)[];
  if (op.op === 'inserir') return { op: 'excluir', colecao: op.colecao, id: op.item.id };
  const antigo = lista.find((x) => x.id === op.id);
  if (!antigo) return null;
  if (op.op === 'atualizar') {
    const campos: Record<string, unknown> = {};
    for (const k of Object.keys(op.campos)) campos[k] = antigo[k];
    return { op: 'atualizar', colecao: op.colecao, id: op.id, campos };
  }
  return { op: 'inserir', colecao: op.colecao, item: antigo };
}

async function remoto(op: Operacao) {
  const r = repositorio as unknown as {
    inserir(c: string, i: unknown): Promise<unknown>;
    atualizar(c: string, id: Id, campos: unknown): Promise<unknown>;
    excluir(c: string, id: Id): Promise<void>;
  };
  if (op.op === 'inserir') await r.inserir(op.colecao, op.item);
  else if (op.op === 'atualizar') await r.atualizar(op.colecao, op.id, op.campos);
  else await r.excluir(op.colecao, op.id);
}

const MAX_ENVIOS = 3;

export function ProvedorDados({ children }: { children: ReactNode }) {
  const avisar = useAvisar();
  const [listas, setListas] = useState<Listas>(vazio);
  const listasRef = useRef(listas);
  listasRef.current = listas;
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const [fila, setFila] = useState<ItemFila[]>([]);
  const filaRef = useRef(fila);
  filaRef.current = fila;

  const recarregar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    try {
      const resultados = await Promise.all(COLECOES.map((c) => repositorio.listar(c)));
      const novas = vazio() as Record<NomeColecao, unknown[]>;
      COLECOES.forEach((c, i) => (novas[c] = resultados[i]));
      setListas(novas as Listas);
    } catch {
      setErro('Não foi possível carregar os dados.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => { recarregar(); }, [recarregar]);

  const executar = useCallback(async (ops: Operacao[], erroMsg = 'Não foi possível salvar. A alteração foi desfeita.') => {
    // Aplica localmente e guarda a inversa de cada operação.
    const pares: { op: Operacao; inv: Operacao | null }[] = [];
    let atual = listasRef.current;
    for (const op of ops) {
      pares.push({ op, inv: inversa(atual, op) });
      atual = aplicar(atual, op);
    }
    listasRef.current = atual;
    setListas(atual);

    let feitas = 0;
    try {
      for (const op of ops) {
        await remoto(op);
        feitas++;
      }
      return true;
    } catch {
      const desfazer = pares.map((p) => p.inv).filter((i): i is Operacao => !!i).reverse();
      setListas((l) => desfazer.reduce(aplicar, l));
      // Desfaz no servidor o que já tinha sido salvo.
      for (const p of pares.slice(0, feitas).reverse()) if (p.inv) remoto(p.inv).catch(() => {});
      avisar(erroMsg);
      return false;
    }
  }, [avisar]);

  // Fila de envio de fotos, até 3 ao mesmo tempo.
  const atualizarItem = (id: string, campos: Partial<ItemFila>) =>
    setFila((f) => f.map((i) => (i.id === id ? { ...i, ...campos } : i)));

  const processar = useCallback(() => {
    const atual = filaRef.current;
    const ativos = atual.filter((i) => i.estado === 'comprimindo' || i.estado === 'enviando').length;
    const proximos = atual.filter((i) => i.estado === 'aguardando').slice(0, Math.max(0, MAX_ENVIOS - ativos));
    for (const item of proximos) {
      filaRef.current = filaRef.current.map((i) => (i.id === item.id ? { ...i, estado: 'comprimindo' } : i));
      atualizarItem(item.id, { estado: 'comprimindo', progresso: 0 });
      (async () => {
        try {
          const comprimida = await comprimirFoto(item.arquivo);
          atualizarItem(item.id, { estado: 'enviando', progresso: 0.05 });
          const foto: Foto = await repositorio.enviarFoto(item.obraId, item.comodo, comprimida, {
            montadorId: item.montadorId,
            aoProgredir: (p) => atualizarItem(item.id, { progresso: p }),
          });
          setListas((l) => ({ ...l, fotos: [...l.fotos, foto] }));
          atualizarItem(item.id, { estado: 'ok', progresso: 1 });
          setTimeout(() => {
            setFila((f) => f.filter((i) => i.id !== item.id));
            URL.revokeObjectURL(item.previa);
          }, 1200);
        } catch {
          atualizarItem(item.id, { estado: 'erro' });
        }
      })();
    }
  }, []);

  useEffect(() => { processar(); }, [fila, processar]);

  const enviarFotos = useCallback((obraId: Id, comodo: string, montadorId: Id | null, arquivos: File[]) => {
    const novos: ItemFila[] = arquivos.map((arquivo) => ({
      id: novoId('q'), obraId, comodo, montadorId, arquivo,
      previa: URL.createObjectURL(arquivo), estado: 'aguardando', progresso: 0,
    }));
    setFila((f) => [...f, ...novos]);
  }, []);

  const reenviar = useCallback((id: string) => atualizarItem(id, { estado: 'aguardando', progresso: 0 }), []);
  const descartarFila = useCallback((id: string) => setFila((f) => f.filter((i) => i.id !== id)), []);

  const status = useMemo(() => {
    const m = new Map<Id, StatusObra>();
    for (const o of listas.obras) m.set(o.id, statusDaObra(o, listas.visitas, listas.pendencias));
    return m;
  }, [listas.obras, listas.visitas, listas.pendencias]);

  const valor: ContextoDados = {
    ...listas, carregando, erro, recarregar, status, executar,
    fila, enviarFotos, reenviar, descartarFila,
  };
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
