import type { Colecoes, Foto, Id, NomeColecao } from './tipos';

export interface OpcoesEnvioFoto {
  montadorId?: Id | null;
  /** Chamado com valores de 0 a 1 durante o envio. */
  aoProgredir?: (fracao: number) => void;
}

export interface EnderecoCep {
  rua: string;
  bairro: string;
  cidade: string;
}

/**
 * Contrato da camada de dados. As telas só falam com isto.
 * Para usar um banco real, crie outra implementação desta interface
 * e troque em src/dados/index.ts.
 */
export interface Repositorio {
  listar<C extends NomeColecao>(colecao: C): Promise<Colecoes[C][]>;
  obter<C extends NomeColecao>(colecao: C, id: Id): Promise<Colecoes[C] | null>;
  /** O id é opcional: se faltar, a implementação cria um. */
  inserir<C extends NomeColecao>(
    colecao: C,
    item: Omit<Colecoes[C], 'id'> & { id?: Id },
  ): Promise<Colecoes[C]>;
  atualizar<C extends NomeColecao>(
    colecao: C,
    id: Id,
    campos: Partial<Colecoes[C]>,
  ): Promise<Colecoes[C]>;
  excluir(colecao: NomeColecao, id: Id): Promise<void>;
  enviarFoto(obraId: Id, comodo: string, arquivo: Blob, opcoes?: OpcoesEnvioFoto): Promise<Foto>;

  /** Acesso. No modo de exemplo qualquer senha entra. */
  entrar(senha: string): Promise<boolean>;
  sair(): Promise<void>;
  sessaoAtiva(): boolean;

  /** Ponto de encaixe para buscar o endereço pelo CEP. Retorna null se não houver busca. */
  buscarCep(cep: string): Promise<EnderecoCep | null>;

  /** Só no modo de exemplo: volta aos dados iniciais. */
  restaurarExemplo?(): Promise<void>;
}

export function novoId(prefixo = ''): Id {
  const aleatorio =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return prefixo + Date.now().toString(36) + aleatorio;
}
