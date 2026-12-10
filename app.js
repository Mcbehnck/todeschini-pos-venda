// App de pós-venda: lista de obras e tela da obra.
// Os dados vêm da planilha pelo Web App (CONFIG.API_URL).
// Sem API_URL configurada, o app roda em modo demonstração com os dados abaixo.

// Status calculado pelas visitas feitas e pendências em aberto (ver statusObra).
const STATUS = ['Aguardando vistoria', 'Obra com pendência', 'Liberada', 'Em montagem', 'Assistência', 'Concluída'];
// Pendências encontradas antes da montagem são do cliente; depois, da montagem (assistência).
const PENDENCIAS = {
  cliente: ['Ponto hidráulico', 'Ponto elétrico', 'Gás', 'Piso', 'Pintura', 'Gesso ou forro', 'Medida diferente do projeto', 'Outro'],
  montagem: ['Peça avariada', 'Peça faltando', 'Ajuste de porta ou gaveta', 'Acabamento', 'Outro']
};
const VISITAS = ['Vistoria pré-montagem', 'Entrega dos ambientes', 'Montagem dos ambientes', 'Vistoria pós-montagem', 'Entrega técnica'];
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
    { id: 'C1', nome: 'Ana Souza', cpf: '529.982.247-25', telefone: '(51) 99999-1001', email: 'ana@exemplo.com', cep: '90010-000', endereco: 'Rua das Flores, 120', complemento: '', bairro: 'Centro', cidade: 'Porto Alegre - RS' },
    { id: 'C2', nome: 'Bruno Lima', endereco: 'Av. Brasil, 845 - Apto 302', telefone: '(51) 99999-1002' },
    { id: 'C3', nome: 'Carla Mendes', endereco: 'Rua Ipiranga, 56 - Jardim', telefone: '(51) 99999-1003' },
    { id: 'C4', nome: 'Diego Ramos', endereco: 'Rua XV de Novembro, 1500', telefone: '(51) 99999-1004' },
    { id: 'C5', nome: 'Elisa Costa', endereco: 'Av. Independência, 77 - Casa 2', telefone: '(51) 99999-1005' }
  ],
  montadores: [
    { id: 'M1', nome: 'João Pereira', cpf: '111.444.777-35', telefone: '(51) 98888-2001' },
    { id: 'M2', nome: 'Marcos Silva' },
    { id: 'M3', nome: 'Rafael Oliveira' }
  ],
  obras: [
    { id: 'O1', cliente_id: 'C1', montador_id: 'M1', data: '2026-12-10', status: 'Agendada', endereco: 'Rua das Flores, 120 - Centro, Porto Alegre - RS', comodos: '3', data_contrato: '2026-11-20', observacao: 'Cozinha completa. Cliente pediu chegada após as 9h.' },
    { id: 'O2', cliente_id: 'C2', montador_id: 'M2', data: '2026-12-08', status: 'Em montagem', observacao: 'Dormitório casal e closet. Segundo dia de montagem.' },
    { id: 'O3', cliente_id: 'C3', montador_id: 'M1', data: '2026-12-05', status: 'Pendência', observacao: 'Porta do armário aéreo veio com avaria. Aguardando peça de reposição.' },
    { id: 'O4', cliente_id: 'C4', montador_id: 'M3', data: '2026-12-02', status: 'Concluída', observacao: 'Home office montado. Cliente aprovou.' },
    { id: 'O5', cliente_id: 'C5', montador_id: 'M2', data: '2026-12-12', status: 'Agendada', observacao: 'Banheiro social e lavanderia.' },
    { id: 'O6', cliente_id: 'C1', montador_id: 'M3', data: '2026-11-28', status: 'Concluída', observacao: 'Painel de TV da sala.' },
    { id: 'O7', cliente_id: 'C4', montador_id: 'M1', data: '2026-12-09', status: 'Em montagem', observacao: 'Dormitório infantil.' }
  ],
  visitas: [
    { id: 'V1', obra_id: 'O1', tipo: 'Vistoria pré-montagem', data: '2026-12-10', hora: '09:00', montador_id: 'M1', observacao: 'Conferir pontos elétricos da cozinha.' },
    { id: 'V9', obra_id: 'O3', tipo: 'Vistoria pré-montagem', data: '2026-11-25', hora: '09:00', montador_id: 'M1', observacao: '', feita: '2026-11-25T10:00:00' },
    { id: 'V10', obra_id: 'O3', tipo: 'Montagem dos ambientes', data: '2026-12-05', hora: '08:00', montador_id: 'M1', observacao: '', feita: '2026-12-05T17:00:00' },
    { id: 'V11', obra_id: 'O5', tipo: 'Vistoria pré-montagem', data: '2026-12-03', hora: '14:00', montador_id: 'M2', observacao: '', feita: '2026-12-03T15:00:00' },
    { id: 'V12', obra_id: 'O7', tipo: 'Vistoria pré-montagem', data: '2026-12-01', hora: '', montador_id: 'M1', observacao: '', feita: '2026-12-01T11:00:00' },
    { id: 'V2', obra_id: 'O1', tipo: 'Entrega dos ambientes', data: '2026-12-17', hora: '08:00', montador_id: '', observacao: '' },
    { id: 'V3', obra_id: 'O1', tipo: 'Montagem dos ambientes', data: '2026-12-18', hora: '08:00', montador_id: 'M1', observacao: '' },
    { id: 'V4', obra_id: 'O2', tipo: 'Montagem dos ambientes', data: '2026-12-08', hora: '08:00', montador_id: 'M2', observacao: '', feita: '2026-12-08T17:00:00' },
    { id: 'V5', obra_id: 'O2', tipo: 'Vistoria pós-montagem', data: '2026-12-15', hora: '14:00', montador_id: 'M2', observacao: '' },
    { id: 'V6', obra_id: 'O3', tipo: 'Vistoria pós-montagem', data: '2026-12-19', hora: '10:30', montador_id: 'M1', observacao: 'Trocar porta do aéreo.' },
    { id: 'V7', obra_id: 'O5', tipo: 'Vistoria pré-montagem', data: '2026-12-16', hora: '', montador_id: 'M2', observacao: 'Voltar para conferir o ponto de água.' },
    { id: 'V8', obra_id: 'O4', tipo: 'Entrega técnica', data: '2026-12-02', hora: '16:00', montador_id: 'M3', observacao: '', feita: '2026-12-02T17:00:00' }
  ],
  pendencias: [
    { id: 'P1', obra_id: 'O5', visita_id: 'V11', fase: 'cliente', tipo: 'Ponto hidráulico', descricao: 'Saída de água da lavanderia fora da medida.', aberta_em: '2026-12-03T15:00:00' },
    { id: 'P2', obra_id: 'O3', visita_id: 'V10', fase: 'montagem', tipo: 'Peça avariada', descricao: 'Porta do armário aéreo. Aguardando reposição.', aberta_em: '2026-12-05T17:00:00' }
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

let dados = { clientes: [], montadores: [], obras: [], visitas: [], pendencias: [], fotos: [] };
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
  (filhos || []).forEach((f) => { if (f != null) n.append(f); });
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
  else if (r.tela === 'form' && r.volta === 'ajustes') renderCadastros();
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
  dados = { clientes: [], montadores: [], obras: [], visitas: [], pendencias: [], fotos: [] };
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
    clientes: lista(d && d.clientes).map((c) => texto(c, CAMPOS.clientes)),
    montadores: lista(d && d.montadores).map((m) => texto(m, CAMPOS.montadores)),
    obras: lista(d && d.obras).map((o) => texto(o, ['id', 'cliente_id', 'montador_id', 'data', 'status', 'observacao', 'endereco', 'comodos', 'data_contrato'])),
    visitas: lista(d && d.visitas).map((v) => texto(v, ['id', 'obra_id', 'tipo', 'data', 'hora', 'montador_id', 'observacao', 'feita'])),
    pendencias: lista(d && d.pendencias).map((x) => texto(x, ['id', 'obra_id', 'visita_id', 'fase', 'tipo', 'descricao', 'aberta_em', 'resolvida_em'])),
    fotos: lista(d && d.fotos).map((f) => texto(f, ['id', 'obra_id', 'comodo', 'url_drive', 'data_hora', 'legenda']))
  };
}

const CAMPOS = {
  clientes: ['id', 'nome', 'cpf', 'telefone', 'email', 'cep', 'endereco', 'complemento', 'bairro', 'cidade'],
  montadores: ['id', 'nome', 'cpf', 'telefone', 'email', 'endereco']
};

// Endereço do cliente numa linha só (clientes antigos têm tudo no campo "endereco").
function enderecoCliente(c) {
  if (!c) return '';
  const rua = [c.endereco, c.complemento].filter(Boolean).join(', ');
  return [rua, c.bairro, c.cidade].filter(Boolean).join(' - ');
}

// A obra pode ter endereço próprio; sem ele, vale o do cliente.
function enderecoObra(o) {
  return o.endereco || enderecoCliente(porId(dados.clientes, o.cliente_id));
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
  const prefixos = { clientes: 'C', montadores: 'M', obras: 'O', visitas: 'V', pendencias: 'P' };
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
const ROTULOS_EDITAR = { cliente: 'Editar cliente', montador: 'Editar montador' };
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

// Máscaras simples enquanto digita.
const MASCARAS = {
  cpf: (d) => d.slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'),
  cep: (d) => d.slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'),
  telefone: (d) => {
    d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    const meio = d.length > 10 ? 7 : 6;
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, meio) + (d.length > meio ? '-' + d.slice(meio) : '');
  }
};

function cpfValido(cpf) {
  const d = String(cpf).replace(/\D/g, '');
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const digito = (n) => {
    let soma = 0;
    for (let i = 0; i < n; i++) soma += Number(d[i]) * (n + 1 - i);
    return (soma * 10 % 11) % 10;
  };
  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}

const porNome = (a, b) => a.nome.localeCompare(b.nome);

// Endereço preenchido automaticamente a partir do cliente (para saber se o usuário mexeu).
let enderecoAuto = '';

function atualizarClienteObra() {
  const f = $('form-obra');
  const c = porId(dados.clientes, f.elements.cliente_id.value);
  const resumo = $('resumo-cliente');
  const endCli = enderecoCliente(c);
  resumo.hidden = !c;
  resumo.innerHTML = '';
  if (c) {
    [['CPF', c.cpf], ['Telefone', c.telefone], ['Endereço', endCli]].forEach(([r, v]) => {
      resumo.append(el('span', {}, [el('small', { texto: r }), el('b', { texto: v || '-' })]));
    });
  }
  const campo = f.elements.endereco;
  if (endCli && (!campo.value.trim() || campo.value === enderecoAuto)) {
    campo.value = endCli;
    campo.removeAttribute('aria-invalid');
  }
  enderecoAuto = endCli;
  $('usar-end-cliente').hidden = !endCli || campo.value === endCli;
}

function prepararFormObra() {
  const f = $('form-obra');
  const cli = f.elements.cliente_id;
  const mont = f.elements.montador_id;
  const atualCli = cli.value;
  const atualMont = mont.value;
  cli.length = 1;
  mont.length = 1;
  dados.clientes.slice().sort(porNome).forEach((c) => cli.appendChild(el('option', { value: c.id, texto: c.nome })));
  dados.montadores.slice().sort(porNome).forEach((m) => mont.appendChild(el('option', { value: m.id, texto: m.nome })));
  cli.value = atualCli;
  mont.value = atualMont;
  if (!f.elements.data.value) f.elements.data.value = hojeISO();
  atualizarClienteObra();
}

function limparForm(f) {
  f.reset();
  f.querySelectorAll('input[data-campo-data]').forEach((i) => { i.value = ''; });
  f.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
  if (f.id === 'form-obra') { enderecoAuto = ''; atualizarClienteObra(); }
}

// r: rota do formulário ({ tipo, volta, id }). Com id, edita um cadastro existente.
function mostrarForm(r) {
  ['obra', 'cliente', 'montador'].forEach((t) => { $('form-' + t).hidden = t !== r.tipo; });
  const f = $('form-' + r.tipo);
  const editando = r.id || '';
  if ((f.dataset.editando || '') !== editando) limparForm(f); // troca entre novo e edição
  f.dataset.volta = r.volta || '';
  f.dataset.editando = editando;
  f.querySelector('.erro-form').textContent = '';
  f.querySelector('button[type="submit"]').textContent = editando ? 'Salvar alterações' : 'Salvar ' + r.tipo;
  $('aviso-demo').hidden = !modoDemo();
  const btnExcluir = f.querySelector('[data-excluir]');
  if (btnExcluir) btnExcluir.hidden = !editando;
  $('form-caixa').classList.toggle('form-caixa-larga', r.tipo !== 'montador');
  if (editando) {
    const item = porId(dados[LISTAS[r.tipo]], editando);
    if (!item) { location.hash = '#ajustes'; return; }
    Array.from(f.elements).forEach((c) => { if (c.name) c.value = item[c.name] || ''; });
  }
  if (r.tipo === 'obra') prepararFormObra();
  const primeiro = f.querySelector('input, select');
  if (primeiro && window.matchMedia('(hover: hover)').matches) primeiro.focus();
}

function validar(f) {
  let ok = true;
  f.querySelectorAll('[required]').forEach((campo) => {
    const vazio = !campo.value.trim();
    (campo.botaoData || campo).setAttribute('aria-invalid', String(vazio));
    if (vazio) ok = false;
  });
  return ok;
}

async function salvarForm(ev) {
  ev.preventDefault();
  const f = ev.target;
  const tipo = f.dataset.tipo;
  const editando = f.dataset.editando;
  const erro = f.querySelector('.erro-form');
  erro.textContent = '';
  if (!validar(f)) { erro.textContent = 'Preencha os campos obrigatórios.'; return; }
  const cpf = f.elements.cpf;
  if (cpf && cpf.value.trim() && !cpfValido(cpf.value)) {
    cpf.setAttribute('aria-invalid', 'true');
    erro.textContent = 'CPF inválido. Confira os números.';
    return;
  }
  const email = f.elements.email;
  if (email && email.value.trim() && !/^\S+@\S+\.\S+$/.test(email.value.trim())) {
    email.setAttribute('aria-invalid', 'true');
    erro.textContent = 'E-mail inválido.';
    return;
  }

  const payload = {};
  Array.from(f.elements).forEach((c) => { if (c.name) payload[c.name] = c.value.trim(); });

  const botao = f.querySelector('button[type="submit"]');
  const textoBotao = botao.textContent;
  botao.disabled = true;
  botao.textContent = 'Salvando...';
  try {
    const lista = LISTAS[tipo];
    const primeiraVisita = tipo === 'obra' && !editando
      ? { tipo: payload.visita_tipo, data: payload.data, hora: payload.visita_hora, montador_id: payload.montador_id, observacao: '' }
      : null;
    delete payload.visita_tipo;
    delete payload.visita_hora;
    const novo = editando
      ? await enviar('atualizar', { colecao: lista, id: editando, campos: payload })
      : await enviar('inserir', { colecao: lista, item: payload });
    const item = normalizar({ [lista]: [novo] })[lista][0];
    const i = dados[lista].findIndex((x) => x.id === item.id);
    if (i >= 0) dados[lista][i] = item; else dados[lista].push(item);
    if (primeiraVisita) {
      try {
        const v = await enviar('inserir', { colecao: 'visitas', item: Object.assign({ obra_id: item.id }, primeiraVisita) });
        dados.visitas.push(normalizar({ visitas: [v] }).visitas[0]);
      } catch (e) {
        avisar('Obra salva, mas a visita não. Agende pela tela da obra.');
      }
    }
    guardarCache();
    limparForm(f);
    f.dataset.editando = '';
    avisar(editando ? 'Alterações salvas' : SUCESSO[tipo]);

    if (f.dataset.volta === 'obra') {
      // Voltando para a nova obra com o item recém-criado já selecionado.
      const campo = $('form-obra').elements[tipo === 'cliente' ? 'cliente_id' : 'montador_id'];
      prepararFormObra();
      campo.value = item.id;
      campo.removeAttribute('aria-invalid');
      atualizarClienteObra();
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
  const tipo = $('form-obra').elements.visita_tipo;
  VISITAS.forEach((v) => tipo.appendChild(el('option', { value: v, texto: v })));
  preencherHoras($('form-obra').elements.visita_hora);
  ['obra', 'cliente', 'montador'].forEach((t) => {
    const f = $('form-' + t);
    f.addEventListener('submit', salvarForm);
    f.addEventListener('input', (e) => {
      const c = e.target;
      if (c.hasAttribute('aria-invalid')) c.removeAttribute('aria-invalid');
      const m = MASCARAS[c.dataset.mascara];
      if (m) c.value = m(c.value.replace(/\D/g, ''));
    });
    f.querySelector('[data-cancelar]').addEventListener('click', fecharForm);
    const ex = f.querySelector('[data-excluir]');
    if (ex) ex.addEventListener('click', () => excluirCadastro(t));
  });
  const fo = $('form-obra');
  fo.elements.cliente_id.addEventListener('change', atualizarClienteObra);
  fo.elements.endereco.addEventListener('input', () => {
    $('usar-end-cliente').hidden = !enderecoAuto || fo.elements.endereco.value === enderecoAuto;
  });
  $('usar-end-cliente').addEventListener('click', () => {
    fo.elements.endereco.value = enderecoAuto;
    fo.elements.endereco.removeAttribute('aria-invalid');
    $('usar-end-cliente').hidden = true;
  });
  fo.querySelectorAll('[data-passo]').forEach((b) => b.addEventListener('click', () => {
    const campo = fo.elements.comodos;
    const n = Math.min(50, Math.max(0, (Number(campo.value) || 0) + Number(b.dataset.passo)));
    campo.value = n || '';
  }));
}

// Excluir cliente ou montador (aberto em edição).
// Cliente com obras não sai: o Code.gs apagaria as obras junto.
// Montador sai depois de ser tirado das obras e visitas, que ficam sem montador.
async function excluirCadastro(tipo) {
  const f = $('form-' + tipo);
  const id = f.dataset.editando;
  const item = id && porId(dados[LISTAS[tipo]], id);
  if (!item) return;
  const erro = f.querySelector('.erro-form');
  erro.textContent = '';
  const plural = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);
  let refs = [];
  let texto;
  if (tipo === 'cliente') {
    const obras = dados.obras.filter((o) => o.cliente_id === id).length;
    if (obras) {
      erro.textContent = item.nome + ' tem ' + plural(obras, 'obra', 'obras') + '. Exclua as obras antes de excluir o cliente.';
      return;
    }
    texto = item.nome + ' sai da lista de clientes. Isso não pode ser desfeito aqui.';
  } else {
    refs = ['obras', 'visitas'].flatMap((c) => (dados[c] || []).filter((x) => x.montador_id === id).map((x) => [c, x.id]));
    const obras = refs.filter((r) => r[0] === 'obras').length;
    const visitas = refs.length - obras;
    const partes = [obras && plural(obras, 'obra', 'obras'), visitas && plural(visitas, 'visita', 'visitas')].filter(Boolean);
    texto = item.nome + ' sai da lista de montadores.' +
      (partes.length ? ' ' + partes.join(' e ') + ' ficam sem montador.' : '') + ' Isso não pode ser desfeito aqui.';
  }
  if (!(await confirmar(tipo === 'cliente' ? 'Excluir cliente?' : 'Excluir montador?', texto))) return;

  const botao = f.querySelector('[data-excluir]');
  botao.disabled = true;
  botao.textContent = 'Excluindo...';
  try {
    for (const [colecao, rid] of refs) {
      await enviar('atualizar', { colecao: colecao, id: rid, campos: { montador_id: '' } });
      porId(dados[colecao], rid).montador_id = '';
    }
    await enviar('excluir', { colecao: LISTAS[tipo], id: id });
    dados[LISTAS[tipo]] = dados[LISTAS[tipo]].filter((x) => x.id !== id);
    guardarCache();
    limparForm(f);
    f.dataset.editando = '';
    avisar(tipo === 'cliente' ? 'Cliente excluído' : 'Montador excluído');
    location.hash = '#ajustes';
  } catch (err) {
    guardarCache();
    erro.textContent = 'Não foi possível excluir. ' + err.message;
  } finally {
    botao.disabled = false;
    botao.textContent = 'Excluir';
  }
}

// Listas de clientes e montadores em Ajustes (só no computador).
function renderCadastros() {
  const linha = (tipo, item, detalhe) => el('li', {}, [
    el('a', { href: '#editar/' + tipo + '/' + encodeURIComponent(item.id) }, [
      el('span', { class: 'cad-nome', texto: item.nome }),
      el('span', { class: 'cad-info', texto: detalhe.filter(Boolean).join(' · ') || 'Sem dados extras' })
    ])
  ]);
  const preencher = (ul, qtd, itens, tipo, detalhe, vazio) => {
    ul.innerHTML = '';
    $(qtd).textContent = itens.length;
    itens.slice().sort(porNome).forEach((i) => ul.append(linha(tipo, i, detalhe(i))));
    if (!itens.length) ul.append(el('li', { class: 'cad-vazio', texto: vazio }));
  };
  preencher($('lista-clientes'), 'qtd-clientes', dados.clientes, 'cliente',
    (c) => [c.cpf, c.telefone, c.cidade || c.bairro], 'Nenhum cliente cadastrado.');
  preencher($('lista-montadores'), 'qtd-montadores', dados.montadores, 'montador',
    (m) => [m.cpf, m.telefone], 'Nenhum montador cadastrado.');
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
  const v = visitaDestaque(o);
  return semAcento([c.nome, enderecoObra(o), m.nome, v && v.tipo].join(' '));
}
function semAcento(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

function obrasFiltradas(ignorarStatus) {
  const termo = semAcento(filtros.busca.trim());
  return dados.obras
    .filter((o) =>
      (ignorarStatus || !filtros.status || statusObra(o) === filtros.status) &&
      (!termo || textoBusca(o).includes(termo)))
    .sort((a, b) => String(dataReferencia(b)).localeCompare(String(dataReferencia(a))));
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
    const n = b.dataset.valor ? todas.filter((o) => statusObra(o) === b.dataset.valor).length : todas.length;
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

    const visita = visitaDestaque(o);
    const botao = el('button', {
      type: 'button',
      class: 'item-obra',
      'data-status': statusObra(o),
      'aria-current': rota.tela === 'obra' && rota.id === o.id ? 'true' : null,
      onclick: () => { location.hash = '#obra/' + encodeURIComponent(o.id); }
    }, [
      miniatura,
      el('span', { class: 'item-meio' }, [
        el('span', { class: 'item-cliente', texto: cliente ? cliente.nome : '(cliente removido)' }),
        el('span', { class: 'item-info', texto: montador ? montador.nome : 'Sem montador' }),
        visita ? el('span', { class: 'item-visita', texto: visita.tipo }) : null,
        el('span', { class: 'item-data', texto: dataRelativa(visita ? visita.data : o.data) + (visita && visita.hora ? ' às ' + visita.hora : '') + (fotos.length ? ' · ' + fotos.length + (fotos.length > 1 ? ' fotos' : ' foto') : '') })
      ]),
      el('span', { class: 'status', 'data-status': statusObra(o), texto: statusObra(o) })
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
    dados.visitas = dados.visitas.filter((v) => v.obra_id !== o.id);
    dados.pendencias = dados.pendencias.filter((x) => x.obra_id !== o.id);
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
  const endereco = enderecoObra(o);
  $('obra-endereco').textContent = endereco || '-';
  $('obra-telefone').textContent = cliente.telefone || '-';
  $('obra-montador').textContent = montador.nome || '-';
  $('obra-comodos').textContent = o.comodos || '-';
  $('obra-contrato').textContent = o.data_contrato ? formatarData(o.data_contrato) : '-';
  renderVisitas(o);
  renderPendencias(o);
  renderStatus(o);
  renderObservacoes(o);

  const tel = String(cliente.telefone || '').replace(/\D/g, '');
  $('obra-ligar').href = tel ? 'tel:' + tel : '#';
  $('obra-mapa').href = 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(endereco);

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
  const st = $('obra-status');
  const atual = statusObra(o);
  st.textContent = atual;
  st.dataset.status = atual;
  $('status-motivo').textContent = motivoStatus(o);
}

// Troca a obra na lista local pela versão devolvida pelo servidor.
function substituirObra(nova) {
  const obra = normalizar({ obras: [nova] }).obras[0];
  const i = dados.obras.findIndex((x) => x.id === obra.id);
  if (i >= 0) dados.obras[i] = obra;
  return obra;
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

// ---------- Calendário próprio ----------

const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function isoDe(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function dataDeIso(iso) {
  const [a, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  return new Date(a, m - 1, d);
}
function hojeIsoLocal() { return isoDe(new Date()); }

// "Qua, 17/12/2026"
function dataComSemana(iso) {
  if (!iso) return '';
  return DIAS_CURTOS[dataDeIso(iso).getDay()] + ', ' + formatarData(iso);
}

// Abre o calendário e devolve a data escolhida (aaaa-mm-dd), '' se limpou, ou null se cancelou.
function escolherData(atual, titulo, podeLimpar) {
  return new Promise((resolver) => {
    const caixa = $('calendario');
    const sel = atual || '';
    let mes = sel ? dataDeIso(sel) : new Date();
    mes = new Date(mes.getFullYear(), mes.getMonth(), 1);
    $('calendario-titulo').textContent = titulo || 'Escolha a data';
    $('cal-limpar').hidden = !podeLimpar;

    const desenhar = () => {
      $('cal-mes').textContent = MESES[mes.getMonth()] + ' ' + mes.getFullYear();
      const grade = $('cal-dias');
      grade.innerHTML = '';
      const inicio = new Date(mes);
      inicio.setDate(1 - mes.getDay());
      const hoje = hojeIsoLocal();
      for (let i = 0; i < 42; i++) {
        const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
        const iso = isoDe(d);
        grade.appendChild(el('button', {
          type: 'button',
          class: 'cal-dia' + (d.getMonth() !== mes.getMonth() ? ' cal-fora' : '') + (iso === hoje ? ' cal-hoje' : ''),
          'aria-pressed': String(iso === sel),
          'aria-label': dataComSemana(iso),
          texto: String(d.getDate()),
          onclick: () => fim(iso)
        }));
      }
    };
    const andar = (n) => { mes = new Date(mes.getFullYear(), mes.getMonth() + n, 1); desenhar(); };
    const tecla = (e) => { if (e.key === 'Escape') fim(null); };
    const fim = (v) => {
      caixa.hidden = true;
      $('cal-ant').onclick = $('cal-prox').onclick = $('cal-hoje').onclick = $('cal-limpar').onclick = $('cal-cancelar').onclick = caixa.onclick = null;
      document.removeEventListener('keydown', tecla);
      resolver(v);
    };
    $('cal-ant').onclick = () => andar(-1);
    $('cal-prox').onclick = () => andar(1);
    $('cal-hoje').onclick = () => fim(hojeIsoLocal());
    $('cal-limpar').onclick = () => fim('');
    $('cal-cancelar').onclick = () => fim(null);
    caixa.onclick = (e) => { if (e.target === caixa) fim(null); };
    document.addEventListener('keydown', tecla);
    desenhar();
    caixa.hidden = false;
    const marcado = caixa.querySelector('.cal-dia[aria-pressed="true"]') || caixa.querySelector('.cal-hoje');
    if (marcado) marcado.focus();
  });
}

// Troca cada <input type="date"> por um botão que abre o calendário do site.
// O valor continua no input (agora escondido), no formato aaaa-mm-dd.
function prepararCamposData(raiz) {
  raiz.querySelectorAll('input[type="date"]').forEach((input) => {
    const rotulo = input.closest('label');
    const titulo = rotulo ? rotulo.querySelector('span').textContent.replace(/\s*\*$/, '') : '';
    input.type = 'hidden';
    input.dataset.campoData = '';
    const botao = el('button', { type: 'button', class: 'campo-data' });
    input.botaoData = botao;
    input.after(botao);
    const mostrar = () => {
      botao.textContent = input.value ? dataComSemana(input.value) : 'Escolher data';
      botao.classList.toggle('campo-data-vazio', !input.value);
    };
    new MutationObserver(mostrar).observe(input, { attributes: true, attributeFilter: ['value'] });
    mostrar();
    botao.addEventListener('click', async (e) => {
      e.preventDefault();
      const v = await escolherData(input.value, titulo, !input.required);
      botao.focus();
      if (v === null) return;
      input.value = v;
      botao.removeAttribute('aria-invalid');
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    // Clicar no rótulo abre o calendário, como num campo comum.
    if (rotulo) rotulo.addEventListener('click', (e) => { if (e.target === rotulo || e.target.tagName === 'SPAN') botao.click(); });
  });
}

// Horários de 30 em 30 minutos, das 7h às 19h.
function preencherHoras(select) {
  select.appendChild(el('option', { value: '', texto: 'Sem horário' }));
  for (let h = 7; h <= 19; h++) {
    ['00', '30'].forEach((m) => {
      if (h === 19 && m === '30') return;
      const t = String(h).padStart(2, '0') + ':' + m;
      select.appendChild(el('option', { value: t, texto: t }));
    });
  }
}

// ---------- Visitas ----------

const ordemVisita = (a, b) => (a.data + (a.hora || '99:99')).localeCompare(b.data + (b.hora || '99:99'));

function visitasDaObra(obraId) {
  return dados.visitas.filter((v) => v.obra_id === obraId).sort(ordemVisita);
}

// Próxima visita ainda não feita ou, se não houver, a última.
function visitaDestaque(o) {
  const vs = visitasDaObra(o.id);
  return vs.find((v) => !v.feita) || vs[vs.length - 1] || null;
}

function dataReferencia(o) {
  const v = visitaDestaque(o);
  return v ? v.data : o.data;
}

function renderVisitas(o) {
  const vs = visitasDaObra(o.id);
  const hoje = hojeIsoLocal();
  const agendadas = vs.filter((v) => !v.feita);
  const feitas = vs.filter((v) => v.feita).reverse();
  const prox = agendadas[0];
  $('obra-data').textContent = prox
    ? dataComSemana(prox.data) + (prox.hora ? ' às ' + prox.hora : '') + ' · ' + prox.tipo
    : 'Nenhuma agendada';

  const item = (v) => {
    const d = dataDeIso(v.data);
    const m = porId(dados.montadores, v.montador_id);
    const atrasada = !v.feita && v.data < hoje;
    const info = [dataRelativa(v.data), v.hora, m ? m.nome : 'Sem montador'];
    const acoes = v.feita
      ? [el('button', { type: 'button', class: 'link-mini', onclick: () => desfazerVisita(v.id) }, ['Desfazer'])]
      : [
        el('button', { type: 'button', class: 'btn btn-mini btn-feita', onclick: () => abrirPendencias(o.id, v.id) }, ['Visita feita']),
        el('button', { type: 'button', class: 'btn-icone', 'aria-label': 'Alterar visita', title: 'Alterar', onclick: () => abrirVisita(o.id, v.id) },
          [iconeSvg('M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4')]),
        el('button', { type: 'button', class: 'btn-icone btn-icone-perigo', 'aria-label': 'Excluir visita', title: 'Excluir', onclick: () => excluirVisita(v.id) },
          [iconeSvg('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13')])
      ];
    return el('li', { class: 'visita' + (v.feita ? ' visita-feita' : '') + (atrasada ? ' visita-atrasada' : '') }, [
      el('span', { class: 'visita-dia', 'aria-hidden': 'true' }, [
        el('small', { texto: DIAS_CURTOS[d.getDay()] }),
        el('b', { texto: String(d.getDate()).padStart(2, '0') }),
        el('small', { texto: MESES[d.getMonth()].slice(0, 3) })
      ]),
      el('span', { class: 'visita-meio' }, [
        el('span', { class: 'visita-tipo', texto: v.tipo }),
        el('span', { class: 'visita-info', texto: info.filter(Boolean).join(' · ') }),
        atrasada ? el('span', { class: 'visita-alerta', texto: 'Data passou. Marque como feita ou altere a data.' }) : null,
        v.observacao ? el('span', { class: 'visita-obs', texto: v.observacao }) : null
      ]),
      el('span', { class: 'visita-acoes' }, acoes)
    ]);
  };

  const ul = $('visitas-lista');
  ul.innerHTML = '';
  agendadas.forEach((v) => ul.appendChild(item(v)));
  if (!agendadas.length) ul.appendChild(el('li', { class: 'visita-vazia', texto: 'Nenhuma visita agendada.' }));

  $('visitas-anteriores').hidden = !feitas.length;
  $('qtd-anteriores').textContent = feitas.length;
  const ula = $('visitas-lista-ant');
  ula.innerHTML = '';
  feitas.forEach((v) => ula.appendChild(item(v)));
}

// ---------- Status automático ----------

const pendenciasAbertas = (obraId) => dados.pendencias.filter((x) => x.obra_id === obraId && !x.resolvida_em);

// Status vem das visitas feitas e das pendências em aberto, nesta ordem de prioridade.
function statusObra(o) {
  const feitas = new Set(dados.visitas.filter((v) => v.obra_id === o.id && v.feita).map((v) => v.tipo));
  const abertas = pendenciasAbertas(o.id);
  const temVisita = dados.visitas.some((v) => v.obra_id === o.id);
  if (abertas.some((x) => x.fase === 'montagem')) return 'Assistência';
  if (abertas.length) return 'Obra com pendência';
  if (feitas.has('Entrega técnica')) return 'Concluída';
  if (feitas.has('Montagem dos ambientes') || feitas.has('Vistoria pós-montagem')) return 'Em montagem';
  if (feitas.has('Vistoria pré-montagem') || feitas.has('Entrega dos ambientes')) return 'Liberada';
  if (!temVisita) {
    // Obras antigas, de antes das visitas: aproveita o status que foi marcado à mão.
    const antigo = { 'Concluída': 'Concluída', 'Em montagem': 'Em montagem', 'Pendência': 'Obra com pendência' }[o.status];
    if (antigo) return antigo;
  }
  return 'Aguardando vistoria';
}

function motivoStatus(o) {
  const abertas = pendenciasAbertas(o.id);
  const st = statusObra(o);
  if (abertas.length) return abertas.length + (abertas.length > 1 ? ' pendências em aberto.' : ' pendência em aberto.');
  return {
    'Aguardando vistoria': 'Falta fazer a vistoria pré-montagem.',
    'Liberada': 'Vistoria feita, sem pendências. Pronta para entrega e montagem.',
    'Em montagem': 'Montagem iniciada. Conclui com a entrega técnica.',
    'Concluída': 'Entrega técnica feita.'
  }[st] || '';
}

// ---------- Pendências ----------

// Fase da pendência pelo andamento da obra: antes da montagem é do cliente.
function faseDaObra(obraId, visitaId) {
  const v = visitaId ? porId(dados.visitas, visitaId) : null;
  const tiposPos = ['Montagem dos ambientes', 'Vistoria pós-montagem', 'Entrega técnica'];
  if (v) return tiposPos.includes(v.tipo) ? 'montagem' : 'cliente';
  const montou = dados.visitas.some((x) => x.obra_id === obraId && x.feita && tiposPos.includes(x.tipo));
  return montou ? 'montagem' : 'cliente';
}

function renderPendencias(o) {
  const todas = dados.pendencias.filter((x) => x.obra_id === o.id);
  const abertas = todas.filter((x) => !x.resolvida_em).sort((a, b) => a.aberta_em.localeCompare(b.aberta_em));
  const resolvidas = todas.filter((x) => x.resolvida_em).sort((a, b) => b.resolvida_em.localeCompare(a.resolvida_em));
  const item = (x) => el('li', { class: 'pendencia' + (x.resolvida_em ? ' pendencia-ok' : '') }, [
    el('span', { class: 'pendencia-meio' }, [
      el('span', { class: 'pendencia-tipo' }, [x.tipo, el('small', { texto: x.fase === 'montagem' ? 'Montagem' : 'Cliente' })]),
      x.descricao ? el('span', { class: 'pendencia-desc', texto: x.descricao }) : null,
      el('span', { class: 'pendencia-data', texto: x.resolvida_em ? 'Resolvida em ' + formatarData(x.resolvida_em) : 'Desde ' + formatarData(x.aberta_em) })
    ]),
    x.resolvida_em
      ? el('button', { type: 'button', class: 'link-mini', onclick: () => resolverPendencia(x.id, '') }, ['Reabrir'])
      : el('button', { type: 'button', class: 'btn btn-sec btn-mini', onclick: () => resolverPendencia(x.id, agoraISO()) }, ['Resolvida'])
  ]);
  const ul = $('pendencias-lista');
  ul.innerHTML = '';
  abertas.forEach((x) => ul.appendChild(item(x)));
  if (!abertas.length) ul.appendChild(el('li', { class: 'visita-vazia', texto: 'Nenhuma pendência em aberto.' }));
  $('pendencias-resolvidas').hidden = !resolvidas.length;
  $('qtd-resolvidas').textContent = resolvidas.length;
  const ulr = $('pendencias-lista-ok');
  ulr.innerHTML = '';
  resolvidas.forEach((x) => ulr.appendChild(item(x)));
}

// Redesenha o que depende de visitas e pendências.
function atualizarObra(obraId) {
  if (obraAtual === obraId) {
    const o = porId(dados.obras, obraId);
    renderVisitas(o);
    renderPendencias(o);
    renderStatus(o);
  }
  atualizarPainel();
}

// Janela "Visita feita" (com visitaId) ou "Nova pendência" (sem).
function abrirPendencias(obraId, visitaId) {
  const f = $('form-pendencias');
  const v = visitaId ? porId(dados.visitas, visitaId) : null;
  const fase = faseDaObra(obraId, visitaId);
  f.reset();
  f.querySelector('.erro-form').textContent = '';
  f.dataset.obra = obraId;
  f.dataset.visita = visitaId || '';
  f.dataset.fase = fase;
  $('pend-titulo').textContent = v ? 'Visita feita' : 'Nova pendência';
  $('pend-resumo').textContent = v ? v.tipo + ' · ' + dataComSemana(v.data) : '';
  $('pend-resumo').hidden = !v;
  $('pend-pergunta').textContent = v ? 'Encontrou alguma pendência? Marque as que houver.' : 'Marque o que está pendente.';
  const box = $('pend-tipos');
  box.innerHTML = '';
  PENDENCIAS[fase].forEach((t) => box.appendChild(el('button', {
    type: 'button', 'aria-pressed': 'false', 'data-tipo': t, texto: t,
    onclick: (e) => { const b = e.currentTarget; b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true')); atualizarBotaoPend(); }
  })));
  atualizarBotaoPend();
  $('dialogo-pendencias').hidden = false;
}

function atualizarBotaoPend() {
  const f = $('form-pendencias');
  const n = f.querySelectorAll('#pend-tipos [aria-pressed="true"]').length;
  const visita = !!f.dataset.visita;
  f.querySelector('button[type="submit"]').textContent = visita
    ? (n ? 'Confirmar com ' + n + (n > 1 ? ' pendências' : ' pendência') : 'Confirmar sem pendências')
    : 'Registrar';
}

function fecharPendencias() { $('dialogo-pendencias').hidden = true; }

async function salvarPendencias(ev) {
  ev.preventDefault();
  const f = ev.target;
  const erro = f.querySelector('.erro-form');
  const obraId = f.dataset.obra;
  const visitaId = f.dataset.visita;
  const tipos = Array.from(f.querySelectorAll('#pend-tipos [aria-pressed="true"]')).map((b) => b.dataset.tipo);
  const descricao = f.elements.descricao.value.trim();
  erro.textContent = '';
  if (!visitaId && !tipos.length) { erro.textContent = 'Marque pelo menos uma pendência.'; return; }
  const botao = f.querySelector('button[type="submit"]');
  const texto = botao.textContent;
  botao.disabled = true;
  botao.textContent = 'Salvando...';
  try {
    const agora = agoraISO();
    if (visitaId) {
      const nova = await enviar('atualizar', { colecao: 'visitas', id: visitaId, campos: { feita: agora } });
      const v = normalizar({ visitas: [nova] }).visitas[0];
      dados.visitas[dados.visitas.findIndex((x) => x.id === v.id)] = v;
    }
    for (const t of tipos) {
      const p = await enviar('inserir', { colecao: 'pendencias', item: { obra_id: obraId, visita_id: visitaId, fase: f.dataset.fase, tipo: t, descricao: descricao, aberta_em: agora } });
      dados.pendencias.push(normalizar({ pendencias: [p] }).pendencias[0]);
    }
    guardarCache();
    fecharPendencias();
    avisar(visitaId ? 'Visita registrada' : 'Pendência registrada');
  } catch (err) {
    erro.textContent = 'Não foi possível salvar. ' + err.message;
  } finally {
    botao.disabled = false;
    botao.textContent = texto;
    atualizarObra(obraId);
  }
}

async function resolverPendencia(id, quando) {
  const x = porId(dados.pendencias, id);
  if (!x) return;
  const anterior = x.resolvida_em;
  x.resolvida_em = quando;
  atualizarObra(x.obra_id);
  guardarCache();
  try {
    await enviar('atualizar', { colecao: 'pendencias', id: id, campos: { resolvida_em: quando } });
    avisar(quando ? 'Pendência resolvida' : 'Pendência reaberta');
  } catch (err) {
    x.resolvida_em = anterior;
    guardarCache();
    avisar('Não foi possível salvar. ' + err.message);
  } finally {
    atualizarObra(x.obra_id);
  }
}

// Volta a visita para "agendada". As pendências registradas nela continuam.
async function desfazerVisita(id) {
  const v = porId(dados.visitas, id);
  if (!v) return;
  const ok = await confirmar('Desfazer visita feita?', v.tipo + ' volta para as visitas agendadas. As pendências registradas continuam na obra.');
  if (!ok) return;
  try {
    await enviar('atualizar', { colecao: 'visitas', id: id, campos: { feita: '' } });
    v.feita = '';
    guardarCache();
    avisar('Visita voltou para agendada');
  } catch (err) {
    avisar('Não foi possível salvar. ' + err.message);
  } finally {
    atualizarObra(v.obra_id);
  }
}

function iconeSvg(d) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', d);
  svg.appendChild(p);
  return svg;
}

// Janela de agendar ou alterar visita. Funciona no celular e no computador.
function abrirVisita(obraId, visitaId) {
  const f = $('form-visita');
  const o = porId(dados.obras, obraId);
  const v = visitaId ? porId(dados.visitas, visitaId) : null;
  f.reset();
  f.querySelectorAll('[aria-invalid]').forEach((c) => c.removeAttribute('aria-invalid'));
  f.querySelector('.erro-form').textContent = '';
  const mont = f.elements.montador_id;
  mont.length = 1;
  dados.montadores.slice().sort(porNome).forEach((m) => mont.appendChild(el('option', { value: m.id, texto: m.nome })));
  f.dataset.obra = obraId;
  f.dataset.editando = v ? v.id : '';
  $('visita-titulo').textContent = v ? 'Alterar visita' : 'Agendar visita';
  f.querySelector('button[type="submit"]').textContent = v ? 'Salvar alterações' : 'Agendar';
  const base = v || { tipo: proximoTipo(obraId), data: '', hora: '', montador_id: o ? o.montador_id : '', observacao: '' };
  f.elements.tipo.value = base.tipo;
  f.elements.data.value = base.data;
  f.elements.hora.value = base.hora;
  f.elements.montador_id.value = base.montador_id;
  f.elements.observacao.value = base.observacao;
  marcarTipo();
  $('dialogo-visita').hidden = false;
}

// Sugere o tipo seguinte ao da última visita da obra.
function proximoTipo(obraId) {
  const vs = visitasDaObra(obraId);
  if (!vs.length) return VISITAS[0];
  const i = VISITAS.indexOf(vs[vs.length - 1].tipo);
  return VISITAS[Math.min(i + 1, VISITAS.length - 1)] || VISITAS[0];
}

function marcarTipo() {
  const atual = $('form-visita').elements.tipo.value;
  document.querySelectorAll('#visita-tipos button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.tipo === atual)));
}

function fecharVisita() {
  $('dialogo-visita').hidden = true;
}

async function salvarVisita(ev) {
  ev.preventDefault();
  const f = ev.target;
  const erro = f.querySelector('.erro-form');
  erro.textContent = '';
  if (!validar(f)) { erro.textContent = 'Escolha o tipo e a data da visita.'; return; }
  const campos = {};
  ['tipo', 'data', 'hora', 'montador_id', 'observacao'].forEach((c) => { campos[c] = f.elements[c].value.trim(); });
  const editando = f.dataset.editando;
  const botao = f.querySelector('button[type="submit"]');
  const texto = botao.textContent;
  botao.disabled = true;
  botao.textContent = 'Salvando...';
  try {
    const novo = editando
      ? await enviar('atualizar', { colecao: 'visitas', id: editando, campos: campos })
      : await enviar('inserir', { colecao: 'visitas', item: Object.assign({ obra_id: f.dataset.obra }, campos) });
    const v = normalizar({ visitas: [novo] }).visitas[0];
    const i = dados.visitas.findIndex((x) => x.id === v.id);
    if (i >= 0) dados.visitas[i] = v; else dados.visitas.push(v);
    guardarCache();
    fecharVisita();
    avisar(editando ? 'Visita alterada' : 'Visita agendada');
    atualizarObra(f.dataset.obra);
  } catch (err) {
    erro.textContent = 'Não foi possível salvar. ' + err.message;
  } finally {
    botao.disabled = false;
    botao.textContent = texto;
  }
}

async function excluirVisita(id) {
  const v = porId(dados.visitas, id);
  if (!v) return;
  const ok = await confirmar('Excluir visita?', v.tipo + ' de ' + dataComSemana(v.data) + ' sai da agenda da obra.');
  if (!ok) return;
  try {
    await enviar('excluir', { colecao: 'visitas', id: id });
    dados.visitas = dados.visitas.filter((x) => x.id !== id);
    guardarCache();
    avisar('Visita excluída');
    atualizarObra(v.obra_id);
  } catch (err) {
    avisar('Não foi possível excluir. ' + err.message);
  }
}

function configurarVisitas() {
  const f = $('form-visita');
  const tipos = $('visita-tipos');
  VISITAS.forEach((t) => tipos.appendChild(el('button', {
    type: 'button', 'data-tipo': t, 'aria-pressed': 'false', texto: t,
    onclick: () => { f.elements.tipo.value = t; marcarTipo(); }
  })));
  preencherHoras(f.elements.hora);
  f.addEventListener('submit', salvarVisita);
  $('visita-cancelar').addEventListener('click', fecharVisita);
  $('dialogo-visita').addEventListener('click', (e) => { if (e.target.id === 'dialogo-visita') fecharVisita(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('calendario').hidden && !$('dialogo-visita').hidden) fecharVisita(); });
  $('btn-nova-visita').addEventListener('click', () => abrirVisita(obraAtual));
  $('form-pendencias').addEventListener('submit', salvarPendencias);
  $('pend-cancelar').addEventListener('click', fecharPendencias);
  $('dialogo-pendencias').addEventListener('click', (e) => { if (e.target.id === 'dialogo-pendencias') fecharPendencias(); });
  $('btn-nova-pendencia').addEventListener('click', () => abrirPendencias(obraAtual));
  prepararCamposData(document);
}

// ---------- Navegação ----------

// Rotas: "" lista | #ajustes | #obra/ID | #novo/(obra|cliente|montador)[/obra|/ajustes] | #editar/(cliente|montador)/ID
const ABAS = ['lista', 'ajustes'];
const TITULOS = { lista: 'Obras', obra: 'Obra', ajustes: 'Ajustes' };

function lerRota() {
  const h = location.hash;
  let m = h.match(/^#obra\/(.+)$/);
  if (m) return { tela: 'obra', id: decodeURIComponent(m[1]), voltar: '' };
  if (h === '#ajustes' || h === '#novo') return { tela: 'ajustes' };
  m = h.match(/^#novo\/(obra|cliente|montador)(?:\/(obra|ajustes))?$/);
  if (m) {
    const volta = m[1] === 'obra' ? '' : m[2] || 'ajustes';
    return { tela: 'form', tipo: m[1], volta: volta, voltar: volta === 'obra' ? '#novo/obra' : volta ? '#ajustes' : '' };
  }
  m = h.match(/^#editar\/(cliente|montador)\/(.+)$/);
  if (m) return { tela: 'form', tipo: m[1], id: decodeURIComponent(m[2]), volta: 'ajustes', voltar: '#ajustes' };
  return { tela: 'lista' };
}

// Cadastro de obras só no computador (tela larga).
const NO_COMPUTADOR = window.matchMedia('(min-width: 900px)');

// No computador, lista, obra e cadastro dividem a mesma tela (painel).
function emPainel(r) {
  return NO_COMPUTADOR.matches && (['lista', 'obra'].includes(r.tela) || (r.tela === 'form' && r.volta !== 'ajustes'));
}

function fecharForm() {
  if (lerRota().tela === 'form') location.hash = lerRota().voltar;
}

function rotear() {
  fecharFoto();
  fecharVisita();
  fecharPendencias();
  if (document.body.dataset.bloqueado) { $('titulo').textContent = 'Entrar'; return; }
  const r = lerRota();
  if (r.tela === 'form' && !NO_COMPUTADOR.matches) { location.hash = ''; return; }
  const painel = emPainel(r);
  const listaVisivel = !$('tela-lista').hidden;
  $('btn-nova-obra').hidden = painel ? r.tela === 'form' : r.tela !== 'lista';
  if (r.tela === 'form' && r.volta === 'ajustes') $('btn-nova-obra').hidden = true;
  const sobreAjustes = r.tela === 'form' && r.volta === 'ajustes';
  ['lista', 'obra', 'form', 'ajustes'].forEach((t) => { $('tela-' + t).hidden = t !== r.tela; });
  if (painel) $('tela-lista').hidden = false;
  if (sobreAjustes) $('tela-ajustes').hidden = false;
  $('painel-vazio').hidden = !painel || r.tela === 'obra';
  $('btn-voltar').hidden = painel || sobreAjustes || ABAS.includes(r.tela);
  const rotuloForm = r.tela === 'form' ? (r.id ? ROTULOS_EDITAR[r.tipo] : ROTULOS[r.tipo]) : '';
  $('titulo').textContent = painel ? TITULOS.lista : sobreAjustes ? TITULOS.ajustes : r.tela === 'form' ? rotuloForm : TITULOS[r.tela];
  if (r.tela === 'form') $('form-titulo').textContent = rotuloForm;
  const ativa = sobreAjustes ? 'ajustes' : r.tela === 'obra' || r.tela === 'form' ? 'lista' : r.tela;
  document.querySelectorAll('#barra [data-aba]').forEach((a) => {
    if (a.dataset.aba === ativa) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  if (painel) renderLista(listaVisivel ? false : undefined);
  if (r.tela === 'obra') renderObra(r.id);
  else if (r.tela === 'form') mostrarForm(r);
  else if (r.tela === 'lista' && !painel) renderLista();
  if (r.tela === 'ajustes' || sobreAjustes) {
    renderCadastros();
    $('ajustes-origem').textContent = modoDemo()
      ? 'Modo demonstração: dados de exemplo.'
      : dados.obras.length + ' obras, ' + dados.clientes.length + ' clientes e ' + dados.montadores.length + ' montadores carregados do Drive.';
  }
  if (painel) { if (r.tela === 'obra') $('tela-obra').scrollTop = 0; }
  else if (!sobreAjustes) window.scrollTo(0, 0);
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
  configurarVisitas();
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
