// App de pós-venda: lista de obras e tela da obra.
// Etapa 1: dados fictícios definidos abaixo. Na etapa 2 eles virão da planilha.

const STATUS = ['Agendada', 'Em montagem', 'Pendência', 'Concluída'];

// ---------- Dados de exemplo ----------

// Gera uma "foto" de exemplo em SVG, sem depender de arquivos externos.
function fotoExemplo(cor, texto) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600">' +
    '<rect width="800" height="600" fill="' + cor + '"/>' +
    '<rect x="120" y="140" width="560" height="320" fill="none" stroke="#fff" stroke-width="10" opacity=".6"/>' +
    '<line x1="400" y1="140" x2="400" y2="460" stroke="#fff" stroke-width="8" opacity=".6"/>' +
    '<text x="400" y="540" font-family="sans-serif" font-size="40" fill="#fff" text-anchor="middle">' + texto + '</text>' +
    '</svg>';
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const DADOS_EXEMPLO = {
  clientes: [
    { id: 'C1', nome: 'Ana Souza', endereco: 'Rua das Flores, 120 - Centro', telefone: '(51) 99999-1001' },
    { id: 'C2', nome: 'Bruno Lima', endereco: 'Av. Brasil, 845 - Apto 302', telefone: '(51) 99999-1002' },
    { id: 'C3', nome: 'Carla Mendes', endereco: 'Rua Ipiranga, 56 - Jardim', telefone: '(51) 99999-1003' },
    { id: 'C4', nome: 'Diego Ramos', endereco: 'Rua XV de Novembro, 1500', telefone: '(51) 99999-1004' },
    { id: 'C5', nome: 'Elisa Costa', endereco: 'Av. Independência, 77 - Casa 2', telefone: '(51) 99999-1005' }
  ],
  montadores: [
    { id: 'M1', nome: 'João Pereira' },
    { id: 'M2', nome: 'Marcos Silva' },
    { id: 'M3', nome: 'Rafael Oliveira' }
  ],
  obras: [
    { id: 'O1', cliente_id: 'C1', montador_id: 'M1', data: '2026-12-10', status: 'Agendada', observacao: 'Cozinha completa. Cliente pediu chegada após as 9h.' },
    { id: 'O2', cliente_id: 'C2', montador_id: 'M2', data: '2026-12-08', status: 'Em montagem', observacao: 'Dormitório casal e closet. Segundo dia de montagem.' },
    { id: 'O3', cliente_id: 'C3', montador_id: 'M1', data: '2026-12-05', status: 'Pendência', observacao: 'Porta do armário aéreo veio com avaria. Aguardando peça de reposição.' },
    { id: 'O4', cliente_id: 'C4', montador_id: 'M3', data: '2026-12-02', status: 'Concluída', observacao: 'Home office montado. Cliente aprovou.' },
    { id: 'O5', cliente_id: 'C5', montador_id: 'M2', data: '2026-12-12', status: 'Agendada', observacao: 'Banheiro social e lavanderia.' },
    { id: 'O6', cliente_id: 'C1', montador_id: 'M3', data: '2026-11-28', status: 'Concluída', observacao: 'Painel de TV da sala.' },
    { id: 'O7', cliente_id: 'C4', montador_id: 'M1', data: '2026-12-09', status: 'Em montagem', observacao: 'Dormitório infantil.' }
  ],
  fotos: [
    { id: 'F1', obra_id: 'O2', url_drive: fotoExemplo('#8a6d4b', 'Closet - início'), data_hora: '2026-12-08T09:15:00', legenda: 'Closet - início' },
    { id: 'F2', obra_id: 'O2', url_drive: fotoExemplo('#6d5a44', 'Cabeceira'), data_hora: '2026-12-08T15:40:00', legenda: 'Cabeceira instalada' },
    { id: 'F3', obra_id: 'O3', url_drive: fotoExemplo('#7a3b33', 'Avaria'), data_hora: '2026-12-05T10:02:00', legenda: 'Avaria na porta do aéreo' },
    { id: 'F4', obra_id: 'O3', url_drive: fotoExemplo('#56606b', 'Cozinha'), data_hora: '2026-12-05T16:30:00', legenda: 'Cozinha quase pronta' },
    { id: 'F5', obra_id: 'O4', url_drive: fotoExemplo('#3f6b55', 'Home office'), data_hora: '2026-12-02T17:00:00', legenda: 'Home office concluído' },
    { id: 'F6', obra_id: 'O4', url_drive: fotoExemplo('#4d5c4a', 'Detalhe'), data_hora: '2026-12-02T17:05:00', legenda: 'Detalhe das prateleiras' },
    { id: 'F7', obra_id: 'O6', url_drive: fotoExemplo('#5b4e6b', 'Painel TV'), data_hora: '2026-11-28T14:20:00', legenda: 'Painel de TV' }
  ]
};

// ---------- Estado ----------

let dados = DADOS_EXEMPLO;
const filtros = { montador: '', cliente: '', status: '' };

const $ = (id) => document.getElementById(id);

function porId(lista, id) {
  return lista.find((item) => item.id === id) || null;
}

function formatarData(iso) {
  if (!iso) return '';
  const [a, m, d] = String(iso).slice(0, 10).split('-');
  return d + '/' + m + '/' + a;
}

function el(tag, attrs, filhos) {
  const n = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (k === 'texto') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  });
  (filhos || []).forEach((f) => n.appendChild(f));
  return n;
}

// ---------- Lista ----------

function preencherFiltros() {
  const selMont = $('filtro-montador');
  dados.montadores
    .slice().sort((a, b) => a.nome.localeCompare(b.nome))
    .forEach((m) => selMont.appendChild(el('option', { value: m.id, texto: m.nome })));

  const selCli = $('filtro-cliente');
  dados.clientes
    .slice().sort((a, b) => a.nome.localeCompare(b.nome))
    .forEach((c) => selCli.appendChild(el('option', { value: c.id, texto: c.nome })));

  const chips = $('filtro-status');
  ['', ...STATUS].forEach((s) => {
    chips.appendChild(el('button', {
      type: 'button',
      class: 'chip',
      'data-valor': s,
      'aria-pressed': String(s === filtros.status),
      texto: s || 'Todos',
      onclick: () => { filtros.status = s; atualizarChips(); renderLista(); }
    }));
  });

  selMont.addEventListener('change', () => { filtros.montador = selMont.value; renderLista(); });
  selCli.addEventListener('change', () => { filtros.cliente = selCli.value; renderLista(); });
  $('btn-limpar').addEventListener('click', () => {
    filtros.montador = filtros.cliente = filtros.status = '';
    selMont.value = selCli.value = '';
    atualizarChips();
    renderLista();
  });
}

function atualizarChips() {
  document.querySelectorAll('#filtro-status .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.valor === filtros.status));
  });
}

function obrasFiltradas() {
  return dados.obras
    .filter((o) =>
      (!filtros.montador || o.montador_id === filtros.montador) &&
      (!filtros.cliente || o.cliente_id === filtros.cliente) &&
      (!filtros.status || o.status === filtros.status))
    .sort((a, b) => String(b.data).localeCompare(String(a.data)));
}

function renderLista() {
  const ul = $('lista-obras');
  ul.innerHTML = '';
  const obras = obrasFiltradas();

  obras.forEach((o) => {
    const cliente = porId(dados.clientes, o.cliente_id);
    const montador = porId(dados.montadores, o.montador_id);
    const qtdFotos = dados.fotos.filter((f) => f.obra_id === o.id).length;

    const botao = el('button', {
      type: 'button',
      class: 'item-obra',
      'data-status': o.status,
      onclick: () => { location.hash = '#obra/' + encodeURIComponent(o.id); }
    }, [
      el('div', { class: 'item-linha' }, [
        el('span', { class: 'item-cliente', texto: cliente ? cliente.nome : '(cliente removido)' }),
        el('span', { class: 'status', 'data-status': o.status, texto: o.status })
      ]),
      el('div', {
        class: 'item-info',
        texto: formatarData(o.data) + ' · ' + (montador ? montador.nome : 'Sem montador') +
          (qtdFotos ? ' · ' + qtdFotos + (qtdFotos > 1 ? ' fotos' : ' foto') : '')
      })
    ]);
    ul.appendChild(el('li', {}, [botao]));
  });

  $('contador').textContent = obras.length + (obras.length === 1 ? ' obra' : ' obras');
  $('lista-vazia').hidden = obras.length > 0;
}

// ---------- Tela da obra ----------

function renderObra(id) {
  const o = porId(dados.obras, id);
  if (!o) { location.hash = ''; return; }
  const cliente = porId(dados.clientes, o.cliente_id) || {};
  const montador = porId(dados.montadores, o.montador_id) || {};

  $('obra-cliente').textContent = cliente.nome || '(cliente removido)';
  const st = $('obra-status');
  st.textContent = o.status;
  st.dataset.status = o.status;
  $('obra-endereco').textContent = cliente.endereco || '-';
  $('obra-telefone').textContent = cliente.telefone || '-';
  $('obra-montador').textContent = montador.nome || '-';
  $('obra-data').textContent = formatarData(o.data);
  $('obra-obs').textContent = o.observacao || 'Sem observações.';

  const tel = String(cliente.telefone || '').replace(/\D/g, '');
  $('obra-ligar').href = tel ? 'tel:' + tel : '#';
  $('obra-mapa').href = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(cliente.endereco || '');

  const galeria = $('obra-galeria');
  galeria.innerHTML = '';
  const fotos = dados.fotos
    .filter((f) => f.obra_id === o.id)
    .sort((a, b) => String(a.data_hora).localeCompare(String(b.data_hora)));
  fotos.forEach((f) => {
    galeria.appendChild(el('button', {
      type: 'button',
      'aria-label': f.legenda || 'Foto',
      onclick: () => abrirFoto(f)
    }, [el('img', { src: f.url_drive, alt: f.legenda || '', loading: 'lazy' })]));
  });
  $('obra-qtd-fotos').textContent = fotos.length ? '(' + fotos.length + ')' : '';
  $('galeria-vazia').hidden = fotos.length > 0;
}

function abrirFoto(f) {
  $('visualizador-img').src = f.url_drive;
  $('visualizador-img').alt = f.legenda || '';
  const quando = f.data_hora ? formatarData(f.data_hora) + ' ' + String(f.data_hora).slice(11, 16) : '';
  $('visualizador-legenda').textContent = [f.legenda, quando].filter(Boolean).join(' · ');
  $('visualizador').hidden = false;
}

function fecharFoto() {
  $('visualizador').hidden = true;
  $('visualizador-img').src = '';
}

// ---------- Navegação ----------

function rotear() {
  fecharFoto();
  const m = location.hash.match(/^#obra\/(.+)$/);
  const naObra = Boolean(m);
  $('tela-lista').hidden = naObra;
  $('tela-obra').hidden = !naObra;
  $('btn-voltar').hidden = !naObra;
  $('titulo').textContent = naObra ? 'Obra' : 'Obras';
  if (naObra) renderObra(decodeURIComponent(m[1]));
  else renderLista();
  window.scrollTo(0, 0);
}

function iniciar() {
  $('selo-demo').hidden = Boolean(CONFIG.API_URL);
  preencherFiltros();
  $('btn-voltar').addEventListener('click', () => { location.hash = ''; });
  $('fechar-visualizador').addEventListener('click', fecharFoto);
  $('visualizador').addEventListener('click', (e) => { if (e.target.id === 'visualizador') fecharFoto(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharFoto(); });
  window.addEventListener('hashchange', rotear);
  rotear();
}

document.addEventListener('DOMContentLoaded', iniciar);
