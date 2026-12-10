import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { Modal } from './Modal';

interface Pedido {
  titulo: string;
  texto?: string;
  confirmar?: string;
  perigo?: boolean;
  /** Só informa (um botão). */
  aviso?: boolean;
  resolver: (ok: boolean) => void;
}
type Opcoes = Omit<Pedido, 'resolver'>;

const Ctx = createContext<(o: Opcoes) => Promise<boolean>>(async () => false);

export function ProvedorConfirmar({ children }: { children: ReactNode }) {
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const confirmar = useCallback(
    (o: Opcoes) => new Promise<boolean>((resolver) => setPedido({ ...o, resolver })),
    [],
  );
  const responder = (ok: boolean) => {
    pedido?.resolver(ok);
    setPedido(null);
  };
  return (
    <Ctx.Provider value={confirmar}>
      {children}
      {pedido && (
        <Modal
          titulo={pedido.titulo}
          largura="estreita"
          aoFechar={() => responder(false)}
          rodape={
            pedido.aviso ? (
              <button className="botao primario" data-foco-inicial onClick={() => responder(false)}>Entendi</button>
            ) : (
              <>
                <button className="botao" onClick={() => responder(false)}>Cancelar</button>
                <button className={`botao ${pedido.perigo ? 'perigo' : 'primario'}`} data-foco-inicial onClick={() => responder(true)}>
                  {pedido.confirmar ?? 'Confirmar'}
                </button>
              </>
            )
          }
        >
          {pedido.texto && <p className="texto-confirmar">{pedido.texto}</p>}
        </Modal>
      )}
    </Ctx.Provider>
  );
}

export const useConfirmar = () => useContext(Ctx);
