/**
 * Recebe as respostas do teste de nível e grava numa planilha Google.
 *
 * Como instalar (5 minutos):
 * 1. Crie uma planilha no Google Sheets (ex.: "Leads · Teste de nível").
 * 2. Menu Extensões → Apps Script. Apague o que estiver lá e cole este arquivo.
 * 3. Salve. Clique em Implantar → Nova implantação → tipo "App da Web".
 *    - Executar como: Eu
 *    - Quem pode acessar: Qualquer pessoa
 * 4. Autorize, copie a URL que termina em /exec e cole em LEADS_ENDPOINT no index.html.
 *
 * A primeira linha da aba "Leads" vira o cabeçalho automaticamente.
 */
const COLUNAS = [
  "data", "nome", "whatsapp", "email", "nivel", "acertos", "experiencia",
  "motivo", "periodo", "interesse", "autorizacao", "respostas",
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "pagina"
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const aba = ss.getSheetByName("Leads") || ss.insertSheet("Leads");
    if (aba.getLastRow() === 0) {
      aba.appendRow(COLUNAS);
      aba.setFrozenRows(1);
    }
    const p = (e && e.parameter) || {};
    // O "'" na frente evita que o Sheets transforme telefone em número/fórmula
    aba.appendRow(COLUNAS.map(c => {
      const v = p[c] == null ? "" : String(p[c]);
      return /^[=+\-@]/.test(v) || c === "whatsapp" ? "'" + v : v;
    }));
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}
