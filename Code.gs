/**
 * Pós-venda de montagens: back-end em Google Apps Script.
 *
 * Este script fica vinculado à Planilha Google (Extensões > Apps Script).
 * Abas usadas, com cabeçalho na linha 1:
 *   Clientes:   id, nome, endereco, telefone
 *   Montadores: id, nome
 *   Obras:      id, cliente_id, montador_id, data, status, observacao
 *   Fotos:      id, obra_id, url_drive, data_hora, legenda
 *
 * Leitura: doGet. Gravação: doPost (corpo JSON enviado como text/plain).
 * Fotos: Google Drive, pasta raiz "Pós-venda - Fotos" > Cliente > Obra.
 *
 * Acesso: toda requisição precisa da chave guardada na propriedade do script
 * CHAVE_ACESSO (Configurações do projeto > Propriedades do script). É a senha
 * que cada pessoa digita no app. Sem a propriedade, nada é liberado.
 */

const NOME_PASTA_RAIZ = 'Pós-venda - Fotos';

const ABAS = {
  Clientes: ['id', 'nome', 'endereco', 'telefone'],
  Montadores: ['id', 'nome'],
  Obras: ['id', 'cliente_id', 'montador_id', 'data', 'status', 'observacao'],
  Fotos: ['id', 'obra_id', 'url_drive', 'data_hora', 'legenda']
};

const STATUS_VALIDOS = ['Agendada', 'Em montagem', 'Pendência', 'Concluída'];

// ---------- Web App ----------

/**
 * GET ?acao=listar  -> { ok: true, dados: { clientes, montadores, obras, fotos } }
 */
function doGet(e) {
  try {
    const p = (e && e.parameter) || {};
    if (!chaveValida(p.chave)) return erroChave();
    const acao = (e && e.parameter && e.parameter.acao) || 'listar';
    if (acao === 'listar') {
      return json({ ok: true, dados: listarTudo() });
    }
    return json({ ok: false, erro: 'Ação desconhecida: ' + acao });
  } catch (err) {
    return json({ ok: false, erro: String(err && err.message || err) });
  }
}

/**
 * POST com corpo JSON (Content-Type text/plain, para evitar o preflight de CORS):
 *   { acao: 'criarCliente',  dados: { nome, endereco, telefone } }
 *   { acao: 'criarMontador', dados: { nome } }
 *   { acao: 'criarObra',     dados: { cliente_id, montador_id, data, status, observacao } }
 *   { acao: 'enviarFoto',    dados: { obra_id, base64, legenda } }   (uma foto por chamada)
 *   { acao: 'atualizarStatus',    dados: { obra_id, status } }
 *   { acao: 'adicionarObservacao', dados: { obra_id, texto } }  (acrescenta com data e hora)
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
    const acoes = {
      criarCliente: criarCliente,
      criarMontador: criarMontador,
      criarObra: criarObra,
      enviarFoto: enviarFoto,
      atualizarStatus: atualizarStatus,
      adicionarObservacao: adicionarObservacao,
      excluirObra: excluirObra
    };
    if (!chaveValida(corpo.chave)) return erroChave();
    const fn = acoes[corpo.acao];
    if (!fn) return json({ ok: false, erro: 'Ação desconhecida: ' + corpo.acao });

    // A foto trava só na hora de gravar a linha, para o upload no Drive não segurar os outros envios.
    if (corpo.acao === 'enviarFoto') return json({ ok: true, item: fn(corpo.dados || {}) });

    // Trava para dois envios simultâneos não gerarem o mesmo id.
    const trava = LockService.getScriptLock();
    trava.waitLock(20000);
    try {
      return json({ ok: true, item: fn(corpo.dados || {}) });
    } finally {
      trava.releaseLock();
    }
  } catch (err) {
    return json({ ok: false, erro: String(err && err.message || err) });
  }
}

function criarCliente(d) {
  const nome = obrigatorio(d.nome, 'Nome do cliente');
  return inserir('Clientes', 'C', {
    nome: nome,
    endereco: texto(d.endereco),
    telefone: texto(d.telefone)
  });
}

function criarMontador(d) {
  return inserir('Montadores', 'M', { nome: obrigatorio(d.nome, 'Nome do montador') });
}

function criarObra(d) {
  const clienteId = obrigatorio(d.cliente_id, 'Cliente');
  const montadorId = texto(d.montador_id);
  if (!existeId('Clientes', clienteId)) throw new Error('Cliente não encontrado: ' + clienteId);
  if (montadorId && !existeId('Montadores', montadorId)) throw new Error('Montador não encontrado: ' + montadorId);

  const data = obrigatorio(d.data, 'Data');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) throw new Error('Data inválida (use aaaa-mm-dd): ' + data);

  const status = texto(d.status) || 'Agendada';
  if (STATUS_VALIDOS.indexOf(status) < 0) throw new Error('Status inválido: ' + status);

  return inserir('Obras', 'O', {
    cliente_id: clienteId,
    montador_id: montadorId,
    data: data,
    status: status,
    observacao: texto(d.observacao)
  });
}

function enviarFoto(d) {
  const obraId = obrigatorio(d.obra_id, 'Obra');
  const base64 = obrigatorio(d.base64, 'Arquivo de imagem').replace(/^data:image\/\w+;base64,/, '');
  const obra = lerAba('Obras').find((o) => o.id === obraId);
  if (!obra) throw new Error('Obra não encontrada: ' + obraId);
  const cliente = lerAba('Clientes').find((c) => c.id === obra.cliente_id) || { id: obra.cliente_id, nome: 'Sem cliente' };

  const agora = new Date();
  const fuso = Session.getScriptTimeZone();
  const carimbo = Utilities.formatDate(agora, fuso, 'yyyy-MM-dd_HH-mm-ss');
  const nomeArquivo = obraId + '_' + carimbo + '_' + Math.random().toString(36).slice(2, 6) + '.jpg';

  const blob = Utilities.newBlob(Utilities.base64Decode(base64), 'image/jpeg', nomeArquivo);
  const pasta = pastaDaObra(cliente, obra);
  const arquivo = pasta.createFile(blob);
  const legenda = texto(d.legenda);
  if (legenda) arquivo.setDescription(legenda);
  try {
    // Link público de leitura para a miniatura aparecer no app.
    arquivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (err) {
    // Contas Workspace podem bloquear link público; a foto fica salva mesmo assim.
  }

  const trava = LockService.getScriptLock();
  trava.waitLock(20000);
  try {
    const item = inserir('Fotos', 'F', {
      obra_id: obraId,
      url_drive: 'https://drive.google.com/file/d/' + arquivo.getId() + '/view',
      data_hora: agora,
      legenda: legenda
    });
    item.data_hora = Utilities.formatDate(agora, fuso, "yyyy-MM-dd'T'HH:mm:ss");
    return item;
  } finally {
    trava.releaseLock();
  }
}

// ---------- Drive ----------

/** Pasta raiz das fotos. O id fica salvo nas propriedades do script. */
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

/** Raiz > "Ana Souza (C1)" > "O3 - 2026-12-05" */
function pastaDaObra(cliente, obra) {
  const limpar = (t) => String(t).replace(/[\/\\]/g, '-').trim();
  const pastaCliente = subpasta(pastaRaiz(), limpar(cliente.nome + ' (' + cliente.id + ')'));
  return subpasta(pastaCliente, limpar(obra.id + (obra.data ? ' - ' + obra.data : '')));
}

// ---------- Gravação ----------

/** Acrescenta uma linha na aba, gerando o id (prefixo + próximo número). */
function inserir(nomeAba, prefixo, campos) {
  const aba = obterAba(nomeAba);
  const cabecalho = aba.getRange(1, 1, 1, aba.getLastColumn()).getValues()[0].map(normalizarCabecalho);
  const item = Object.assign({ id: proximoId(aba, prefixo) }, campos);

  const linha = cabecalho.map((c) => (item[c] === undefined ? '' : item[c]));
  aba.appendRow(linha);

  // Data como texto ISO na célula vira data na planilha; texto longo de telefone fica como texto.
  const colTel = cabecalho.indexOf('telefone');
  if (colTel >= 0) aba.getRange(aba.getLastRow(), colTel + 1).setNumberFormat('@').setValue(item.telefone || '');
  return item;
}

function proximoId(aba, prefixo) {
  const n = aba.getLastRow();
  let maior = 0;
  if (n > 1) {
    aba.getRange(2, 1, n - 1, 1).getValues().forEach((l) => {
      const m = String(l[0]).match(/(\d+)$/);
      if (m) maior = Math.max(maior, Number(m[1]));
    });
  }
  return prefixo + (maior + 1);
}

function atualizarStatus(d) {
  const obraId = obrigatorio(d.obra_id, 'Obra');
  const status = obrigatorio(d.status, 'Status');
  if (STATUS_VALIDOS.indexOf(status) < 0) throw new Error('Status inválido: ' + status);
  return atualizarObra(obraId, function () { return { status: status }; });
}

/** Acrescenta uma linha "[dd/mm/aaaa hh:mm] texto" ao fim da observação da obra. */
function adicionarObservacao(d) {
  const obraId = obrigatorio(d.obra_id, 'Obra');
  const nova = obrigatorio(d.texto, 'Observação').replace(/\s*\n\s*/g, ' ');
  const carimbo = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
  return atualizarObra(obraId, function (atual) {
    const anterior = texto(atual.observacao);
    return { observacao: (anterior ? anterior + '\n' : '') + '[' + carimbo + '] ' + nova };
  });
}

/**
 * Apaga a linha da obra na aba Obras e as linhas das fotos dela na aba Fotos.
 * Os arquivos no Drive ficam onde estão.
 */
function excluirObra(d) {
  const obraId = obrigatorio(d.obra_id, 'Obra');
  const abaObras = obterAba('Obras');
  const obras = abaObras.getDataRange().getValues();
  const i = obras.findIndex((l, n) => n > 0 && String(l[0]).trim() === obraId);
  if (i < 0) throw new Error('Obra não encontrada: ' + obraId);
  abaObras.deleteRow(i + 1);

  const abaFotos = obterAba('Fotos');
  const fotos = abaFotos.getDataRange().getValues();
  const col = fotos[0].map(normalizarCabecalho).indexOf('obra_id');
  let removidas = 0;
  if (col >= 0) {
    // De baixo para cima, para os índices não mudarem durante a exclusão.
    for (let n = fotos.length - 1; n > 0; n--) {
      if (String(fotos[n][col]).trim() === obraId) { abaFotos.deleteRow(n + 1); removidas++; }
    }
  }
  return { id: obraId, fotos_removidas: removidas };
}

/** Encontra a obra pelo id, aplica as mudanças e devolve a obra atualizada. */
function atualizarObra(obraId, mudancas) {
  const aba = obterAba('Obras');
  const valores = aba.getDataRange().getValues();
  const cabecalho = valores[0].map(normalizarCabecalho);
  const i = valores.findIndex((l, n) => n > 0 && String(l[0]).trim() === obraId);
  if (i < 0) throw new Error('Obra não encontrada: ' + obraId);

  const fuso = Session.getScriptTimeZone();
  const atual = {};
  cabecalho.forEach((c, j) => { if (c) atual[c] = formatarValor(c, valores[i][j], fuso); });

  const novo = mudancas(atual);
  Object.keys(novo).forEach((campo) => {
    const j = cabecalho.indexOf(campo);
    if (j < 0) throw new Error('Coluna "' + campo + '" não encontrada na aba Obras.');
    aba.getRange(i + 1, j + 1).setValue(novo[campo]);
    atual[campo] = novo[campo];
  });
  return atual;
}

function existeId(nomeAba, id) {
  const aba = obterAba(nomeAba);
  const n = aba.getLastRow();
  if (n < 2) return false;
  return aba.getRange(2, 1, n - 1, 1).getValues().some((l) => String(l[0]).trim() === String(id));
}

function obrigatorio(v, rotulo) {
  const t = texto(v);
  if (!t) throw new Error(rotulo + ' é obrigatório.');
  return t;
}

function texto(v) {
  return v === null || v === undefined ? '' : String(v).trim();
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

function listarTudo() {
  return {
    clientes: lerAba('Clientes'),
    montadores: lerAba('Montadores'),
    obras: lerAba('Obras'),
    fotos: lerAba('Fotos')
  };
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ---------- Planilha ----------

function planilha() {
  return SpreadsheetApp.getActiveSpreadsheet();
}

/** Lê uma aba e devolve uma lista de objetos usando o cabeçalho da linha 1. */
function obterAba(nome) {
  const aba = planilha().getSheetByName(nome);
  if (!aba) throw new Error('Aba "' + nome + '" não encontrada. Rode configurarPlanilha().');
  return aba;
}

function lerAba(nome) {
  const aba = obterAba(nome);
  const valores = aba.getDataRange().getValues();
  if (valores.length < 2) return [];

  const cabecalho = valores[0].map((c) => normalizarCabecalho(c));
  const fuso = Session.getScriptTimeZone();

  return valores.slice(1)
    .filter((linha) => String(linha[0]).trim() !== '') // ignora linhas sem id
    .map((linha) => {
      const obj = {};
      cabecalho.forEach((chave, i) => {
        if (!chave) return;
        obj[chave] = formatarValor(chave, linha[i], fuso);
      });
      return obj;
    });
}

/** "Observação" -> "observacao", "Data Hora" -> "data_hora". */
function normalizarCabecalho(c) {
  return String(c).trim().toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/\s+/g, '_');
}

function formatarValor(chave, valor, fuso) {
  if (valor instanceof Date) {
    return chave === 'data'
      ? Utilities.formatDate(valor, fuso, 'yyyy-MM-dd')
      : Utilities.formatDate(valor, fuso, "yyyy-MM-dd'T'HH:mm:ss");
  }
  return valor === null || valor === undefined ? '' : String(valor).trim();
}

// ---------- Configuração (rodar manualmente no editor) ----------

/** Cria as abas que faltarem, com o cabeçalho. Não apaga nada. */
function configurarPlanilha() {
  const ss = planilha();
  Object.keys(ABAS).forEach((nome) => {
    let aba = ss.getSheetByName(nome);
    if (!aba) aba = ss.insertSheet(nome);
    if (aba.getLastRow() === 0) {
      aba.getRange(1, 1, 1, ABAS[nome].length).setValues([ABAS[nome]]).setFontWeight('bold');
      aba.setFrozenRows(1);
    }
  });

  // Lista suspensa de status na coluna "status" da aba Obras.
  const obras = ss.getSheetByName('Obras');
  const col = ABAS.Obras.indexOf('status') + 1;
  const regra = SpreadsheetApp.newDataValidation().requireValueInList(STATUS_VALIDOS, true).build();
  obras.getRange(2, col, obras.getMaxRows() - 1, 1).setDataValidation(regra);

  // Já pede a autorização do Drive e cria a pasta das fotos.
  configurarDrive();
}

/** Rode uma vez no editor para autorizar o acesso ao Drive e criar a pasta das fotos. */
function configurarDrive() {
  const pasta = pastaRaiz();
  Logger.log('Pasta das fotos: ' + pasta.getUrl());
}

/** Preenche as abas vazias com dados de exemplo para a demonstração. */
function popularExemplo() {
  configurarPlanilha();
  const ss = planilha();
  const exemplo = {
    Clientes: [
      ['C1', 'Ana Souza', 'Rua das Flores, 120 - Centro', '(51) 99999-1001'],
      ['C2', 'Bruno Lima', 'Av. Brasil, 845 - Apto 302', '(51) 99999-1002'],
      ['C3', 'Carla Mendes', 'Rua Ipiranga, 56 - Jardim', '(51) 99999-1003'],
      ['C4', 'Diego Ramos', 'Rua XV de Novembro, 1500', '(51) 99999-1004'],
      ['C5', 'Elisa Costa', 'Av. Independência, 77 - Casa 2', '(51) 99999-1005']
    ],
    Montadores: [
      ['M1', 'João Pereira'],
      ['M2', 'Marcos Silva'],
      ['M3', 'Rafael Oliveira']
    ],
    Obras: [
      ['O1', 'C1', 'M1', '2026-12-10', 'Agendada', 'Cozinha completa. Cliente pediu chegada após as 9h.'],
      ['O2', 'C2', 'M2', '2026-12-08', 'Em montagem', 'Dormitório casal e closet. Segundo dia de montagem.'],
      ['O3', 'C3', 'M1', '2026-12-05', 'Pendência', 'Porta do armário aéreo veio com avaria. Aguardando peça de reposição.'],
      ['O4', 'C4', 'M3', '2026-12-02', 'Concluída', 'Home office montado. Cliente aprovou.'],
      ['O5', 'C5', 'M2', '2026-12-12', 'Agendada', 'Banheiro social e lavanderia.']
    ]
  };
  Object.keys(exemplo).forEach((nome) => {
    const aba = ss.getSheetByName(nome);
    if (aba.getLastRow() > 1) return; // já tem dados: não mexe
    const linhas = exemplo[nome];
    aba.getRange(2, 1, linhas.length, linhas[0].length).setValues(linhas);
  });
}
