import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Icone } from './Icone';

interface Props {
  titulo: string;
  aoFechar: () => void;
  children: ReactNode;
  rodape?: ReactNode;
  largura?: 'normal' | 'larga' | 'estreita' | 'tela';
}

let abertos = 0;

/** Janela: folha de baixo no celular, centralizada no computador. */
export function Modal({ titulo, aoFechar, children, rodape, largura = 'normal' }: Props) {
  const caixa = useRef<HTMLDivElement>(null);
  const fechar = useRef(aoFechar);
  fechar.current = aoFechar;

  useEffect(() => {
    abertos++;
    document.body.classList.add('sem-rolagem');
    const anterior = document.activeElement as HTMLElement | null;
    const primeiro = caixa.current?.querySelector<HTMLElement>('[data-foco-inicial]') ?? caixa.current;
    primeiro?.focus({ preventScroll: true });
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && caixa.current?.parentElement === document.body.lastElementChild) {
        e.stopPropagation();
        fechar.current();
      }
    };
    document.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('keydown', tecla);
      if (--abertos === 0) document.body.classList.remove('sem-rolagem');
      anterior?.focus?.({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && aoFechar()}>
      <div ref={caixa} className={`modal modal-${largura}`} role="dialog" aria-modal="true" aria-label={titulo} tabIndex={-1}>
        <header className="modal-topo">
          <h2>{titulo}</h2>
          <button type="button" className="botao-icone" onClick={aoFechar} aria-label="Fechar">
            <Icone nome="fechar" />
          </button>
        </header>
        <div className="modal-corpo">{children}</div>
        {rodape && <footer className="modal-rodape">{rodape}</footer>}
      </div>
    </div>,
    document.body,
  );
}
