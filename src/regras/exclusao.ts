import type { Foto, Id, Obra, Pendencia, Visita } from '../dados/tipos';

/** Cliente com obras não pode ser excluído. */
export function podeExcluirCliente(clienteId: Id, obras: Obra[]): { pode: boolean; obras: number } {
  const n = obras.filter((o) => o.cliente_id === clienteId).length;
  return { pode: n === 0, obras: n };
}

/** O que fica "sem montador" quando um montador é excluído. */
export function efeitoExcluirMontador(montadorId: Id, obras: Obra[], visitas: Visita[]) {
  return {
    obras: obras.filter((o) => o.montador_id === montadorId).map((o) => o.id),
    visitas: visitas.filter((v) => v.montador_id === montadorId).map((v) => v.id),
  };
}

/** Tudo o que sai junto com uma obra. */
export function itensDaObra(obraId: Id, visitas: Visita[], pendencias: Pendencia[], fotos: Foto[]) {
  return {
    visitas: visitas.filter((v) => v.obra_id === obraId).map((v) => v.id),
    pendencias: pendencias.filter((p) => p.obra_id === obraId).map((p) => p.id),
    fotos: fotos.filter((f) => f.obra_id === obraId).map((f) => f.id),
  };
}

export function plural(n: number, um: string, varios: string) {
  return `${n} ${n === 1 ? um : varios}`;
}
