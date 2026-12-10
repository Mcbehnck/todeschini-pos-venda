// Ponto único de escolha da implementação de dados.
// Hoje: dados de exemplo em memória (com localStorage).
// Depois: troque por outra classe que implemente Repositorio (ex.: repositorioBanco.ts).
import type { Repositorio } from './repositorio';
import { RepositorioMemoria } from './repositorioMemoria';

export const repositorio: Repositorio = new RepositorioMemoria();
export const modoExemplo = true;

export type { Repositorio } from './repositorio';
export * from './tipos';
