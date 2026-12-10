// App de pós-venda: lista de obras e tela da obra.
// Os dados vêm da planilha pelo Web App (CONFIG.API_URL).
// Sem API_URL configurada, o app roda em modo demonstração com os dados abaixo.

const STATUS = ['Agendada', 'Em montagem', 'Pendência', 'Concluída'];
const COMODOS = ['Cozinha', 'Sala', 'Quarto', 'Banheiro', 'Lavanderia', 'Área gourmet', 'Escritório'];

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
    { id: 'F1', obra_id: 'O2', comodo: 'Quarto', url_drive: fotoExemplo('#8a6d4b', 'Closet - início'), data_hora: '2026-12-08T09:15:00', legenda: 'Closet - início' },
    { id: 'F2', obra_id: 'O2', comodo: 'Quarto', url_drive: fotoExemplo('#6d5a44', 'Cabeceira'), data_hora: '2026-12-08T15:40:00', legenda: 'Cabeceira instalada' },
    { id: 'F3', obra_id: 'O3', comodo: 'Cozinha', url_drive: fotoExemplo('#7a3b33', 'Avaria'), data_hora: '2026-12-05T10:02:00', legenda: 'Avaria na porta do aéreo' },
    { id: 'F4', obra_id: 'O3', comodo: 'Cozinha', url_drive: fotoExemplo('#56606b', 'Cozinha'), data_hora: '2026-12-05T16:30:00', legenda: 'Cozinha quase pronta' },
    { id: 'F5', obra_id: 'O4', comodo: 'Escritório', url_drive: fotoExemplo('#3f6b55', 'Home office'), data_hora: '2026-12-02T17:00:00', legenda: 'Home office concluído' },
    { id: 'F6', obra_id: 'O4', comodo: 'Escritório', url_drive: fotoExemplo('#4d5c4a', 'Detalhe'), data_hora: '2026-12-02T17:05:00', legenda: 'Detalhe das prateleiras' },
    { id: 'F7', obra_id: 'O6', comodo: 'Sala', url_drive: fotoExemplo('#5b4e6b', 'Painel TV'), data_hora: '2026-11-28T14:20:00', legenda: 'Painel de TV' }
  ]
};

// ---------- Estado ----------

let dados = { clientes: [], montadores: [], obras: [], fotos: [] };
const filtros = { status: '', busca: '' };

const $ = (id) => document.getElementById(id);

function porId(lista, id) {
  return lista.find((item) => item.id === id) || null;
}

function formatarData(iso) {
  if (!iso) return '';
  const [a, m, d] = String(iso).slice(0, 10).split('-');
  return d + '/' + m + '/' + a;
}

// "Hoje", "Amanhã", "Ontem" ou dd/mm/aaaa.
function dataRelativa(iso) {
  const dia = String(iso).slice(0, 10);
  const deslocar = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
  if (dia === deslocar(0)) return 'Hoje';
  if (dia === deslocar(1)) return 'Amanhã';
  if (dia === deslocar(-1)) return 'Ontem';
  return formatarData(dia);
}

function el(tag, attrs, filhos) {
  const n = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (k === 'texto') n.textContent = v;
    else if (v == null) return;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v);
  });
  (filhos || []).forEach((f) => n.append(f));
  return n;
}

// ---------- Carregamento ----------

const modoDemo = () => !CONFIG.API_URL;

// Cópia dos dados no celular: o app abre na hora com ela e atualiza em segundo plano.
const CACHE_LOCAL = 'dados_cache';
function lerCache() {
  try { return JSON.parse(localStorage.getItem(CACHE_LOCAL) || 'null'); } catch (e) { return null; }
}
function guardarCache() {
  if (modoDemo()) return;
  try { localStorage.setItem(CACHE_LOCAL, JSON.stringify(dados)); } catch (e) { /* sem espaço: segue sem cópia */ }
}

// Redesenha a tela atual sem rolar nem fechar nada (usado após atualizar em segundo plano).
function redesenhar() {
  const r = lerRota();
  if (document.body.dataset.bloqueado) return;
  if (r.tela === 'lista' || emPainel(r)) renderLista(false);
  if (r.tela === 'obra') renderObra(r.id);
  else if (r.tela === 'ajustes') rotear();
}

async function buscarDados() {
  if (modoDemo()) return DADOS_EXEMPLO;
  const url = CONFIG.API_URL + (CONFIG.API_URL.includes('?') ? '&' : '?') +
    'acao=listar&chave=' + encodeURIComponent(chaveSalva());
  let resp;
  try {
    resp = await fetch(url, { redirect: 'follow' });
  } catch (e) {
    throw new Error('Verifique a internet e a URL do Web App no config.js.');
  }
  if (!resp.ok) throw new Error('Servidor respondeu ' + resp.status);
  const json = await resp.json();
  if (!json.ok) throw erroDaApi(json, 'Erro ao ler a planilha');
  return normalizar(json.dados);
}

function erroDaApi(json, padrao) {
  const err = new Error(json.erro || padrao);
  err.codigo = json.codigo || '';
  return err;
}

// ---------- Senha ----------
// A senha é digitada uma vez em cada celular e fica guardada nele (localStorage).
// O Apps Script confere contra a propriedade CHAVE_ACESSO.

const CHAVE_LOCAL = 'posvenda_senha';

function chaveSalva() {
  try { return localStorage.getItem(CHAVE_LOCAL) || ''; } catch (e) { return sessaoChave; }
}
let sessaoChave = '';
function salvarChave(v) {
  sessaoChave = v;
  try { localStorage.setItem(CHAVE_LOCAL, v); } catch (e) { /* navegação privada: vale só nesta aba */ }
}
function limparChave() {
  sessaoChave = '';
  try { localStorage.removeItem(CHAVE_LOCAL); } catch (e) { /* nada */ }
}

function pedirSenha(msg) {
  document.body.dataset.bloqueado = '1';
  $('tela-senha').hidden = false;
  mostrarEstado(null);
  const f = $('form-senha');
  f.querySelector('.erro-form').textContent = msg || '';
  f.querySelector('button').disabled = false;
  f.querySelector('button').textContent = 'Entrar';
  $('titulo').textContent = 'Entrar';
  f.elements.senha.value = '';
  f.elements.senha.focus();
}

function liberar() {
  delete document.body.dataset.bloqueado;
  $('tela-senha').hidden = true;
}

function entrar(ev) {
  ev.preventDefault();
  const f = ev.target;
  const senha = f.elements.senha.value.trim();
  if (!senha) { f.querySelector('.erro-form').textContent = 'Digite a senha.'; return; }
  f.querySelector('button').disabled = true;
  f.querySelector('button').textContent = 'Entrando...';
  salvarChave(senha);
  carregar();
}

function sair() {
  limparChave();
  try { localStorage.removeItem(CACHE_LOCAL); } catch (e) { /* nada */ }
  dados = { clientes: [], montadores: [], obras: [], fotos: [] };
  location.hash = '';
  pedirSenha();
}

// Garante listas e campos como texto.
function normalizar(d) {
  const lista = (x) => (Array.isArray(x) ? x : []);
  const texto = (obj, campos) => {
    campos.forEach((c) => { obj[c] = obj[c] === undefined || obj[c] === null ? '' : String(obj[c]); });
    return obj;
  };
  return {
    clientes: lista(d && d.clientes).map((c) => texto(c, ['id', 'nome', 'endereco', 'telefone'])),
    montadores: lista(d && d.montadores).map((m) => texto(m, ['id', 'nome'])),
    obras: lista(d && d.obras).map((o) => texto(o, ['id', 'cliente_id', 'montador_id', 'data', 'status', 'observacao'])),
    fotos: lista(d && d.fotos).map((f) => texto(f, ['id', 'obra_id', 'comodo', 'url_drive', 'data_hora', 'legenda']))
  };
}

// Links do Drive (".../file/d/ID/view" ou "?id=ID") viram miniatura exibível em <img>.
function urlImagem(url, tamanho) {
  const m = String(url).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]+)/);
  return m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w' + (tamanho || 1600) : url;
}

function mostrarEstado(tipo, msg) {
  const box = $('estado');
  box.hidden = !tipo;
  box.className = 'estado' + (tipo ? ' estado-' + tipo : '');
  $('estado-msg').textContent = msg || '';
  $('btn-tentar').hidden = tipo !== 'erro';
}

async function carregar() {
  const botao = $('btn-atualizar');
  botao.disabled = true;
  if (!modoDemo() && !chaveSalva()) { botao.disabled = false; pedirSenha(); return; }
  // Com cópia no celular, mostra na hora e busca a versão nova sem travar a tela.
  const cache = !modoDemo() && !dados.obras.length && lerCache();
  const emSegundoPlano = Boolean(cache) || dados.obras.length > 0;
  if (cache) {
    dados = normalizar(cache);
    liberar();
    rotear();
  }
  if (!emSegundoPlano) mostrarEstado('carregando', 'Carregando obras...');
  try {
    dados = await buscarDados();
    guardarCache();
    liberar();
    mostrarEstado(null);
    if (emSegundoPlano) redesenhar(); else rotear();
    if (botao.dataset.clicado) { delete botao.dataset.clicado; avisar('Dados atualizados'); }
  } catch (err) {
    if (err.codigo === 'chave') {
      limparChave();
      pedirSenha('Senha incorreta. Confira com o responsável.');
      return;
    }
    if ($('tela-senha').hidden === false) {
      // Falha de rede na hora de entrar: continua na tela de senha.
      pedirSenha('Não foi possível conferir a senha. ' + err.message);
      return;
    }
    if (emSegundoPlano) avisar('Sem conexão: mostrando os últimos dados salvos no celular.');
    else mostrarEstado('erro', 'Não foi possível carregar os dados. ' + err.message);
  } finally {
    botao.disabled = false;
  }
}

// ---------- Gravação ----------

// POST em text/plain: o Apps Script lê o JSON do corpo e o navegador não faz preflight de CORS.
async function enviar(acao, payload) {
  if (modoDemo()) return gravarDemo(acao, payload);
  let resp;
  try {
    resp = await fetch(CONFIG.API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ acao: acao, dados: payload, chave: chaveSalva() }),
      redirect: 'follow'
    });
  } catch (e) {
    throw new Error('Sem conexão com o servidor. Verifique a internet.');
  }
  if (!resp.ok) throw new Error('Servidor respondeu ' + resp.status);
  const json = await resp.json();
  if (!json.ok) {
    if (json.codigo === 'chave') {
      limparChave();
      pedirSenha('A senha foi alterada. Digite a nova senha.');
    }
    throw erroDaApi(json, 'Erro ao salvar');
  }
  return json.item;
}

// No modo demonstração, grava só na memória, imitando o Apps Script.
// Devolve cópias: quem chama atualiza a lista local, como faz com a resposta do servidor.
function gravarDemo(acao, d) {
  const espera = (v) => new Promise((ok) => setTimeout(() => ok(v), 300));
  const novoId = (lista, prefixo) => prefixo + (dados[lista].reduce((m, i) => Math.max(m, Number((String(i.id).match(/(\d+)$/) || [0, 0])[1])), 0) + 1);
  if (acao === 'excluir') return espera({ id: d.id });
  if (acao === 'atualizar') {
    const atual = porId(dados[d.colecao], d.id);
    if (!atual) throw new Error('Não encontrado: ' + d.id);
    const copia = Object.assign({}, atual, d.campos || {});
    Object.keys(d.acrescentar || {}).forEach((c) => { copia[c] = (copia[c] ? copia[c] + '\n' : '') + d.acrescentar[c]; });
    return espera(copia);
  }
  if (acao === 'enviarFoto') {
    // Na demo a própria imagem comprimida faz o papel do link do Drive.
    return espera({
      id: novoId('fotos', 'F'), obra_id: d.obra_id, comodo: d.comodo, legenda: d.legenda,
      url_drive: 'data:image/jpeg;base64,' + d.base64, data_hora: agoraISO()
    });
  }
  const prefixos = { clientes: 'C', montadores: 'M', obras: 'O' };
  return espera(Object.assign({ id: novoId(d.colecao, prefixos[d.colecao]) }, d.item));
}

let avisoTimer;
function avisar(msg) {
  const a = $('aviso');
  a.textContent = msg;
  a.hidden = false;
  clearTimeout(avisoTimer);
  avisoTimer = setTimeout(() => { a.hidden = true; }, 3000);
}

// ---------- Cadastros ----------

const ROTULOS = { obra: 'Nova obra', cliente: 'Novo cliente', montador: 'Novo montador' };
const SUCESSO = { obra: 'Obra cadastrada', cliente: 'Cliente cadastrado', montador: 'Montador cadastrado' };
const LISTAS = { obra: 'obras', cliente: 'clientes', montador: 'montadores' };

function agoraISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
}

function hojeISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function prepararFormObra() {
  const f = $('form-obra');
  const cli = f.elements.cliente_id;
  const mont = f.elements.montador_id;
  const atualCli = cli.value;
  const atualMont = mont.value;
  cli.length = 1;
  mont.length = 1;
  dados.clientes.slice().sort((a, b) => a.nome.localeCompare(b.nome))
    .forEach((c) => cli.appendChild(el('option', { value: c.id, texto: c.nome })));
  dados.montadores.slice().sort((a, b) => a.nome.localeCompare(b.nome))
    .forEach((m) => mont.appendChild(el('option', { value: m.id, texto: m.nome })));
  cli.value = atualCli;
  mont.value = atualMont;
  if (!f.elements.data.value) f.elements.data.value = hojeISO();
}

function mostrarForm(tipo, volta) {
  ['obra', 'cliente', 'montador'].forEach((t) => { $('form-' + t).hidden = t !== tipo; });
  const f = $('form-' + tipo);
  f.dataset.volta = volta || '';
  f.querySelector('.erro-form').textContent = '';
  $('aviso-demo').hidden = !modoDemo();
  if (tipo === 'obra') prepararFormObra();
  const primeiro = f.querySelector('input, select');
  if (primeiro && window.matchMedia('(hover: hover)').matches) primeiro.focus();
}

function validar(f) {
  let ok = true;
  f.querySelectorAll('[required]').forEach((campo) => {
    const vazio = !campo.value.trim();
    campo.setAttribute('aria-invalid', String(vazio));
    if (vazio) ok = false;
  });
  return ok;
}

async function salvarForm(ev) {
  ev.preventDefault();
  const f = ev.target;
  const tipo = f.dataset.tipo;
  const erro = f.querySelector('.erro-form');
  erro.textContent = '';
  if (!validar(f)) { erro.textContent = 'Preencha os campos obrigatórios.'; return; }

  const payload = {};
  Array.from(f.elements).forEach((c) => { if (c.name) payload[c.name] = c.value.trim(); });

  const botao = f.querySelector('button[type="submit"]');
  const textoBotao = botao.textContent;
  botao.disabled = true;
  botao.textContent = 'Salvando...';
  try {
    if (tipo === 'obra' && !payload.status) payload.status = 'Agendada';
    const novo = await enviar('inserir', { colecao: LISTAS[tipo], item: payload });
    const item = normalizar({ [LISTAS[tipo]]: [novo] })[LISTAS[tipo]][0];
    dados[LISTAS[tipo]].push(item);
    guardarCache();
    f.reset();
    f.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
    avisar(SUCESSO[tipo]);

    if (f.dataset.volta === 'obra') {
      // Voltando para a nova obra com o item recém-criado já selecionado.
      const campo = $('form-obra').elements[tipo === 'cliente' ? 'cliente_id' : 'montador_id'];
      prepararFormObra();
      campo.value = item.id;
      campo.removeAttribute('aria-invalid');
      location.hash = '#novo/obra';
    } else if (tipo === 'obra') {
      location.hash = '#obra/' + encodeURIComponent(item.id);
    } else {
      location.hash = '#ajustes';
    }
  } catch (err) {
    erro.textContent = 'Não foi possível salvar. ' + err.message;
  } finally {
    botao.disabled = false;
    botao.textContent = textoBotao;
  }
}

function configurarCadastros() {
  const status = $('form-obra').elements.status;
  STATUS.forEach((s) => status.appendChild(el('option', { value: s, texto: s })));
  ['obra', 'cliente', 'montador'].forEach((t) => {
    const f = $('form-' + t);
    f.addEventListener('submit', salvarForm);
    f.addEventListener('input', (e) => { if (e.target.hasAttribute('aria-invalid')) e.target.removeAttribute('aria-invalid'); });
  });
}

// ---------- Lista ----------

function preencherOpcoes(select, itens) {
  const atual = select.value;
  select.length = 1; // mantém só "Todos"
  itens.slice().sort((a, b) => a.nome.localeCompare(b.nome))
    .forEach((i) => select.appendChild(el('option', { value: i.id, texto: i.nome })));
  select.value = itens.some((i) => i.id === atual) ? atual : '';
}

function configurarFiltros() {
  const chips = $('filtro-status');
  ['', ...STATUS].forEach((st) => {
    chips.appendChild(el('button', {
      type: 'button',
      class: 'chip',
      'data-valor': st,
      'aria-pressed': String(st === filtros.status),
      onclick: () => { filtros.status = st; atualizarChips(); renderLista(); }
    }, [st || 'Todas', el('span', { class: 'chip-qtd' })]));
  });
  $('busca').addEventListener('input', (e) => { filtros.busca = e.target.value; renderLista(false); });
}

function atualizarChips() {
  document.querySelectorAll('#filtro-status .chip').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.valor === filtros.status));
  });
}

// Texto da obra usado na busca (computador): cliente, montador e endereço.
function textoBusca(o) {
  const c = porId(dados.clientes, o.cliente_id) || {};
  const m = porId(dados.montadores, o.montador_id) || {};
  return semAcento([c.nome, c.endereco, m.nome].join(' '));
}
function semAcento(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

function obrasFiltradas(ignorarStatus) {
  const termo = semAcento(filtros.busca.trim());
  return dados.obras
    .filter((o) =>
      (ignorarStatus || !filtros.status || o.status === filtros.status) &&
      (!termo || textoBusca(o).includes(termo)))
    .sort((a, b) => String(b.data).localeCompare(String(a.data)));
}

// animar = false redesenha sem a entrada em sequência (ex.: painel do computador).
function renderLista(animar) {
  const ul = $('lista-obras');
  ul.innerHTML = '';
  ul.classList.toggle('sem-animar', animar === false);
  const obras = obrasFiltradas();
  const rota = lerRota();
  const todas = obrasFiltradas(true);
  document.querySelectorAll('#filtro-status .chip').forEach((b) => {
    const n = b.dataset.valor ? todas.filter((o) => o.status === b.dataset.valor).length : todas.length;
    b.querySelector('.chip-qtd').textContent = n;
  });

  obras.forEach((o) => {
    const cliente = porId(dados.clientes, o.cliente_id);
    const montador = porId(dados.montadores, o.montador_id);
    const qtdFotos = dados.fotos.filter((f) => f.obra_id === o.id).length;

    const fotos = dados.fotos.filter((f) => f.obra_id === o.id)
      .sort((a, b) => String(b.data_hora).localeCompare(String(a.data_hora)));
    const miniatura = fotos.length
      ? el('img', { class: 'item-foto', src: urlImagem(fotos[0].url_drive, 240), alt: '', loading: 'lazy' })
      : el('span', { class: 'item-foto item-sem-foto', 'aria-hidden': 'true' });
    if (!fotos.length) miniatura.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';

    const botao = el('button', {
      type: 'button',
      class: 'item-obra',
      'data-status': o.status,
      'aria-current': rota.tela === 'obra' && rota.id === o.id ? 'true' : null,
      onclick: () => { location.hash = '#obra/' + encodeURIComponent(o.id); }
    }, [
      miniatura,
      el('span', { class: 'item-meio' }, [
        el('span', { class: 'item-cliente', texto: cliente ? cliente.nome : '(cliente removido)' }),
        el('span', { class: 'item-info', texto: montador ? montador.nome : 'Sem montador' }),
        el('span', { class: 'item-data', texto: dataRelativa(o.data) + (fotos.length ? ' · ' + fotos.length + (fotos.length > 1 ? ' fotos' : ' foto') : '') })
      ]),
      el('span', { class: 'status', 'data-status': o.status, texto: o.status })
    ]);
    ul.appendChild(el('li', { style: '--i:' + Math.min(ul.children.length, 10) }, [botao]));
  });

  $('contador').textContent = obras.length + (obras.length === 1 ? ' obra' : ' obras');
  $('lista-vazia').hidden = obras.length > 0;
}

// No painel do computador a lista fica visível ao lado da obra; mantém os dois em dia.
function atualizarPainel() {
  if (emPainel(lerRota())) renderLista(false);
}

// ---------- Excluir ----------

// Caixa de confirmação própria; devolve true se a pessoa tocar em "Excluir".
function confirmar(titulo, texto) {
  return new Promise((resolver) => {
    const caixa = $('confirmacao');
    $('confirmacao-titulo').textContent = titulo;
    $('confirmacao-texto').textContent = texto;
    caixa.hidden = false;
    const fim = (sim) => {
      caixa.hidden = true;
      $('confirmacao-sim').onclick = $('confirmacao-nao').onclick = caixa.onclick = null;
      resolver(sim);
    };
    $('confirmacao-sim').onclick = () => fim(true);
    $('confirmacao-nao').onclick = () => fim(false);
    caixa.onclick = (e) => { if (e.target === caixa) fim(false); };
    $('confirmacao-nao').focus();
  });
}

async function excluirObra() {
  const o = porId(dados.obras, obraAtual);
  if (!o) return;
  const c = porId(dados.clientes, o.cliente_id) || {};
  const qtd = dados.fotos.filter((f) => f.obra_id === o.id).length;
  const ok = await confirmar('Excluir obra?',
    'A obra de ' + (c.nome || 'cliente sem nome') + ' de ' + formatarData(o.data) +
    (qtd ? ' e ' + qtd + (qtd > 1 ? ' fotos' : ' foto') + ' saem' : ' sai') + ' do app. Isso não pode ser desfeito aqui.');
  if (!ok) return;
  const botao = $('btn-excluir-obra');
  botao.disabled = true;
  botao.textContent = 'Excluindo...';
  try {
    await enviar('excluir', { colecao: 'obras', id: o.id });
    dados.obras = dados.obras.filter((x) => x.id !== o.id);
    dados.fotos = dados.fotos.filter((f) => f.obra_id !== o.id);
    guardarCache();
    location.hash = '';
    avisar('Obra excluída');
  } catch (err) {
    avisar('Não foi possível excluir. ' + err.message);
  } finally {
    botao.disabled = false;
    botao.textContent = 'Excluir obra';
  }
}

async function excluirFoto() {
  const f = fotoAberta;
  if (!f) return;
  const ok = await confirmar('Excluir foto?', 'A foto sai da obra. Isso não pode ser desfeito aqui.');
  if (!ok) return;
  const botao = $('btn-excluir-foto');
  botao.disabled = true;
  botao.textContent = 'Excluindo...';
  try {
    await enviar('excluir', { colecao: 'fotos', id: f.id });
    dados.fotos = dados.fotos.filter((x) => x.id !== f.id);
    guardarCache();
    fecharFoto();
    renderGaleria();
    atualizarPainel();
    avisar('Foto excluída');
  } catch (err) {
    avisar('Não foi possível excluir. ' + err.message);
  } finally {
    botao.disabled = false;
    botao.textContent = 'Excluir foto';
  }
}

// ---------- Tema ----------

const SISTEMA_ESCURO = window.matchMedia('(prefers-color-scheme: dark)');

function temaEscolhido() {
  const t = localStorage.getItem('tema');
  return t === 'claro' || t === 'escuro' ? t : 'sistema';
}

// "sistema" segue o aparelho e muda junto quando o aparelho muda.
function aplicarTema(escolha) {
  localStorage.setItem('tema', escolha);
  const escuro = escolha === 'escuro' || (escolha === 'sistema' && SISTEMA_ESCURO.matches);
  if (escuro) document.documentElement.dataset.tema = 'escuro';
  else delete document.documentElement.dataset.tema;
  document.querySelector('meta[name="theme-color"]').content = escuro ? '#1d1f22' : '#f3efe6';
  document.querySelectorAll('#tema-opcoes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tema === escolha)));
}

function configurarTema() {
  document.querySelectorAll('#tema-opcoes button').forEach((b) => b.addEventListener('click', () => aplicarTema(b.dataset.tema)));
  SISTEMA_ESCURO.addEventListener('change', () => { if (temaEscolhido() === 'sistema') aplicarTema('sistema'); });
  aplicarTema(temaEscolhido());
}

// ---------- Tela da obra ----------

function renderObra(id) {
  const o = porId(dados.obras, id);
  if (!o) {
    if (dados.obras.length) location.hash = ''; // id inexistente: volta para a lista
    return;
  }
  const cliente = porId(dados.clientes, o.cliente_id) || {};
  const montador = porId(dados.montadores, o.montador_id) || {};

  $('obra-cliente').textContent = cliente.nome || '(cliente removido)';
  $('obra-endereco').textContent = cliente.endereco || '-';
  $('obra-telefone').textContent = cliente.telefone || '-';
  $('obra-montador').textContent = montador.nome || '-';
  $('obra-data').textContent = formatarData(o.data);
  renderStatus(o);
  renderObservacoes(o);

  const tel = String(cliente.telefone || '').replace(/\D/g, '');
  $('obra-ligar').href = tel ? 'tel:' + tel : '#';
  $('obra-mapa').href = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(cliente.endereco || '');

  if (obraAtual !== o.id) {
    if (!enviandoFotos) fila = [];
    $('form-obs').reset();
    $('form-obs').querySelector('.erro-form').textContent = '';
  }
  obraAtual = o.id;
  renderGaleria();
  renderFila();
}

function renderGaleria() {
  const galeria = $('obra-galeria');
  galeria.innerHTML = '';
  const fotos = dados.fotos
    .filter((f) => f.obra_id === obraAtual)
    .sort((a, b) => String(a.data_hora).localeCompare(String(b.data_hora)));
  // Um bloco por cômodo, na ordem da lista; cômodos digitados em "Outro" vêm depois.
  const grupos = {};
  fotos.forEach((f) => { (grupos[f.comodo || 'Sem cômodo'] = grupos[f.comodo || 'Sem cômodo'] || []).push(f); });
  const ordem = (c) => (COMODOS.indexOf(c) >= 0 ? COMODOS.indexOf(c) : c === 'Sem cômodo' ? 999 : 500);
  Object.keys(grupos).sort((a, b) => ordem(a) - ordem(b) || a.localeCompare(b)).forEach((comodo) => {
    const grade = el('div', { class: 'galeria' });
    grupos[comodo].forEach((f) => {
      grade.appendChild(el('button', {
        type: 'button',
        'aria-label': [comodo, f.legenda].filter(Boolean).join(': ') || 'Foto',
        onclick: () => abrirFoto(f)
      }, [el('img', { src: urlImagem(f.url_drive, 400), alt: f.legenda || '', loading: 'lazy' })]));
    });
    galeria.appendChild(el('section', { class: 'comodo' }, [
      el('h4', { class: 'comodo-titulo', texto: comodo + ' (' + grupos[comodo].length + ')' }),
      grade
    ]));
  });
  $('obra-qtd-fotos').textContent = fotos.length ? '(' + fotos.length + ')' : '';
  $('galeria-vazia').hidden = fotos.length > 0;
}

// ---------- Status e observações ----------

function renderStatus(o) {
  const box = $('status-opcoes');
  box.innerHTML = '';
  STATUS.forEach((s) => {
    const b = el('button', {
      type: 'button', class: 'status-opcao', 'data-status': s,
      'aria-pressed': String(o.status === s), texto: s,
      onclick: () => mudarStatus(o.id, s)
    });
    box.appendChild(b);
  });
  const st = $('obra-status');
  st.textContent = o.status;
  st.dataset.status = o.status;
}

// Troca a obra na lista local pela versão devolvida pelo servidor.
function substituirObra(nova) {
  const obra = normalizar({ obras: [nova] }).obras[0];
  const i = dados.obras.findIndex((x) => x.id === obra.id);
  if (i >= 0) dados.obras[i] = obra;
  return obra;
}

// Muda na tela na hora e salva em segundo plano; se falhar, volta ao anterior.
async function mudarStatus(obraId, status) {
  const o = porId(dados.obras, obraId);
  if (!o || o.status === status) return;
  const anterior = o.status;
  o.status = status;
  renderStatus(o);
  atualizarPainel();
  guardarCache();
  avisar('Status: ' + status);
  try {
    const nova = await enviar('atualizar', { colecao: 'obras', id: obraId, campos: { status: status } });
    if (o.status === status) substituirObra(nova); // outra troca rápida pode ter vindo depois
    guardarCache();
  } catch (err) {
    if (o.status === status) o.status = anterior;
    guardarCache();
    avisar('Não foi possível mudar o status. ' + err.message);
  } finally {
    if (obraAtual === obraId) renderStatus(porId(dados.obras, obraId));
    atualizarPainel();
  }
}

// Cada linha "[dd/mm/aaaa hh:mm] texto" vira um item com a data em destaque.
function renderObservacoes(o) {
  const ul = $('obra-obs');
  ul.innerHTML = '';
  const linhas = String(o.observacao || '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (!linhas.length) {
    ul.appendChild(el('li', { class: 'obs-vazia', texto: 'Sem observações.' }));
    return;
  }
  linhas.forEach((linha) => {
    const m = linha.match(/^\[(\d{2}\/\d{2}\/\d{4} \d{2}:\d{2})\]\s*(.*)$/);
    ul.appendChild(m
      ? el('li', {}, [el('span', { class: 'obs-data', texto: m[1] }), document.createTextNode(m[2])])
      : el('li', { texto: linha }));
  });
}

async function salvarObservacao(ev) {
  ev.preventDefault();
  const f = ev.target;
  const campo = f.elements.texto;
  const erro = f.querySelector('.erro-form');
  const textoObs = campo.value.trim();
  erro.textContent = '';
  if (!textoObs) { erro.textContent = 'Escreva a observação.'; campo.focus(); return; }
  const obraId = obraAtual;
  const botao = f.querySelector('button[type="submit"]');
  botao.disabled = true;
  botao.textContent = 'Salvando...';
  try {
    const carimbo = formatarData(agoraISO()) + ' ' + agoraISO().slice(11, 16);
    const linha = '[' + carimbo + '] ' + textoObs.replace(/\s*\n\s*/g, ' ');
    const nova = substituirObra(await enviar('atualizar', { colecao: 'obras', id: obraId, acrescentar: { observacao: linha } }));
    campo.value = '';
    guardarCache();
    if (obraAtual === obraId) renderObservacoes(nova);
    avisar('Observação adicionada');
  } catch (err) {
    erro.textContent = 'Não foi possível salvar. ' + err.message;
  } finally {
    botao.disabled = false;
    botao.textContent = 'Adicionar observação';
  }
}

// ---------- Envio de fotos ----------

const FOTO_LADO_MAX = 1600;
const FOTO_QUALIDADE = 0.7;
let obraAtual = null;
let fila = []; // { chave, obra_id, dataUrl, comodo, legenda, estado: preparando|pronta|enviando|ok|erro, info }
let ultimoComodo = ''; // fotos novas já vêm com o último cômodo escolhido
let enviandoFotos = false;
let seqFila = 0;

async function carregarImagem(arquivo) {
  if (window.createImageBitmap) {
    try {
      return await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
    } catch (e) { /* navegador sem suporte: usa <img> */ }
  }
  return new Promise((ok, falha) => {
    const url = URL.createObjectURL(arquivo);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); ok(img); };
    img.onerror = () => { URL.revokeObjectURL(url); falha(new Error('Arquivo não é uma imagem válida.')); };
    img.src = url;
  });
}

// Reduz para no máximo 1600px no lado maior e converte para JPEG 0.7.
async function comprimir(arquivo) {
  const img = await carregarImagem(arquivo);
  const larg = img.width;
  const alt = img.height;
  const escala = Math.min(1, FOTO_LADO_MAX / Math.max(larg, alt));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(larg * escala);
  canvas.height = Math.round(alt * escala);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; // fundo branco para PNG com transparência
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  if (img.close) img.close();
  const dataUrl = canvas.toDataURL('image/jpeg', FOTO_QUALIDADE);
  const kb = Math.round((dataUrl.length - 23) * 3 / 4 / 1024);
  return { dataUrl: dataUrl, info: canvas.width + '×' + canvas.height + ' · ' + kb + ' KB' };
}

async function adicionarArquivos(lista) {
  const novos = Array.from(lista).map((arquivo) => ({
    chave: ++seqFila, obra_id: obraAtual, arquivo: arquivo,
    dataUrl: '', comodo: ultimoComodo, legenda: '', estado: 'preparando', info: 'Preparando...'
  }));
  fila.push(...novos);
  $('fila-erro').textContent = '';
  renderFila();
  for (const item of novos) {
    try {
      const r = await comprimir(item.arquivo);
      item.dataUrl = r.dataUrl;
      item.info = r.info;
      item.estado = 'pronta';
    } catch (err) {
      item.estado = 'erro';
      item.info = err.message || 'Não foi possível ler a imagem.';
    }
    item.arquivo = null;
    renderFila();
  }
}

// Lista fixa de cômodos; "Outro" abre um campo para digitar o nome.
function criarCampoComodo(item) {
  const box = el('div', { class: 'fila-comodo' });
  const select = el('select', { 'aria-label': 'Cômodo' });
  select.appendChild(el('option', { value: '', texto: 'Cômodo...' }));
  COMODOS.concat('Outro').forEach((c) => select.appendChild(el('option', { value: c, texto: c })));
  const outro = el('input', { type: 'text', placeholder: 'Nome do cômodo', 'aria-label': 'Nome do cômodo' });
  const ehOutro = item.comodo && COMODOS.indexOf(item.comodo) < 0;
  select.value = ehOutro || item.outroAberto ? 'Outro' : item.comodo;
  outro.value = ehOutro ? item.comodo : '';
  outro.hidden = select.value !== 'Outro';
  select.disabled = outro.disabled = enviandoFotos;
  const escolher = (valor) => {
    item.comodo = valor.trim();
    if (item.comodo) ultimoComodo = item.comodo;
    $('fila-erro').textContent = '';
    // Fotos ainda sem cômodo recebem o mesmo, para não repetir a escolha uma a uma.
    fila.forEach((i) => { if (i.obra_id === obraAtual && !i.comodo && i.estado !== 'ok') i.comodo = item.comodo; });
  };
  select.addEventListener('change', () => {
    item.outroAberto = select.value === 'Outro';
    if (item.outroAberto) { item.comodo = ''; renderFila(); return; }
    escolher(select.value);
    renderFila();
  });
  outro.addEventListener('change', () => { escolher(outro.value); renderFila(); });
  box.appendChild(select);
  box.appendChild(outro);
  return box;
}

function renderFila() {
  const visiveis = fila.filter((i) => i.obra_id === obraAtual);
  $('fila-fotos').hidden = visiveis.length === 0;
  const ul = $('fila-lista');
  ul.innerHTML = '';
  visiveis.forEach((item) => {
    const legenda = el('input', {
      type: 'text', placeholder: 'Legenda (opcional)', 'aria-label': 'Legenda',
      oninput: (e) => { item.legenda = e.target.value; }
    });
    legenda.value = item.legenda;
    legenda.disabled = enviandoFotos;
    const campoComodo = criarCampoComodo(item);
    const remover = el('button', {
      type: 'button', class: 'fila-remover', 'aria-label': 'Remover foto', texto: '×',
      onclick: () => { fila = fila.filter((i) => i !== item); renderFila(); }
    });
    remover.disabled = enviandoFotos;
    ul.appendChild(el('li', { class: 'fila-item', 'data-estado': item.estado }, [
      el('img', item.dataUrl ? { src: item.dataUrl, alt: '' } : { alt: '' }),
      el('div', { class: 'fila-meio' }, [campoComodo, legenda, el('span', { class: 'fila-info', texto: item.info })]),
      remover
    ]));
  });
  const prontas = visiveis.filter((i) => i.dataUrl && i.estado !== 'ok').length;
  $('fila-qtd').textContent = '(' + visiveis.length + ')';
  const btn = $('btn-enviar-fotos');
  btn.disabled = enviandoFotos || prontas === 0 || visiveis.some((i) => i.estado === 'preparando');
  if (!enviandoFotos) btn.textContent = prontas > 1 ? 'Enviar ' + prontas + ' fotos' : 'Enviar foto';
  $('btn-cancelar-fotos').disabled = enviandoFotos;
}

async function enviarFila() {
  const pendentes = fila.filter((i) => i.obra_id === obraAtual && i.dataUrl && i.estado !== 'ok');
  if (!pendentes.length) return;
  if (pendentes.some((i) => !i.comodo)) {
    $('fila-erro').textContent = 'Escolha o cômodo de cada foto.';
    return;
  }
  enviandoFotos = true;
  $('fila-erro').textContent = '';
  let enviadas = 0;
  let falhas = 0;
  let proxima = 0;
  const atualizarBotao = () => {
    $('btn-enviar-fotos').textContent = 'Enviando... ' + (enviadas + falhas) + ' de ' + pendentes.length;
  };
  // Três envios ao mesmo tempo: o tempo de espera do servidor se sobrepõe.
  const trabalhador = async () => {
    while (proxima < pendentes.length) {
      const item = pendentes[proxima++];
      item.estado = 'enviando';
      item.info = 'Enviando...';
      renderFila();
      atualizarBotao();
      try {
        const foto = await enviar('enviarFoto', {
          obra_id: item.obra_id,
          base64: item.dataUrl.split(',')[1],
          comodo: item.comodo,
          legenda: item.legenda.trim()
        });
        dados.fotos.push(normalizar({ fotos: [foto] }).fotos[0]);
        item.estado = 'ok';
        enviadas++;
        if (item.obra_id === obraAtual) renderGaleria();
      } catch (err) {
        item.estado = 'erro';
        item.info = 'Falhou: ' + err.message;
        falhas++;
      }
      renderFila();
      atualizarBotao();
    }
  };
  await Promise.all([trabalhador(), trabalhador(), trabalhador()]);
  guardarCache();
  enviandoFotos = false;
  fila = fila.filter((i) => i.estado !== 'ok');
  renderFila();
  if (falhas) $('fila-erro').textContent = falhas + (falhas > 1 ? ' fotos não foram enviadas.' : ' foto não foi enviada.') + ' Toque em Enviar para tentar de novo.';
  if (enviadas) avisar(enviadas > 1 ? enviadas + ' fotos enviadas' : 'Foto enviada');
  if (lerRota().tela === 'lista' || emPainel(lerRota())) renderLista(false); // atualiza contagem de fotos
}

function configurarFotos() {
  ['input-camera', 'input-galeria'].forEach((id) => {
    $(id).addEventListener('change', (e) => {
      if (e.target.files.length) adicionarArquivos(e.target.files);
      e.target.value = ''; // permite escolher o mesmo arquivo de novo
    });
  });
  $('btn-enviar-fotos').addEventListener('click', enviarFila);
  $('btn-cancelar-fotos').addEventListener('click', () => {
    fila = fila.filter((i) => i.obra_id !== obraAtual);
    $('fila-erro').textContent = '';
    renderFila();
  });
  window.addEventListener('beforeunload', (e) => {
    if (enviandoFotos) { e.preventDefault(); e.returnValue = ''; }
  });
}

let fotoAberta = null;

function abrirFoto(f) {
  fotoAberta = f;
  $('visualizador-img').src = urlImagem(f.url_drive, 1600);
  $('visualizador-img').alt = f.legenda || '';
  const quando = f.data_hora ? formatarData(f.data_hora) + ' ' + String(f.data_hora).slice(11, 16) : '';
  $('visualizador-legenda').textContent = [f.comodo, f.legenda, quando].filter(Boolean).join(' · ');
  $('visualizador').hidden = false;
}

function fecharFoto() {
  fotoAberta = null;
  $('visualizador').hidden = true;
  $('visualizador-img').src = '';
}

// ---------- Navegação ----------

// Rotas: "" lista | #ajustes | #obra/ID | #novo/(obra|cliente|montador)[/obra]
const ABAS = ['lista', 'ajustes'];
const TITULOS = { lista: 'Obras', obra: 'Obra', ajustes: 'Ajustes' };

function lerRota() {
  const h = location.hash;
  let m = h.match(/^#obra\/(.+)$/);
  if (m) return { tela: 'obra', id: decodeURIComponent(m[1]), voltar: '' };
  if (h === '#ajustes' || h === '#novo') return { tela: 'ajustes' };
  m = h.match(/^#novo\/(obra|cliente|montador)(?:\/(obra))?$/);
  if (m) return { tela: 'form', tipo: m[1], volta: m[2] || '', voltar: m[2] ? '#novo/' + m[2] : m[1] === 'obra' ? '' : '#ajustes' };
  return { tela: 'lista' };
}

// Cadastro de obras só no computador (tela larga).
const NO_COMPUTADOR = window.matchMedia('(min-width: 900px)');

// No computador, lista, obra e cadastro dividem a mesma tela (painel).
function emPainel(r) {
  return NO_COMPUTADOR.matches && ['lista', 'obra', 'form'].includes(r.tela);
}

function fecharForm() {
  if (lerRota().tela === 'form') location.hash = lerRota().voltar;
}

function rotear() {
  fecharFoto();
  if (document.body.dataset.bloqueado) { $('titulo').textContent = 'Entrar'; return; }
  const r = lerRota();
  if (r.tela === 'form' && !NO_COMPUTADOR.matches) { location.hash = ''; return; }
  const painel = emPainel(r);
  const listaVisivel = !$('tela-lista').hidden;
  $('btn-nova-obra').hidden = painel ? r.tela === 'form' : r.tela !== 'lista';
  ['lista', 'obra', 'form', 'ajustes'].forEach((t) => { $('tela-' + t).hidden = t !== r.tela; });
  if (painel) $('tela-lista').hidden = false;
  $('painel-vazio').hidden = !painel || r.tela === 'obra';
  $('btn-voltar').hidden = painel || ABAS.includes(r.tela);
  $('titulo').textContent = painel ? TITULOS.lista : r.tela === 'form' ? ROTULOS[r.tipo] : TITULOS[r.tela];
  if (r.tela === 'form') $('form-titulo').textContent = ROTULOS[r.tipo];
  const ativa = r.tela === 'obra' || r.tela === 'form' ? 'lista' : r.tela;
  document.querySelectorAll('#barra [data-aba]').forEach((a) => {
    if (a.dataset.aba === ativa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (painel) renderLista(listaVisivel ? false : undefined);
  if (r.tela === 'obra') renderObra(r.id);
  else if (r.tela === 'form') mostrarForm(r.tipo, r.volta);
  else if (r.tela === 'lista' && !painel) renderLista();
  else if (r.tela === 'ajustes') {
    $('ajustes-origem').textContent = modoDemo()
      ? 'Modo demonstração: dados de exemplo.'
      : dados.obras.length + ' obras, ' + dados.clientes.length + ' clientes e ' + dados.montadores.length + ' montadores carregados do Drive.';
  }
  if (painel) { if (r.tela === 'obra') $('tela-obra').scrollTop = 0; }
  else window.scrollTo(0, 0);
}

function iniciar() {
  $('selo-demo').hidden = !modoDemo();
  configurarFiltros();
  configurarTema();
  $('btn-excluir-obra').addEventListener('click', excluirObra);
  $('btn-excluir-foto').addEventListener('click', excluirFoto);
  $('btn-atualizar').addEventListener('click', (e) => { e.currentTarget.dataset.clicado = '1'; carregar(); });
  $('btn-tentar').addEventListener('click', carregar);
  configurarCadastros();
  configurarFotos();
  $('form-senha').addEventListener('submit', entrar);
  $('btn-sair').addEventListener('click', sair);
  $('form-obs').addEventListener('submit', salvarObservacao);
  $('btn-voltar').addEventListener('click', () => { location.hash = lerRota().voltar; });
  $('fechar-visualizador').addEventListener('click', fecharFoto);
  $('visualizador').addEventListener('click', (e) => { if (e.target.id === 'visualizador') fecharFoto(); });
  $('fechar-form').addEventListener('click', fecharForm);
  $('tela-form').addEventListener('click', (e) => { if (e.target.id === 'tela-form') fecharForm(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!$('visualizador').hidden) fecharFoto(); else fecharForm();
  });
  window.addEventListener('hashchange', rotear);
  NO_COMPUTADOR.addEventListener('change', () => { if (!document.body.dataset.bloqueado) rotear(); });
  carregar();
}

document.addEventListener('DOMContentLoaded', iniciar);
