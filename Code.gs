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
 * Etapa 2: leitura (doGet). Gravação (doPost) chega na etapa 3.
 */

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
    const acao = (e && e.parameter && e.parameter.acao) || 'listar';
    if (acao === 'listar') {
      return json({ ok: true, dados: listarTudo() });
    }
    return json({ ok: false, erro: 'Ação desconhecida: ' + acao });
  } catch (err) {
    return json({ ok: false, erro: String(err && err.message || err) });
  }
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
function lerAba(nome) {
  const aba = planilha().getSheetByName(nome);
  if (!aba) throw new Error('Aba "' + nome + '" não encontrada. Rode configurarPlanilha().');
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
