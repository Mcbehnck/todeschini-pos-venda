/**
 * Pós-venda de montagens: back-end em Google Apps Script.
 *
 * Tudo fica no Google Drive, numa pasta só (padrão "Pós-venda"):
 *   obras.json                          clientes, montadores, obras e fotos
 *   Cliente (C1) / O3 - 2026-12-05 / Cozinha / foto.jpg
 *
 * Este script é só a ponte entre o site e o Drive. As operações são genéricas
 * (listar, inserir, atualizar, excluir, enviarFoto): campos novos no site não
 * exigem mudar este arquivo.
 *
 * Acesso: toda requisição precisa da chave guardada na propriedade do script
 * CHAVE_ACESSO (Configurações do projeto > Propriedades do script). É a senha
 * que cada pessoa digita no app. Sem a propriedade, nada é liberado.
 */

const NOME_PASTA_RAIZ = 'Pós-venda';
const NOME_ARQUIVO_DADOS = 'obras.json';

/** Prefixo do id gerado em cada coleção. Coleções novas usam a primeira letra. */
const PREFIXOS = { clientes: 'C', montadores: 'M', obras: 'O', fotos: 'F' };

// ---------- Web App ----------

/** GET ?acao=listar -> { ok: true, dados: { clientes, montadores, obras, fotos } } */
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (!chaveValida(p.chave)) return erroChave();
    const acao = p.acao || 'listar';
    if (acao === 'listar') return json({ ok: true, dados: lerDados() });
    return json({ ok: false, erro: 'Ação desconhecida: ' + acao });
  } catch (err) {
    return json({ ok: false, erro: String(err && err.message || err) });
  }
}

/**
 * POST com corpo JSON (Content-Type text/plain, para evitar o preflight de CORS):
 *   { acao: 'inserir',    dados: { colecao, item } }
 *   { acao: 'atualizar',  dados: { colecao, id, campos, acrescentar } }
 *       acrescentar: { campo: 'linha' } junta a linha ao fim do campo (histórico).
 *   { acao: 'excluir',    dados: { colecao, id } }  também apaga o que aponta para o id
 *   { acao: 'enviarFoto', dados: { obra_id, base64, legenda, comodo } }  uma foto por chamada
 * Resposta: { ok: true, item: {...} } ou { ok: false, erro }.
 */
function doPost(e) {
  try {
    let corpo;
    try {
      corpo = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    } catch (errJson) {
      return json({ ok: false, erro: 'Requisição inválida: o corpo precisa ser JSON.' });
    }
    if (!chaveValida(corpo.chave)) return erroChave();
    const acoes = { inserir: inserir, atualizar: atualizar, excluir: excluir, enviarFoto: enviarFoto };
    const fn = acoes[corpo.acao];
    if (!fn) return json({ ok: false, erro: 'Ação desconhecida: ' + corpo.acao });
    return json({ ok: true, item: fn(corpo.dados || {}) });
  } catch (err) {
    return json({ ok: false, erro: String(err && err.message || err) });
  }
}

// ---------- Operações ----------

function inserir(d) {
  const colecao = nomeColecao(d.colecao);
  const campos = limparCampos(d.item);
  return alterarDados(function (dados) {
    const lista = dados[colecao] = dados[colecao] || [];
    const item = Object.assign({ id: proximoId(lista, PREFIXOS[colecao] || colecao[0].toUpperCase()) }, campos);
    lista.push(item);
    return item;
  });
}

function atualizar(d) {
  const colecao = nomeColecao(d.colecao);
  const id = obrigatorio(d.id, 'id');
  const campos = limparCampos(d.campos);
  const acrescentar = limparCampos(d.acrescentar);
  return alterarDados(function (dados) {
    const item = (dados[colecao] || []).find((i) => i.id === id);
    if (!item) throw new Error('Não encontrado: ' + id);
    Object.assign(item, campos);
    Object.keys(acrescentar).forEach((c) => {
      item[c] = (item[c] ? item[c] + '\n' : '') + acrescentar[c];
    });
    return item;
  });
}

/**
 * Apaga o item e, em cascata, tudo que aponta para ele (ex.: obra -> fotos).
 * Os arquivos no Drive ficam onde estão.
 */
function excluir(d) {
  const colecao = nomeColecao(d.colecao);
  const id = obrigatorio(d.id, 'id');
  return alterarDados(function (dados) {
    if (!(dados[colecao] || []).some((i) => i.id === id)) throw new Error('Não encontrado: ' + id);
    const apagar = [id];
    let removidos = 0;
    while (apagar.length) {
      const alvo = apagar.shift();
      Object.keys(dados).forEach((c) => {
        dados[c] = dados[c].filter((i) => {
          const aponta = i.id === alvo || Object.keys(i).some((k) => /_id$/.test(k) && i[k] === alvo);
          if (aponta && i.id !== alvo) { apagar.push(i.id); removidos++; }
          return !aponta;
        });
      });
    }
    return { id: id, removidos: removidos };
  });
}

function enviarFoto(d) {
  const obraId = obrigatorio(d.obra_id, 'Obra');
  const comodo = obrigatorio(d.comodo, 'Cômodo');
  const base64 = obrigatorio(d.base64, 'Arquivo de imagem').replace(/^data:image\/\w+;base64,/, '');
  const dados = lerDados();
  const obra = dados.obras.find((o) => o.id === obraId);
  if (!obra) throw new Error('Obra não encontrada: ' + obraId);
  const cliente = dados.clientes.find((c) => c.id === obra.cliente_id) || { id: obra.cliente_id, nome: 'Sem cliente' };

  // Upload fora da trava, para uma foto grande não segurar os outros envios.
  const agora = new Date();
  const fuso = Session.getScriptTimeZone();
  const nome = comodo + ' ' + Utilities.formatDate(agora, fuso, 'yyyy-MM-dd HH-mm-ss') + ' ' +
    Math.random().toString(36).slice(2, 5) + '.jpg';
  const blob = Utilities.newBlob(Utilities.base64Decode(base64), 'image/jpeg', limparNome(nome));
  const arquivo = pastaDoComodo(cliente, obra, comodo).createFile(blob);
  const legenda = texto(d.legenda);
  if (legenda) arquivo.setDescription(legenda);
  try {
    // Link público de leitura para a miniatura aparecer no app.
    arquivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (err) {
    // Contas Workspace podem bloquear link público; a foto fica salva mesmo assim.
  }

  return inserir({
    colecao: 'fotos',
    item: {
      obra_id: obraId,
      comodo: comodo,
      url_drive: 'https://drive.google.com/file/d/' + arquivo.getId() + '/view',
      data_hora: Utilities.formatDate(agora, fuso, "yyyy-MM-dd'T'HH:mm:ss"),
      legenda: legenda
    }
  });
}

// ---------- Arquivo de dados ----------

function vazio() {
  return { clientes: [], montadores: [], obras: [], fotos: [] };
}

function arquivoDados() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('DADOS_ID');
  if (id) {
    try { return DriveApp.getFileById(id); } catch (err) { /* arquivo apagado: procura ou cria */ }
  }
  const raiz = pastaRaiz();
  const it = raiz.getFilesByName(NOME_ARQUIVO_DADOS);
  const arq = it.hasNext() ? it.next()
    : raiz.createFile(NOME_ARQUIVO_DADOS, JSON.stringify(vazio(), null, 1), 'application/json');
  props.setProperty('DADOS_ID', arq.getId());
  return arq;
}

/**
 * Lê o obras.json. Uma cópia fica no cache do script por até 10 min, o que
 * evita abrir o arquivo no Drive a cada chamada. Toda gravação atualiza a cópia.
 * Se editar o obras.json à mão, rode limparCache() para o site ver na hora.
 */
function lerDados() {
  let txt = CacheService.getScriptCache().get(CHAVE_CACHE);
  if (txt === null) {
    txt = arquivoDados().getBlob().getDataAsString('UTF-8');
    guardarNoCache(txt);
  }
  return Object.assign(vazio(), txt.trim() ? JSON.parse(txt) : {});
}

const CHAVE_CACHE = 'obras_json';

function guardarNoCache(txt) {
  // O cache aceita até 100 KB por item; acima disso, lê sempre do Drive.
  if (txt.length < 95000) CacheService.getScriptCache().put(CHAVE_CACHE, txt, 600);
  else CacheService.getScriptCache().remove(CHAVE_CACHE);
}

function limparCache() {
  CacheService.getScriptCache().remove(CHAVE_CACHE);
}

/** Lê, aplica a mudança e grava, com trava para dois envios não se atropelarem. */
function alterarDados(mudanca) {
  const trava = LockService.getScriptLock();
  trava.waitLock(20000);
  try {
    const dados = lerDados();
    const resultado = mudanca(dados);
    const txt = JSON.stringify(dados, null, 1);
    arquivoDados().setContent(txt);
    guardarNoCache(txt);
    return resultado;
  } finally {
    trava.releaseLock();
  }
}

function proximoId(lista, prefixo) {
  const maior = lista.reduce((m, i) => {
    const n = String(i.id).match(/(\d+)$/);
    return n ? Math.max(m, Number(n[1])) : m;
  }, 0);
  return prefixo + (maior + 1);
}

function nomeColecao(c) {
  const nome = texto(c);
  if (!/^[a-z_]+$/.test(nome)) throw new Error('Coleção inválida: ' + nome);
  return nome;
}

/** Só valores simples, como texto. O id nunca vem do site. */
function limparCampos(obj) {
  const saida = {};
  Object.keys(obj || {}).forEach((k) => {
    if (k === 'id' || !/^[a-z_]+$/.test(k)) return;
    saida[k] = texto(obj[k]);
  });
  return saida;
}

function obrigatorio(v, rotulo) {
  const t = texto(v);
  if (!t) throw new Error(rotulo + ' é obrigatório.');
  return t;
}

function texto(v) {
  return v === null || v === undefined ? '' : String(v).trim();
}

// ---------- Drive ----------

/** Pasta raiz. O id fica salvo nas propriedades do script (PASTA_FOTOS_ID, mantém a pasta antiga). */
function pastaRaiz() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PASTA_FOTOS_ID');
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (err) { /* pasta apagada: cria outra */ }
  }
  const existentes = DriveApp.getFoldersByName(NOME_PASTA_RAIZ);
  const pasta = existentes.hasNext() ? existentes.next() : DriveApp.createFolder(NOME_PASTA_RAIZ);
  props.setProperty('PASTA_FOTOS_ID', pasta.getId());
  return pasta;
}

function subpasta(mae, nome) {
  const it = mae.getFoldersByName(nome);
  return it.hasNext() ? it.next() : mae.createFolder(nome);
}

function limparNome(t) {
  return String(t).replace(/[\/\\]/g, '-').trim();
}

/** Raiz > "Ana Souza (C1)" > "O3 - 2026-12-05" */
function pastaDaObra(cliente, obra) {
  const pastaCliente = subpasta(pastaRaiz(), limparNome(cliente.nome + ' (' + cliente.id + ')'));
  return subpasta(pastaCliente, limparNome(obra.id + (obra.data ? ' - ' + obra.data : '')));
}

/** Pasta do cômodo, com o id guardado em cache por 6 h para não procurar pasta por pasta. */
function pastaDoComodo(cliente, obra, comodo) {
  const cache = CacheService.getScriptCache();
  const chave = 'pasta_' + Utilities.base64EncodeWebSafe(cliente.id + '/' + obra.id + '/' + comodo);
  const id = cache.get(chave);
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (err) { /* pasta apagada: procura de novo */ }
  }
  const pasta = subpasta(pastaDaObra(cliente, obra), limparNome(comodo));
  cache.put(chave, pasta.getId(), 21600);
  return pasta;
}

// ---------- Acesso ----------

function chaveValida(chave) {
  const certa = PropertiesService.getScriptProperties().getProperty('CHAVE_ACESSO');
  return Boolean(certa) && String(chave || '') === certa;
}

function erroChave() {
  const configurada = PropertiesService.getScriptProperties().getProperty('CHAVE_ACESSO');
  return json({
    ok: false,
    codigo: 'chave',
    erro: configurada
      ? 'Chave de acesso inválida.'
      : 'Chave de acesso não configurada no Apps Script (propriedade CHAVE_ACESSO).'
  });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---------- Configuração (rodar manualmente no editor) ----------

/** Rode uma vez: autoriza o Drive, cria a pasta e o obras.json, e mostra os links no registro. */
function configurarDrive() {
  Logger.log('Pasta: ' + pastaRaiz().getUrl());
  Logger.log('Dados: ' + arquivoDados().getUrl());
}

/**
 * Rode uma vez para trazer os dados da planilha antiga para o obras.json.
 * Usa a planilha à qual o script está vinculado (ou a da propriedade PLANILHA_ID).
 * Só roda com o obras.json vazio, para não duplicar nada. A planilha não é alterada.
 */
function migrarDaPlanilha() {
  const idPlanilha = PropertiesService.getScriptProperties().getProperty('PLANILHA_ID');
  const ss = idPlanilha ? SpreadsheetApp.openById(idPlanilha) : SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Planilha não encontrada. Defina a propriedade PLANILHA_ID.');
  const fuso = Session.getScriptTimeZone();

  const lerAba = (nome) => {
    const aba = ss.getSheetByName(nome);
    if (!aba) return [];
    const valores = aba.getDataRange().getValues();
    if (valores.length < 2) return [];
    const cab = valores[0].map((c) => String(c).trim().toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '_'));
    return valores.slice(1).filter((l) => String(l[0]).trim() !== '').map((l) => {
      const o = {};
      cab.forEach((c, i) => {
        if (!c) return;
        const v = l[i];
        o[c] = v instanceof Date
          ? Utilities.formatDate(v, fuso, c === 'data' ? 'yyyy-MM-dd' : "yyyy-MM-dd'T'HH:mm:ss")
          : texto(v);
      });
      return o;
    });
  };

  const total = alterarDados(function (dados) {
    const ja = Object.keys(dados).some((c) => dados[c].length);
    if (ja) throw new Error('O obras.json já tem dados. Migração cancelada para não duplicar.');
    dados.clientes = lerAba('Clientes');
    dados.montadores = lerAba('Montadores');
    dados.obras = lerAba('Obras');
    dados.fotos = lerAba('Fotos').map((f) => Object.assign({ comodo: '' }, f));
    return Object.keys(dados).map((c) => c + ': ' + dados[c].length).join(', ');
  });
  Logger.log('Migrado: ' + total);
}

/** Preenche o obras.json vazio com dados de exemplo para demonstração. */
function popularExemplo() {
  alterarDados(function (dados) {
    if (Object.keys(dados).some((c) => dados[c].length)) throw new Error('O obras.json já tem dados.');
    dados.clientes = [
      { id: 'C1', nome: 'Ana Souza', endereco: 'Rua das Flores, 120 - Centro', telefone: '(51) 99999-1001' },
      { id: 'C2', nome: 'Bruno Lima', endereco: 'Av. Brasil, 845 - Apto 302', telefone: '(51) 99999-1002' }
    ];
    dados.montadores = [{ id: 'M1', nome: 'João Pereira' }, { id: 'M2', nome: 'Marcos Silva' }];
    dados.obras = [
      { id: 'O1', cliente_id: 'C1', montador_id: 'M1', data: '2026-12-10', status: 'Agendada', observacao: 'Cozinha completa.' },
      { id: 'O2', cliente_id: 'C2', montador_id: 'M2', data: '2026-12-08', status: 'Em montagem', observacao: 'Dormitório casal e closet.' }
    ];
  });
}
