/**
 * Recebe os cadastros do teste de nível e grava na aba "Cadastros" desta planilha.
 *
 * Instalação: Extensões → Apps Script → colar este arquivo → Implantar →
 * Nova implantação → App da Web (Executar como: Eu · Quem pode acessar: Qualquer pessoa).
 * A URL que termina em /exec vai em LEADS_ENDPOINT no index.html.
 */
const COLUNAS = [
  ["data", "Data"],
  ["nome", "Nome"],
  ["whatsapp", "WhatsApp"],
  ["link_whatsapp", "Chamar no WhatsApp"],
  ["email", "E-mail"],
  ["nivel", "Nível"],
  ["acertos", "Acertos"],
  ["interesse", "Interesse nas turmas"],
  ["periodo", "Período"],
  ["motivo", "Motivo"],
  ["experiencia", "Já estudou?"],
  ["autorizacao", "Autorização"],
  ["respostas", "Respostas"],
  ["utm_source", "utm_source"],
  ["utm_medium", "utm_medium"],
  ["utm_campaign", "utm_campaign"],
  ["utm_content", "utm_content"],
  ["utm_term", "utm_term"],
  ["pagina", "Página"]
];

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let aba = ss.getSheetByName("Cadastros");
  if (!aba) {
    aba = ss.getSheets()[0];
    aba.setName("Cadastros");
  }
  if (aba.getLastRow() === 0) {
    aba.appendRow(COLUNAS.map(c => c[1]));
    aba.setFrozenRows(1);
    aba.getRange(1, 1, 1, COLUNAS.length).setFontWeight("bold").setBackground("#1D2044").setFontColor("#FFFFFF");
  }
  return aba;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const zap = String(p.whatsapp || "").replace(/\D/g, "");
    p.link_whatsapp = zap ? "https://wa.me/55" + zap : "";
    aba_().appendRow(COLUNAS.map(([chave]) => {
      const v = p[chave] == null ? "" : String(p[chave]);
      // "'" evita que o Sheets transforme telefone em número ou texto em fórmula
      return chave === "whatsapp" || /^[=+\-@]/.test(v) ? "'" + v : v;
    }));
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}

// Abrir a URL /exec no navegador mostra "ok": serve para conferir se está no ar.
function doGet() {
  aba_();
  return ContentService.createTextOutput("ok");
}
