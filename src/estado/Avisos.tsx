import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

interface Aviso { id: number; texto: string; tipo: 'erro' | 'ok' }
const Ctx = createContext<(texto: string, tipo?: Aviso['tipo']) => void>(() => {});

export function ProvedorAvisos({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const n = useRef(0);
  const avisar = useCallback((texto: string, tipo: Aviso['tipo'] = 'erro') => {
    const id = ++n.current;
    setAvisos((a) => [...a.slice(-2), { id, texto, tipo }]);
    setTimeout(() => setAvisos((a) => a.filter((x) => x.id !== id)), 3800);
  }, []);
  return (
    <Ctx.Provider value={avisar}>
      {children}
      <div className="avisos" role="status" aria-live="polite">
        {avisos.map((a) => (
          <div key={a.id} className={`aviso aviso-${a.tipo}`}>{a.texto}</div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useAvisar = () => useContext(Ctx);
