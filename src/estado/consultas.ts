import type { Cliente, Id, Montador, Obra } from '../dados/tipos';

export const porId = <T extends { id: Id }>(lista: T[], id: Id | null | undefined): T | undefined =>
  id ? lista.find((x) => x.id === id) : undefined;

export const nomeMontador = (montadores: Montador[], id: Id | null | undefined) =>
  porId(montadores, id)?.nome ?? 'Sem montador';

export const nomeCliente = (clientes: Cliente[], id: Id | null | undefined) =>
  porId(clientes, id)?.nome ?? 'Cliente removido';

export function enderecoObra(o: Pick<Obra, 'rua_numero' | 'complemento' | 'bairro' | 'cidade'>) {
  return [o.rua_numero, o.complemento, o.bairro, o.cidade].filter(Boolean).join(', ');
}

export const primeiroNome = (nome: string) => nome.split(' ')[0];

/** Busca sem acento e sem diferença de maiúsculas. */
export const normalizar = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
