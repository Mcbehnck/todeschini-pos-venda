import { useEffect, useState } from 'react';

export type Tema = 'sistema' | 'claro' | 'escuro';
const CHAVE = 'tpv.tema';
const consulta = () => matchMedia('(prefers-color-scheme: dark)');

function aplicar(tema: Tema) {
  const escuro = tema === 'escuro' || (tema === 'sistema' && consulta().matches);
  document.documentElement.dataset.tema = escuro ? 'escuro' : 'claro';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', escuro ? '#141517' : '#f3efe6');
}

export function lerTema(): Tema {
  try {
    const t = localStorage.getItem(CHAVE);
    if (t === 'claro' || t === 'escuro' || t === 'sistema') return t;
  } catch { /* sem localStorage */ }
  return 'sistema';
}

export function useTema(): [Tema, (t: Tema) => void] {
  const [tema, setTema] = useState<Tema>(lerTema);
  useEffect(() => {
    aplicar(tema);
    localStorage.setItem(CHAVE, tema);
    if (tema !== 'sistema') return;
    const mq = consulta();
    const ouvir = () => aplicar('sistema');
    mq.addEventListener('change', ouvir);
    return () => mq.removeEventListener('change', ouvir);
  }, [tema]);
  return [tema, setTema];
}
