// Fotos de exemplo geradas no próprio código (SVG), sem arquivos externos.

const CORES: Record<string, [string, string, string]> = {
  Cozinha: ['#d8cbb3', '#8c6f4e', '#f4efe6'],
  Sala: ['#c9d3d6', '#4f5d66', '#eef1f2'],
  Quarto: ['#d9c7cf', '#7a5565', '#f5eef1'],
  Banheiro: ['#c4d8d4', '#3f6b64', '#eef5f3'],
  Lavanderia: ['#d2d6c4', '#5f6a46', '#f1f3ec'],
  'Área gourmet': ['#e0c7b0', '#8a4f2b', '#f7eee6'],
  Escritório: ['#cfcfd8', '#4c4c66', '#f0f0f4'],
};

function svg(comodo: string, variante: number): string {
  const [fundo, movel, claro] = CORES[comodo] ?? ['#d6d1c6', '#5b5d61', '#f2efe9'];
  const desloc = (variante % 3) * 40;
  const portas = 3 + (variante % 3);
  const largura = 640 / portas;
  let modulos = '';
  for (let i = 0; i < portas; i++) {
    const x = 80 + i * largura;
    modulos += `<rect x="${x + 4}" y="${330 - desloc / 2}" width="${largura - 8}" height="${180 + desloc / 2}" rx="6" fill="${movel}"/>`;
    modulos += `<rect x="${x + largura / 2 - 3}" y="${360 - desloc / 2}" width="6" height="36" rx="3" fill="${claro}" opacity=".7"/>`;
    if (i % 2 === 0) modulos += `<rect x="${x + 4}" y="110" width="${largura - 8}" height="120" rx="6" fill="${movel}" opacity=".85"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
<rect width="800" height="600" fill="${fundo}"/>
<rect y="510" width="800" height="90" fill="${movel}" opacity=".25"/>
<rect x="80" y="300" width="640" height="22" rx="4" fill="${claro}"/>
${modulos}
<rect x="${400 - (comodo.length * 21 + 48) / 2}" y="242" width="${comodo.length * 21 + 48}" height="64" rx="16" fill="#000" opacity=".5"/>
<text x="400" y="285" text-anchor="middle" font-family="system-ui,sans-serif" font-size="34" font-weight="700" fill="#fff">${comodo}</text>
</svg>`;
}

export function fotoExemplo(comodo: string, variante: number): string {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(comodo, variante));
}
