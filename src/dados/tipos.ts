// Tipos das coleções. O status da obra não é guardado: é calculado (src/regras/status.ts).

export type Id = string;
/** Data no formato aaaa-mm-dd. */
export type DataISO = string;
/** Horário no formato hh:mm. */
export type Hora = string;

export interface Cliente {
  id: Id;
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  cep: string;
  rua_numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
}

export interface Montador {
  id: Id;
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  endereco: string;
}

export interface Obra {
  id: Id;
  cliente_id: Id;
  cep: string;
  rua_numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  comodos: number;
  data_contrato: DataISO | null;
  data_montagem: DataISO | null;
  montador_id: Id | null;
  observacao: string;
  /** Data e hora ISO completas. */
  criada_em: string;
}

export type TipoVisita =
  | 'vistoria_pre'
  | 'entrega_ambientes'
  | 'montagem'
  | 'vistoria_pos'
  | 'entrega_tecnica';

export interface Visita {
  id: Id;
  obra_id: Id;
  tipo: TipoVisita;
  data: DataISO;
  hora: Hora;
  montador_id: Id | null;
  observacao: string;
  feita: boolean;
  /** Data e hora ISO de quando foi marcada como feita. */
  feita_em: string | null;
}

export type Fase = 'cliente' | 'montagem';

export interface Pendencia {
  id: Id;
  obra_id: Id;
  visita_id: Id | null;
  fase: Fase;
  tipo: string;
  descricao: string;
  aberta_em: string;
  resolvida_em: string | null;
}

export interface Foto {
  id: Id;
  obra_id: Id;
  comodo: string;
  montador_id: Id | null;
  url: string;
  miniatura_url: string;
  criada_em: string;
}

export interface Colecoes {
  clientes: Cliente;
  montadores: Montador;
  obras: Obra;
  visitas: Visita;
  pendencias: Pendencia;
  fotos: Foto;
}

export type NomeColecao = keyof Colecoes;

export type StatusObra =
  | 'aguardando'
  | 'pendencia'
  | 'liberada'
  | 'montagem'
  | 'assistencia'
  | 'concluida';
