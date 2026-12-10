/**
 * Recebe os cadastros do teste de nível, grava na aba "Cadastros" desta planilha
 * e envia o lead para o funil do CRM do Le Cabinet (função elementor-leads do Supabase).
 *
 * Instalação: Extensões → Apps Script → colar este arquivo → Implantar →
 * Nova implantação → App da Web (Executar como: Eu · Quem pode acessar: Qualquer pessoa).
 * A URL que termina em /exec vai em LEADS_ENDPOINT no index.html.
 *
 * CRM: em Configurações do projeto → Propriedades do script, crie CRM_WEBHOOK_TOKEN
 * com o mesmo token configurado no Supabase. O token nunca fica neste arquivo.
 * Sem o token, a planilha continua funcionando e a coluna CRM mostra "sem token".
 */
const CRM_WEBHOOK_URL = "https://aqgpwuihtdxtbewfozsr.supabase.co/functions/v1/elementor-leads";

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
  ["pagina", "Página"],
  ["crm", "CRM"]
];

function aba_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let aba = ss.getSheetByName("Cadastros");
  if (!aba) {
    aba = ss.getSheets()[0];
    aba.setName("Cadastros");
  }
  // Escreve (ou completa) o cabeçalho quando a planilha está vazia ou ganhou coluna nova.
  if (aba.getLastRow() === 0 || aba.getLastColumn() < COLUNAS.length) {
    aba.getRange(1, 1, 1, COLUNAS.length).setValues([COLUNAS.map(c => c[1])])
      .setFontWeight("bold").setBackground("#1D2044").setFontColor("#FFFFFF");
    aba.setFrozenRows(1);
  }
  return aba;
}

// Envia o lead ao CRM. Nunca lança erro: devolve um texto curto para a coluna CRM.
function enviarCrm_(p, zap) {
  const token = PropertiesService.getScriptProperties().getProperty("CRM_WEBHOOK_TOKEN");
  if (!token) return "sem token";
  const detalhes = [
    "Teste de nível (landing): " + (p.nivel || "?") + ", " + (p.acertos || "0") + " de 7 acertos",
    p.experiencia && "Já estudou: " + p.experiencia,
    p.motivo && "Motivo: " + p.motivo,
    p.periodo && "Período: " + p.periodo,
    p.interesse && "Interesse nas turmas: " + p.interesse,
    p.utm_source && "Origem: " + [p.utm_source, p.utm_medium, p.utm_campaign].filter(Boolean).join(" / ")
  ].filter(Boolean).join("\n");
  try {
    const r = UrlFetchApp.fetch(CRM_WEBHOOK_URL, {
      method: "post",
      contentType: "application/json",
      headers: { "x-crm-token": token },
      payload: JSON.stringify({
        nome: String(p.nome || "").slice(0, 200),
        whatsapp: zap ? "55" + zap : "",
        email: String(p.email || "").slice(0, 320),
        nivel: String(p.nivel || "").slice(0, 50),
        objetivo: detalhes.slice(0, 4000)
      }),
      muteHttpExceptions: true
    });
    const code = r.getResponseCode();
    return code === 201 || code === 200 ? "ok" : "erro " + code;
  } catch (err) {
    return ("erro de conexão: " + (err && err.message)).slice(0, 200);
  }
}

// Diagnóstico: rode pelo editor. Envia um lead SEM nome, que o CRM recusa (não cria nada).
// Resultado esperado no registro de execução: "erro 400" (token aceito, conexão ok).
function testarCrm() {
  Logger.log(enviarCrm_({ nome: "" }, ""));
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  const zap = String(p.whatsapp || "").replace(/\D/g, "");
  p.link_whatsapp = zap ? "https://wa.me/55" + zap : "";

  // 1) Planilha primeiro: o cadastro fica salvo mesmo se o CRM estiver fora do ar.
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  let aba, linha;
  try {
    aba = aba_();
    p.crm = "enviando";
    aba.appendRow(COLUNAS.map(([chave]) => {
      const v = p[chave] == null ? "" : String(p[chave]);
      // "'" evita que o Sheets transforme telefone em número ou texto em fórmula
      return chave === "whatsapp" || /^[=+\-@]/.test(v) ? "'" + v : v;
    }));
    linha = aba.getLastRow();
  } finally {
    lock.releaseLock();
  }

  // 2) CRM depois, registrando o resultado na coluna CRM da mesma linha.
  aba.getRange(linha, COLUNAS.length).setValue(enviarCrm_(p, zap));
  return ContentService.createTextOutput("ok");
}

// Abrir a URL /exec no navegador mostra "ok": serve para conferir se está no ar.
function doGet() {
  aba_();
  return ContentService.createTextOutput("ok");
}

// Rode uma vez pelo editor para o Google pedir a permissão de chamar o CRM.
function autorizar() {
  UrlFetchApp.fetch("https://aqgpwuihtdxtbewfozsr.supabase.co/functions/v1/elementor-leads", { method: "post", muteHttpExceptions: true });
  Logger.log("Permissão ok");
}
