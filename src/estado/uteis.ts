import { useEffect, useState, useSyncExternalStore } from 'react';

/** true a partir de 900px (painel de computador). */
export function useComputador(): boolean {
  return useMidia('(min-width: 900px)');
}

export function useMidia(consulta: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = matchMedia(consulta);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => matchMedia(consulta).matches,
  );
}

/** Rota por hash: "#/obra/o1" vira ["obra", "o1"]. */
export function useRota(): string[] {
  const ler = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [rota, setRota] = useState(ler);
  useEffect(() => {
    const ouvir = () => setRota(ler());
    addEventListener('hashchange', ouvir);
    return () => removeEventListener('hashchange', ouvir);
  }, []);
  return rota;
}

export function ir(caminho: string) {
  location.hash = '#/' + caminho.replace(/^\//, '');
}

export function useLocal<T>(chave: string, inicial: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem(chave);
      return s === null ? inicial : (JSON.parse(s) as T);
    } catch {
      return inicial;
    }
  });
  return [v, (novo: T) => { setV(novo); localStorage.setItem(chave, JSON.stringify(novo)); }];
}
