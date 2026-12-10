import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './estilos/global.css';

createRoot(document.getElementById('raiz')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Abertura: a logo some com um fade, no total em menos de 1,1 s.
const abertura = document.getElementById('abertura');
if (abertura) {
  const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
  setTimeout(() => {
    abertura.classList.add('sumindo');
    setTimeout(() => abertura.remove(), reduzir ? 0 : 260);
  }, reduzir ? 400 : 650);
}

// Mantém o campo ativo visível quando o teclado do celular abre.
document.addEventListener('focusin', (e) => {
  const alvo = e.target as HTMLElement;
  if (!alvo.matches('input, textarea, select')) return;
  setTimeout(() => alvo.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
});
