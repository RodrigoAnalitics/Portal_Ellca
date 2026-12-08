/**
 * ============================================================================
 * SCRIPT PRINCIPAL DO PORTAL (portal-clone.js)
 * ============================================================================
 * DEPENDE DE: `js/portal-config.js` carregado antes no HTML.
 *
 * ÍNDICE DAS SEÇÕES:
 *   1. Carregamento da configuração da página atual
 *   2. Estado global da interface e helpers de DOM/rotas
 *   3. Mapa de ícones SVG nativos (offline/fallback)
 *   4. Ícones externos Lucide CDN com cache no localStorage
 *   5. Identificação do usuário logado, avatar e botão de suporte
 *   6. Menu suspenso mobile
 *   7. Histórico de navegação entre abas, botão Voltar e Sair
 *   8. Saudação dinâmica, relógio ao vivo e clima local (Open-Meteo)
 *   9. Favoritos, filtros por categoria, busca e regras do carrossel
 *  10. Renderização dos cards e eventos (Event Delegation + Tilt 3D)
 *  11. Gaveta lateral (Drawer) de detalhes do card
 *  12. Controles de navegação (Setas, Touch Swipe, Teclado, AutoPlay e Modos)
 *  13. Inicialização geral do portal
 * ============================================================================
 */
(function iniciarPortalClone() {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. CARREGAMENTO DA CONFIGURAÇÃO DA PÁGINA ATUAL
  // --------------------------------------------------------------------------
  const PORTAL_CFG = window.ELLCA_PORTAL_CONFIG;
  if (!PORTAL_CFG) {
    console.error("ELLCA_PORTAL_CONFIG não encontrado. Inclua 'portal-config.js' antes deste script.");
    return;
  }

  const PAGINAS_CONFIG = PORTAL_CFG.PAGINAS_CONFIG;
  const PAGINA_KEY = PORTAL_CFG.detectarPaginaAtual();
  const CFG_PAGINA = PAGINAS_CONFIG[PAGINA_KEY] || PAGINAS_CONFIG.home;

  // Lista pronta de cards apenas da página que está aberta agora
  const MODULOS_ATUAIS = PORTAL_CFG.montarListaCardsDaPagina(PAGINA_KEY);
  const MODULOS_POR_KEY = new Map(MODULOS_ATUAIS.map(m => [m.key, m]));
  const TOTAL_CARDS_PAGINA = MODULOS_ATUAIS.length;

  // --------------------------------------------------------------------------
  // 2. ESTADO GLOBAL DA INTERFACE E HELPERS DE DOM / ROTAS
  // --------------------------------------------------------------------------
  let modoVisualizacao = "carrossel"; // Modos possíveis: "carrossel" | "3d" | "grade"
  let categoriaAtiva = "TODOS";
  let somenteFavoritos = false;
  let indiceCarrossel = 0;
  let autoPlayAtivo = true;
  let mouseSobreCarrossel = false;
  let timerCarrossel = null;
  let itemAtualDrawer = null;
  let assinaturaDomAtual = "";
  let saindoParaIndex = false;
  let duracaoVoltaCacheSeg = 3.2;
  const pilhaHistoricoAbas = [`${PAGINA_KEY}.html`];

  // Lista branca de páginas internas reconhecidas pelo portal
  const ROTAS_PORTAL = new Set([
    "index.html",
    "home.html",
    "dashboard.html",
    "planilha.html",
    "supervisao.html",
    "supervisor.html",
    "gerencia.html",
    "organograma.html",
    "login.html",
    "programacao.html",
    "producao.html",
    "estrutura.html",
    "inspecoes.html",
    "faturamento.html",
    "medicao.html",
    "instalacao.html"
  ]);

  let modoIconeAtivo = "nativo"; // Alterna para "site" quando os SVGs do Lucide carregam
  const cacheIconesSite = {};
  let siteCdnDisponivel = null;

  // Atalhos seguros para manipular elementos HTML sem quebrar caso algum ID não exista na página
  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, valor) {
    const el = byId(id);
    if (el) el.textContent = String(valor ?? "");
  }

  function setHtml(id, html) {
    const el = byId(id);
    if (el) el.innerHTML = String(html ?? "");
  }

  // Protege textos dinâmicos contra quebra de HTML / XSS
  function escaparHtml(texto) {
    return String(texto || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Evita disparos excessivos durante digitação na busca ou redimensionamento de tela
  function debounce(fn, delay = 140) {
    let t = null;
    return (...args) => {
      clearTimeout(t);
      t = setTimeout(() => fn(...args), delay);
    };
  }

  function obterNomeArquivoRota(url, fallback = "home.html") {
    const arquivo = String(url || "")
      .split("/")
      .pop()
      .split("?")[0]
      .split("#")[0]
      .trim()
      .toLowerCase();
    return ROTAS_PORTAL.has(arquivo) ? arquivo : fallback;
  }

  // Calcula quantos "../" são necessários para voltar até a raiz do projeto
  function resolverCaminhoRelativoParaRaiz(nomeArquivo) {
    const pathname = String(window.location.pathname || "/");
    const partes = pathname.split("/").filter(Boolean);
    const ultimo = partes[partes.length - 1] || "";
    const diretorios = /\.[a-z0-9]+$/i.test(ultimo) ? partes.slice(0, -1) : partes;
    const idxPasta = diretorios.map(d => d.toLowerCase()).lastIndexOf(PAGINA_KEY);
    if (idxPasta !== -1) {
      const profundidade = diretorios.length - idxPasta;
      return "../".repeat(profundidade) + nomeArquivo;
    }
    return "../" + nomeArquivo;
  }

  // Converte nomes simples (ex: "dashboard.html") no caminho relativo correto entre pastas
  function resolverCaminhoPaginaPortal(url) {
    const raw = String(url || "").trim();
    if (!raw || raw === "#") return "";
    if (/^(https?:\/\/|mailto:|tel:|\.\.\/|\.\/|\/)/i.test(raw)) return raw;

    const arquivo = obterNomeArquivoRota(raw, "");
    if (!arquivo) return raw;
    if (arquivo === "index.html" || arquivo === "login.html") {
      return resolverCaminhoRelativoParaRaiz(arquivo);
    }
    if (arquivo === `${PAGINA_KEY}.html`) {
      return `${PAGINA_KEY}.html`;
    }
    const mapaPastas = {
      "home.html": "../home/home.html",
      "dashboard.html": "../dashboard/dashboard.html",
      "planilha.html": "../planilha/planilha.html",
      "supervisao.html": "../supervisao/supervisao.html",
      "supervisor.html": "../supervisao/supervisao.html",
      "gerencia.html": "../gerencia/gerencia.html",
      "organograma.html": "../organograma/organograma.html"
    };
    return mapaPastas[arquivo] || raw;
  }

  // Limpa os dados de sessão ao clicar em "SAIR" e redireciona para o login (index.html)
  function voltarParaIndexSemLoop() {
    if (saindoParaIndex) return;
    saindoParaIndex = true;

    if (timerCarrossel) {
      clearInterval(timerCarrossel);
      timerCarrossel = null;
    }

    try {
      sessionStorage.removeItem("ellca_auth");
      sessionStorage.removeItem("ellca_user_name");
      sessionStorage.removeItem("ellca_user_setores");
      sessionStorage.removeItem("ellca_navbar_permitido");
      sessionStorage.removeItem("ellca_cards_permitidos");
      sessionStorage.removeItem("ellca_tab_history");
      localStorage.removeItem("ellca_user_name");
    } catch {}

    window.location.replace(resolverCaminhoRelativoParaRaiz("index.html"));
  }

  // --------------------------------------------------------------------------
  // 3. MAPA DE ÍCONES SVG NATIVOS (FUNCIONA MESMO SEM INTERNET)
  // --------------------------------------------------------------------------
  const SVG_MAP = {
    info: '<svg class="ico-svg" viewBox="0 0 24 24"><circle class="ico-fill-soft" cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="9.5"/><path d="M12 16.2v-4.6"/><circle cx="12" cy="8.2" r="1.15" fill="currentColor" stroke="none"/></svg>',
    star: '<svg class="ico-svg" viewBox="0 0 24 24"><polygon points="12 2.4 15.05 8.58 21.85 9.56 16.92 14.36 18.08 21.14 12 17.94 5.92 21.14 7.08 14.36 2.15 9.56 8.95 8.58 12 2.4"/></svg>',
    starFilled: '<svg class="ico-svg" viewBox="0 0 24 24"><polygon class="ico-fill-med" points="12 2.4 15.05 8.58 21.85 9.56 16.92 14.36 18.08 21.14 12 17.94 5.92 21.14 7.08 14.36 2.15 9.56 8.95 8.58 12 2.4"/><polygon points="12 2.4 15.05 8.58 21.85 9.56 16.92 14.36 18.08 21.14 12 17.94 5.92 21.14 7.08 14.36 2.15 9.56 8.95 8.58 12 2.4"/></svg>',
    pin: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M20.5 10c0 6.8-8.5 12.2-8.5 12.2S3.5 16.8 3.5 10a8.5 8.5 0 0 1 17 0z"/><path d="M20.5 10c0 6.8-8.5 12.2-8.5 12.2S3.5 16.8 3.5 10a8.5 8.5 0 0 1 17 0z"/><circle cx="12" cy="10" r="2.8"/></svg>',
    sun: '<svg class="ico-svg" viewBox="0 0 24 24"><circle class="ico-fill-med" cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="4.6"/><path d="M12 2v2.2M12 19.8V22M4.93 4.93l1.55 1.55M17.52 17.52l1.55 1.55M2 12h2.2M19.8 12H22M4.93 19.07l1.55-1.55M17.52 6.48l1.55-1.55"/></svg>',
    moon: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M20.5 13.2A8.8 8.8 0 1 1 10.8 3.5a7 7 0 0 0 9.7 9.7z"/><path d="M20.5 13.2A8.8 8.8 0 1 1 10.8 3.5a7 7 0 0 0 9.7 9.7z"/></svg>',
    cloudSun: '<svg class="ico-svg" viewBox="0 0 24 24"><circle class="ico-fill-med" cx="15.2" cy="8.2" r="3.4"/><path d="M12 2.2v1.8M20.2 8.2H22M18.6 3.6l-1.2 1.2"/><path class="ico-fill-soft" d="M14.5 19.5H7.2a4.8 4.8 0 1 1 4.7-5.8h1.1a3.25 3.25 0 0 1 1.5 5.8z"/><path d="M15.8 11.8a3.8 3.8 0 0 0-5.4-3.2"/><path d="M14.5 19.5H7.2a4.8 4.8 0 1 1 4.7-5.8h1.1a3.25 3.25 0 0 1 1.5 5.8z"/></svg>',
    cloud: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M17.5 19H9a6.8 6.8 0 1 1 6.5-8.8h2a4.4 4.4 0 1 1 0 8.8Z"/><path d="M17.5 19H9a6.8 6.8 0 1 1 6.5-8.8h2a4.4 4.4 0 1 1 0 8.8Z"/></svg>',
    rain: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M4.5 14.2A6.6 6.6 0 1 1 15.4 8h1.9a4.2 4.2 0 0 1 2.2 7.8"/><path d="M4.5 14.2A6.6 6.6 0 1 1 15.4 8h1.9a4.2 4.2 0 0 1 2.2 7.8"/><path d="M8.2 15.5v4.5M12 16.5v5M15.8 15.5v4.5"/></svg>',
    bolt: '<svg class="ico-svg" viewBox="0 0 24 24"><polygon class="ico-fill-med" points="13 2.2 3.5 13.8 11.8 13.8 11 21.8 20.5 10.2 12.2 10.2 13 2.2"/><polygon points="13 2.2 3.5 13.8 11.8 13.8 11 21.8 20.5 10.2 12.2 10.2 13 2.2"/></svg>',
    checkCircle: '<svg class="ico-svg" viewBox="0 0 24 24"><circle class="ico-fill-soft" cx="12" cy="12" r="9.5"/><path d="M21.5 11.2V12a9.5 9.5 0 1 1-5.6-8.7"/><polyline points="21.5 4.5 12 14 9 11"/></svg>',
    check: '<svg class="ico-svg" viewBox="0 0 24 24"><polyline points="20.2 6.5 9.6 17.2 4.2 11.8"/></svg>',
    rocket: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="m12 15-3-3a21 21 0 0 1 2-3.8A12.5 12.5 0 0 1 21.5 2.5c0 2.6-.75 7.2-5.7 10.5a21 21 0 0 1-3.8 2z"/><path d="M4.8 16.2c-1.4 1.2-1.8 4.6-1.8 4.6s3.4-.4 4.6-1.8c.65-.8.65-2-.08-2.72a2.05 2.05 0 0 0-2.72-.08z"/><path d="m12 15-3-3a21 21 0 0 1 2-3.8A12.5 12.5 0 0 1 21.5 2.5c0 2.6-.75 7.2-5.7 10.5a21 21 0 0 1-3.8 2z"/><circle cx="15.8" cy="8.2" r="1.4"/><path d="M9 12H4.5s.5-2.8 1.9-3.8c1.5-1 4.6 0 4.6 0"/><path d="M12 15v4.5s2.8-.5 3.8-1.9c1-1.5 0-4.6 0-4.6"/></svg>',
    arrowLeft: '<svg class="ico-svg" viewBox="0 0 24 24"><line x1="19.5" y1="12" x2="4.8" y2="12"/><polyline points="11.5 18.8 4.8 12 11.5 5.2"/></svg>',
    layers: '<svg class="ico-svg" viewBox="0 0 24 24"><polygon class="ico-fill-med" points="12 2.5 2.5 7.5 12 12.5 21.5 7.5 12 2.5"/><polygon points="12 2.5 2.5 7.5 12 12.5 21.5 7.5 12 2.5"/><polyline points="2.5 16.8 12 21.5 21.5 16.8"/><polyline points="2.5 12.2 12 17 21.5 12.2"/></svg>',
    pie: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M21 15.8A9.5 9.5 0 1 1 8.2 3"/><path class="ico-fill-med" d="M21.5 12A9.5 9.5 0 0 0 12 2.5V12z"/><path d="M21 15.8A9.5 9.5 0 1 1 8.2 3"/><path d="M21.5 12A9.5 9.5 0 0 0 12 2.5V12z"/></svg>',
    chart: '<svg class="ico-svg" viewBox="0 0 24 24"><rect class="ico-fill-soft" x="4.5" y="13.5" width="3" height="6.5" rx="0.8"/><rect class="ico-fill-med" x="10.5" y="4.5" width="3" height="15.5" rx="0.8"/><rect class="ico-fill-soft" x="16.5" y="10" width="3" height="10" rx="0.8"/><path d="M3 20h18"/><rect x="4.5" y="13.5" width="3" height="6.5" rx="0.8"/><rect x="10.5" y="4.5" width="3" height="15.5" rx="0.8"/><rect x="16.5" y="10" width="3" height="10" rx="0.8"/></svg>',
    trendUp: '<svg class="ico-svg" viewBox="0 0 24 24"><polyline points="21.5 7 13.5 15 8.5 10 2.5 16"/><polyline points="15.5 7 21.5 7 21.5 13"/></svg>',
    calendar: '<svg class="ico-svg" viewBox="0 0 24 24"><rect class="ico-fill-soft" x="3.2" y="4.2" width="17.6" height="16.8" rx="2.4"/><path class="ico-fill-med" d="M3.2 6.6A2.4 2.4 0 0 1 5.6 4.2h12.8a2.4 2.4 0 0 1 2.4 2.4V10H3.2z"/><rect x="3.2" y="4.2" width="17.6" height="16.8" rx="2.4"/><line x1="16" y1="2.2" x2="16" y2="6.2"/><line x1="8" y1="2.2" x2="8" y2="6.2"/><line x1="3.2" y1="10" x2="20.8" y2="10"/></svg>',
    database: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M3.5 5.2v13.6c0 1.65 3.8 3 8.5 3s8.5-1.35 8.5-3V5.2"/><ellipse class="ico-fill-med" cx="12" cy="5.2" rx="8.5" ry="3"/><ellipse cx="12" cy="5.2" rx="8.5" ry="3"/><path d="M20.5 12c0 1.65-3.8 3-8.5 3s-8.5-1.35-8.5-3"/><path d="M3.5 5.2v13.6c0 1.65 3.8 3 8.5 3s8.5-1.35 8.5-3V5.2"/></svg>',
    sheet: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M14.2 2.5H6.2a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11.6a2 2 0 0 0 2-2V8z"/><path class="ico-fill-med" d="M14.2 2.5V8h5.6z"/><path d="M14.2 2.5H6.2a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11.6a2 2 0 0 0 2-2V8z"/><polyline points="14.2 2.5 14.2 8 19.8 8"/><line x1="8" y1="12.5" x2="16" y2="12.5"/><line x1="8" y1="16.5" x2="16" y2="16.5"/><line x1="12" y1="12.5" x2="12" y2="18.5"/></svg>',
    crown: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-med" d="m2.5 4.8 2.8 11.4h13.4l2.8-11.4-5.7 6.5L12 4.8l-3.8 6.5-5.7-6.5z"/><path d="m2.5 4.8 2.8 11.4h13.4l2.8-11.4-5.7 6.5L12 4.8l-3.8 6.5-5.7-6.5z"/><line x1="5" y1="19.8" x2="19" y2="19.8"/></svg>',
    shield: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M12 21.8s7.8-3.9 7.8-9.8V5.2L12 2.4 4.2 5.2V12c0 5.9 7.8 9.8 7.8 9.8z"/><path d="M12 21.8s7.8-3.9 7.8-9.8V5.2L12 2.4 4.2 5.2V12c0 5.9 7.8 9.8 7.8 9.8z"/></svg>',
    shieldUser: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M12 21.8s7.8-3.9 7.8-9.8V5.2L12 2.4 4.2 5.2V12c0 5.9 7.8 9.8 7.8 9.8z"/><path d="M12 21.8s7.8-3.9 7.8-9.8V5.2L12 2.4 4.2 5.2V12c0 5.9 7.8 9.8 7.8 9.8z"/><polyline points="9 12.2 11.1 14.3 15.2 10.1"/></svg>',
    users: '<svg class="ico-svg" viewBox="0 0 24 24"><circle class="ico-fill-med" cx="9.2" cy="7.5" r="3.6"/><path class="ico-fill-soft" d="M16.5 20.5v-1.8a3.8 3.8 0 0 0-3.8-3.8H5.8A3.8 3.8 0 0 0 2 18.7v1.8"/><path d="M16.5 20.5v-1.8a3.8 3.8 0 0 0-3.8-3.8H5.8A3.8 3.8 0 0 0 2 18.7v1.8"/><circle cx="9.2" cy="7.5" r="3.6"/><path d="M22 20.5v-1.8a3.6 3.6 0 0 0-2.7-3.5"/><path d="M15.8 3.9a3.6 3.6 0 0 1 0 7.2"/></svg>',
    userCheck: '<svg class="ico-svg" viewBox="0 0 24 24"><circle class="ico-fill-med" cx="8.8" cy="7.5" r="3.6"/><path class="ico-fill-soft" d="M15.5 20.5v-1.8a3.8 3.8 0 0 0-3.8-3.8H5.8A3.8 3.8 0 0 0 2 18.7v1.8"/><path d="M15.5 20.5v-1.8a3.8 3.8 0 0 0-3.8-3.8H5.8A3.8 3.8 0 0 0 2 18.7v1.8"/><circle cx="8.8" cy="7.5" r="3.6"/><polyline points="17 11.2 19.2 13.4 22.8 9.4"/></svg>',
    idBadge: '<svg class="ico-svg" viewBox="0 0 24 24"><rect class="ico-fill-soft" x="4.2" y="2.4" width="15.6" height="19.2" rx="2.2"/><rect x="4.2" y="2.4" width="15.6" height="19.2" rx="2.2"/><circle class="ico-fill-med" cx="12" cy="9.2" r="2.4"/><circle cx="12" cy="9.2" r="2.4"/><path d="M8 16.5c0-1.8 1.8-3 4-3s4 1.2 4 3"/></svg>',
    clipboardCheck: '<svg class="ico-svg" viewBox="0 0 24 24"><rect class="ico-fill-soft" x="4.2" y="4.2" width="15.6" height="17.4" rx="2.2"/><path d="M16 4.2h1.8a2 2 0 0 1 2 2v13.6a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2V6.2a2 2 0 0 1 2-2H8"/><rect class="ico-fill-med" x="8" y="2.2" width="8" height="4" rx="1.1"/><rect x="8" y="2.2" width="8" height="4" rx="1.1"/><polyline points="9 14 11.2 16.2 15.2 12"/></svg>',
    home: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="m3 9.5 9-7 9 7V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="m3 9.5 9-7 9 7V20a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9.2 22 9.2 12.5 14.8 12.5 14.8 22"/></svg>',
    sitemap: '<svg class="ico-svg" viewBox="0 0 24 24"><rect class="ico-fill-med" x="9" y="2.4" width="6" height="4.8" rx="1.2"/><rect class="ico-fill-soft" x="2.4" y="16.8" width="6" height="4.8" rx="1.2"/><rect class="ico-fill-soft" x="15.6" y="16.8" width="6" height="4.8" rx="1.2"/><rect x="9" y="2.4" width="6" height="4.8" rx="1.2"/><rect x="2.4" y="16.8" width="6" height="4.8" rx="1.2"/><rect x="15.6" y="16.8" width="6" height="4.8" rx="1.2"/><path d="M12 7.2v4.8M5.4 16.8V12h13.2v4.8"/></svg>',
    sliders: '<svg class="ico-svg" viewBox="0 0 24 24"><line x1="4.5" y1="21" x2="4.5" y2="14"/><line x1="4.5" y1="10" x2="4.5" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="19.5" y1="21" x2="19.5" y2="16"/><line x1="19.5" y1="12" x2="19.5" y2="3"/><circle class="ico-fill-med" cx="4.5" cy="12" r="2.2"/><circle cx="4.5" cy="12" r="2.2"/><circle class="ico-fill-med" cx="12" cy="10" r="2.2"/><circle cx="12" cy="10" r="2.2"/><circle class="ico-fill-med" cx="19.5" cy="14" r="2.2"/><circle cx="19.5" cy="14" r="2.2"/></svg>',
    cube: '<svg class="ico-svg" viewBox="0 0 24 24"><polygon class="ico-fill-med" points="12 2.5 20.5 7.4 12 12.2 3.5 7.4 12 2.5"/><path class="ico-fill-soft" d="M3.5 7.4 12 12.2v9.4l-8.5-4.9z"/><path d="M20.8 16V8a2 2 0 0 0-1-1.73l-6.8-3.9a2 2 0 0 0-2 0l-6.8 3.9A2 2 0 0 0 3.2 8v8a2 2 0 0 0 1 1.73l6.8 3.9a2 2 0 0 0 2 0l6.8-3.9a2 2 0 0 0 1-1.73z"/><polyline points="3.5 7.1 12 12 20.5 7.1"/><line x1="12" y1="21.8" x2="12" y2="12"/></svg>',
    grid: '<svg class="ico-svg" viewBox="0 0 24 24"><rect class="ico-fill-soft" x="3.2" y="3.2" width="7" height="7" rx="1.4"/><rect class="ico-fill-med" x="13.8" y="3.2" width="7" height="7" rx="1.4"/><rect class="ico-fill-soft" x="13.8" y="13.8" width="7" height="7" rx="1.4"/><rect class="ico-fill-med" x="3.2" y="13.8" width="7" height="7" rx="1.4"/><rect x="3.2" y="3.2" width="7" height="7" rx="1.4"/><rect x="13.8" y="3.2" width="7" height="7" rx="1.4"/><rect x="13.8" y="13.8" width="7" height="7" rx="1.4"/><rect x="3.2" y="13.8" width="7" height="7" rx="1.4"/></svg>',
    pause: '<svg class="ico-svg" viewBox="0 0 24 24"><rect class="ico-fill-med" x="5.8" y="4" width="4.4" height="16" rx="1.2"/><rect class="ico-fill-med" x="13.8" y="4" width="4.4" height="16" rx="1.2"/><rect x="5.8" y="4" width="4.4" height="16" rx="1.2"/><rect x="13.8" y="4" width="4.4" height="16" rx="1.2"/></svg>',
    play: '<svg class="ico-svg" viewBox="0 0 24 24"><polygon class="ico-fill-med" points="6 3.6 19.8 12 6 20.4 6 3.6"/><polygon points="6 3.6 19.8 12 6 20.4 6 3.6"/></svg>',
    eyeOff: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M17.9 17.9A10 10 0 0 1 12 20c-6.8 0-10.5-8-10.5-8a18 18 0 0 1 4.9-5.8M9.9 4.3A9 9 0 0 1 12 4c6.8 0 10.5 8 10.5 8a18 18 0 0 1-2.1 3.1m-6.6-1a3 3 0 1 1-4.2-4.2"/><line x1="2.5" y1="2.5" x2="21.5" y2="21.5"/></svg>',
    menu: '<svg class="ico-svg" viewBox="0 0 24 24"><line x1="3.5" y1="6.5" x2="20.5" y2="6.5"/><line x1="3.5" y1="12" x2="20.5" y2="12"/><line x1="3.5" y1="17.5" x2="20.5" y2="17.5"/></svg>',
    search: '<svg class="ico-svg search-ico" viewBox="0 0 24 24"><circle class="ico-fill-soft" cx="11" cy="11" r="7.5"/><circle cx="11" cy="11" r="7.5"/><line x1="20.8" y1="20.8" x2="16.4" y2="16.4"/></svg>',
    chevronLeft: '<svg class="ico-svg" viewBox="0 0 24 24"><polyline points="14.8 18.2 8.8 12 14.8 5.8"/></svg>',
    chevronRight: '<svg class="ico-svg" viewBox="0 0 24 24"><polyline points="9.2 18.2 15.2 12 9.2 5.8"/></svg>',
    keyboard: '<svg class="ico-svg" viewBox="0 0 24 24"><rect class="ico-fill-soft" x="2.2" y="4.5" width="19.6" height="15" rx="2.4"/><rect x="2.2" y="4.5" width="19.6" height="15" rx="2.4"/><path d="M6.2 8.5h.01M10 8.5h.01M14 8.5h.01M17.8 8.5h.01M7.5 12h.01M11.2 12h.01M15 12h.01M18.2 12h.01M7.5 15.8h9"/></svg>',
    close: '<svg class="ico-svg" viewBox="0 0 24 24"><line x1="17.5" y1="6.5" x2="6.5" y2="17.5"/><line x1="6.5" y1="6.5" x2="17.5" y2="17.5"/></svg>',
    headset: '<svg class="ico-svg" viewBox="0 0 24 24"><path d="M3.2 17.5v-5.5a8.8 8.8 0 0 1 17.6 0v5.5"/><rect class="ico-fill-med" x="17.2" y="13.5" width="3.6" height="6.8" rx="1.5"/><rect class="ico-fill-med" x="3.2" y="13.5" width="3.6" height="6.8" rx="1.5"/><rect x="17.2" y="13.5" width="3.6" height="6.8" rx="1.5"/><rect x="3.2" y="13.5" width="3.6" height="6.8" rx="1.5"/></svg>',
    logout: '<svg class="ico-svg" viewBox="0 0 24 24"><path class="ico-fill-soft" d="M9.5 21H5.2a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4.3"/><path d="M9.5 21H5.2a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4.3"/><polyline points="16.2 16.8 21 12 16.2 7.2"/><line x1="21" y1="12" x2="9.5" y2="12"/></svg>'
  };

  // --------------------------------------------------------------------------
  // 4. ÍCONES EXTERNOS (LUCIDE CDN) COM CACHE NO LOCALSTORAGE
  // --------------------------------------------------------------------------
  const SITE_ICON_CDN = "https://unpkg.com/lucide-static@0.469.0/icons/";
  const LUCIDE_CACHE_KEY = "ellca_lucide_svg_cache_v1";
  const LUCIDE_NAME_MAP = {
    info: "info", star: "star", starFilled: "star", pin: "map-pin",
    sun: "sun", moon: "moon", cloudSun: "cloud-sun", cloud: "cloud",
    rain: "cloud-rain", bolt: "zap", checkCircle: "circle-check", check: "check",
    rocket: "rocket", arrowLeft: "arrow-left", layers: "layers",
    pie: "chart-pie", chart: "bar-chart-3", trendUp: "trending-up", calendar: "calendar",
    database: "database", sheet: "file-spreadsheet", crown: "crown", shield: "shield",
    shieldUser: "shield-check", users: "users", userCheck: "user-check", idBadge: "contact",
    clipboardCheck: "clipboard-check", home: "home", sitemap: "network",
    sliders: "sliders-horizontal", cube: "box", grid: "layout-grid",
    pause: "pause", play: "play", eyeOff: "eye-off", menu: "menu",
    search: "search", chevronLeft: "chevron-left", chevronRight: "chevron-right",
    keyboard: "keyboard", close: "x", headset: "headphones", logout: "log-out"
  };

  // Retorna o SVG do cache do Lucide (se disponível) ou o SVG nativo
  function svg(name) {
    if (modoIconeAtivo === "site" && siteCdnDisponivel === true && cacheIconesSite[name]) {
      return cacheIconesSite[name];
    }
    return SVG_MAP[name] || SVG_MAP.info;
  }

  function normalizarSvgExterno(rawSvg, name) {
    if (!rawSvg || !rawSvg.includes("<svg")) return null;
    const extraClass = name === "search" ? "ico-svg search-ico" : "ico-svg";
    const filledStyle = name === "starFilled" ? ' style="fill:currentColor;"' : "";
    const innerMatch = rawSvg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/i);
    if (!innerMatch) return null;
    return `<svg class="${extraClass}"${filledStyle} viewBox="0 0 24 24">${innerMatch[1]}</svg>`;
  }

  // Baixa os SVGs uma única vez e guarda no localStorage para abertura instantânea nas outras abas
  async function tentarAtivarIconesDoSite() {
    if (saindoParaIndex) return;

    try {
      const salvo = JSON.parse(localStorage.getItem(LUCIDE_CACHE_KEY) || "null");
      if (salvo && typeof salvo === "object" && salvo.layers) {
        Object.assign(cacheIconesSite, salvo);
        siteCdnDisponivel = true;
        modoIconeAtivo = "site";
        reaplicarTodosOsIcones();
        renderizarCards(true);
        return;
      }
    } catch {}

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const probeResp = await fetch(`${SITE_ICON_CDN}${LUCIDE_NAME_MAP.layers}.svg`, {
        signal: controller.signal,
        cache: "force-cache"
      });
      if (!probeResp.ok) throw new Error("HTTP " + probeResp.status);
      const parsedProbe = normalizarSvgExterno(await probeResp.text(), "layers");
      if (!parsedProbe) throw new Error("SVG inválido");

      cacheIconesSite.layers = parsedProbe;
      const entries = Object.entries(LUCIDE_NAME_MAP).filter(([k]) => k !== "layers");
      await Promise.allSettled(
        entries.map(async ([key, slug]) => {
          const r = await fetch(`${SITE_ICON_CDN}${slug}.svg`, {
            signal: controller.signal,
            cache: "force-cache"
          });
          if (!r.ok) return;
          const clean = normalizarSvgExterno(await r.text(), key);
          if (clean) cacheIconesSite[key] = clean;
        })
      );

      clearTimeout(timer);
      if (saindoParaIndex) return;
      siteCdnDisponivel = true;
      modoIconeAtivo = "site";
      try { localStorage.setItem(LUCIDE_CACHE_KEY, JSON.stringify(cacheIconesSite)); } catch {}
      reaplicarTodosOsIcones();
      renderizarCards(true);
    } catch {
      clearTimeout(timer);
      siteCdnDisponivel = false;
      modoIconeAtivo = "nativo";
    }
  }

  function formatarKpiHtml(mod, qual) {
    if (qual === "kpi1") {
      return `<span class="kpi-success">${svg("trendUp")} Ativo</span>`;
    }
    const labelClassificacao = mod.classificacao || mod.categoria || CFG_PAGINA.badge;
    return `<span>${svg(mod.icone)} ${escaparHtml(labelClassificacao)}</span>`;
  }

  // --------------------------------------------------------------------------
  // 5. IDENTIFICAÇÃO DO USUÁRIO LOGADO, AVATAR E SUPORTE
  // --------------------------------------------------------------------------
  function capitalizarPrimeira(texto) {
    const limpo = String(texto || "").trim();
    if (!limpo) return "";
    return limpo.charAt(0).toUpperCase() + limpo.slice(1).toLowerCase();
  }

  function formatarNomeSobrenome(nomeCompleto) {
    const partes = String(nomeCompleto || "Rodrigo Lopes").trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "Rodrigo Lopes";
    if (partes.length === 1) return capitalizarPrimeira(partes[0]);
    return `${capitalizarPrimeira(partes[0])} ${capitalizarPrimeira(partes[partes.length - 1])}`;
  }

  function obterIniciais(nome) {
    const partes = String(nome || "RL").trim().split(/\s+/).filter(Boolean);
    if (partes.length === 0) return "RL";
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  let usuarioAtual = "Rodrigo Lopes";
  try {
    usuarioAtual = sessionStorage.getItem("ellca_user_name") || localStorage.getItem("ellca_user_name") || "Rodrigo Lopes";
  } catch {}
  const nomeExibicao = formatarNomeSobrenome(usuarioAtual);

  // Referências aos containers principais da página
  const cardsWrapper = byId("cardsWrapper");
  const paginationDots = byId("paginationDots");
  const detailsBackdrop = byId("detailsBackdrop");
  const detailsDrawer = byId("detailsDrawer");

  function sincronizarContadoresTotais() {
    setText("catTodosCount", TOTAL_CARDS_PAGINA);
    const totalEl = byId("heroTotalModulos");
    if (totalEl) {
      totalEl.textContent = `${TOTAL_CARDS_PAGINA} ${TOTAL_CARDS_PAGINA === 1 ? "Card" : "Cards"}`;
    }
  }

  sincronizarContadoresTotais();
  setText("footerUserName", usuarioAtual);
  setText("userAvatarInitials", obterIniciais(usuarioAtual));
  const avatarEl = byId("userAvatarInitials");
  if (avatarEl) avatarEl.title = usuarioAtual;

  // Botão de suporte no rodapé: copia o e-mail para a área de transferência
  const btnFooterSupport = byId("btnFooterSupport");
  if (btnFooterSupport) {
    btnFooterSupport.addEventListener("click", async () => {
      const emailSuporte = "Rodrigo.lopes@ellca2.com.br";
      let copiado = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(emailSuporte);
          copiado = true;
        }
      } catch {}

      if (copiado) {
        const spanLabel = btnFooterSupport.querySelector("[data-support-label]");
        const textoOriginal = spanLabel ? spanLabel.textContent : "";
        if (spanLabel) spanLabel.textContent = `Copiado: ${emailSuporte}`;
        setTimeout(() => {
          if (spanLabel && textoOriginal) spanLabel.textContent = textoOriginal;
        }, 2600);
      } else {
        alert(`E-mail de suporte: ${emailSuporte}`);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 6. MENU SUSPENSO MOBILE (HAMBÚRGUER)
  // --------------------------------------------------------------------------
  const btnToggleMobileDropdown = byId("btnToggleMobileDropdown");
  const mobileDropdownPanel = byId("mobileDropdownPanel");
  const mobileDropdownBackdrop = byId("mobileDropdownBackdrop");

  function alternarMenuSuspensoMobile(forcarEstado = null) {
    if (!mobileDropdownPanel || !btnToggleMobileDropdown) return;
    const abrir = forcarEstado !== null
      ? forcarEstado
      : !mobileDropdownPanel.classList.contains("open");

    mobileDropdownPanel.classList.toggle("open", abrir);
    if (mobileDropdownBackdrop) mobileDropdownBackdrop.classList.toggle("open", abrir);
    btnToggleMobileDropdown.classList.toggle("open", abrir);
    btnToggleMobileDropdown.setAttribute("aria-expanded", String(abrir));
    mobileDropdownPanel.setAttribute("aria-hidden", String(!abrir));
    setHtml("iconMobileMenuBtn", svg(abrir ? "close" : "menu"));
  }

  if (btnToggleMobileDropdown) {
    btnToggleMobileDropdown.addEventListener("click", () => alternarMenuSuspensoMobile());
  }
  if (mobileDropdownBackdrop) {
    mobileDropdownBackdrop.addEventListener("click", () => alternarMenuSuspensoMobile(false));
  }

  // --------------------------------------------------------------------------
  // 7. HISTÓRICO DE NAVEGAÇÃO ENTRE ABAS, BOTÃO VOLTAR E BOTÃO SAIR
  // --------------------------------------------------------------------------
  const btnVoltarPortal = byId("btnVoltarHome");
  const btnVoltarMobile = byId("btnVoltarMobile");

  function obterAbaAtual() {
    return obterNomeArquivoRota(window.location.pathname || "", `${PAGINA_KEY}.html`);
  }

  function sincronizarHistoricoAbas() {
    try {
      const salvo = JSON.parse(sessionStorage.getItem("ellca_tab_history") || "null");
      if (Array.isArray(salvo) && salvo.length > 0) {
        const historicoLimpo = salvo
          .map(item => obterNomeArquivoRota(item, ""))
          .filter(Boolean);
        if (historicoLimpo.length > 0) {
          pilhaHistoricoAbas.splice(0, pilhaHistoricoAbas.length, ...historicoLimpo);
        }
      }
    } catch {}
    const atual = obterAbaAtual();
    if (pilhaHistoricoAbas[pilhaHistoricoAbas.length - 1] !== atual) {
      pilhaHistoricoAbas.push(atual);
    }
    try { sessionStorage.setItem("ellca_tab_history", JSON.stringify(pilhaHistoricoAbas)); } catch {}
  }

  function registrarVisitaAba(destinoHref) {
    if (!destinoHref || destinoHref === "#" || destinoHref.startsWith("#") || destinoHref.startsWith("javascript:")) return;
    const destino = obterNomeArquivoRota(destinoHref, "");
    if (!destino) return;
    const atual = obterAbaAtual();
    if (pilhaHistoricoAbas[pilhaHistoricoAbas.length - 1] !== atual) pilhaHistoricoAbas.push(atual);
    if (pilhaHistoricoAbas[pilhaHistoricoAbas.length - 1] !== destino) pilhaHistoricoAbas.push(destino);
    try { sessionStorage.setItem("ellca_tab_history", JSON.stringify(pilhaHistoricoAbas)); } catch {}
  }

  function descobrirAbaAnterior() {
    const atual = obterAbaAtual();
    for (let i = pilhaHistoricoAbas.length - 1; i >= 0; i--) {
      if (pilhaHistoricoAbas[i] && pilhaHistoricoAbas[i] !== atual) {
        return obterNomeArquivoRota(pilhaHistoricoAbas[i], "home.html");
      }
    }
    return "home.html";
  }

  // Destaca no menu superior qual aba corresponde à página aberta
  function sincronizarLinkAtivoMenu() {
    const path = (window.location.pathname || "").split("?")[0].split("#")[0];
    let paginaAtual = path.split("/").filter(Boolean).pop() || PAGINA_KEY;
    paginaAtual = paginaAtual.replace(/\.html$/i, "").toLowerCase();

    document.querySelectorAll(".top-nav-link").forEach(link => {
      const href = (link.getAttribute("href") || "").split("?")[0].split("#")[0];
      const destino = (href.split("/").filter(Boolean).pop() || "").replace(/\.html$/i, "").toLowerCase();
      const estaAtivo = destino === paginaAtual;

      link.classList.toggle("active", estaAtivo);
      if (estaAtivo) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function atualizarVisualBotaoVoltar() {
    const abaAnterior = descobrirAbaAnterior();
    const labelAnterior = abaAnterior.replace(".html", "").toUpperCase();
    [btnVoltarPortal, btnVoltarMobile].forEach(btn => {
      if (!btn) return;
      btn.dataset.prevTab = abaAnterior;
      btn.title = `Voltar para a aba anterior (${labelAnterior})`;
      btn.setAttribute("aria-label", `Voltar para a aba anterior (${labelAnterior})`);
    });
    sincronizarLinkAtivoMenu();
  }

  function executarVoltarAba() {
    const atual = obterAbaAtual();
    while (pilhaHistoricoAbas.length > 0 && pilhaHistoricoAbas[pilhaHistoricoAbas.length - 1] === atual) {
      pilhaHistoricoAbas.pop();
    }
    const candidata = pilhaHistoricoAbas.pop() || (btnVoltarPortal && btnVoltarPortal.dataset.prevTab) || "home.html";
    const abaAnterior = obterNomeArquivoRota(candidata, "home.html");
    try { sessionStorage.setItem("ellca_tab_history", JSON.stringify(pilhaHistoricoAbas)); } catch {}
    const destino = resolverCaminhoPaginaPortal(abaAnterior);
    if (destino) {
      window.location.href = destino;
    }
  }

  sincronizarHistoricoAbas();
  atualizarVisualBotaoVoltar();

  document.querySelectorAll(".top-nav-link").forEach(link => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href") || "";
      if (!href || href === "#" || href.startsWith("#") || href.startsWith("javascript:")) {
        e.preventDefault();
        alternarMenuSuspensoMobile(false);
        return;
      }
      alternarMenuSuspensoMobile(false);
      registrarVisitaAba(href);
    });
  });

  if (btnVoltarPortal) btnVoltarPortal.addEventListener("click", executarVoltarAba);
  if (btnVoltarMobile) btnVoltarMobile.addEventListener("click", executarVoltarAba);
  const btnSairRodape = byId("btnSairRodape");
  if (btnSairRodape) btnSairRodape.addEventListener("click", voltarParaIndexSemLoop);

  // --------------------------------------------------------------------------
  // 8. SAUDAÇÃO DINÂMICA, RELÓGIO E CLIMA LOCAL
  // --------------------------------------------------------------------------
  const estadoClima = { cidade: "Ananindeua - PA", temperatura: "--°C", icone: "cloudSun" };

  function obterSaudacaoPorHorario(hora) {
    if (hora >= 5 && hora < 12) return "Bom dia";
    if (hora >= 12 && hora < 18) return "Boa tarde";
    return "Boa noite";
  }

  function mapearIconeClima(weatherCode, isDay) {
    if (weatherCode === 0) return isDay ? "sun" : "moon";
    if ([1, 2, 3].includes(weatherCode)) return isDay ? "cloudSun" : "moon";
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(weatherCode)) return "rain";
    if ([95, 96, 99].includes(weatherCode)) return "bolt";
    return "cloud";
  }

  function renderizarSaudacaoEHorario() {
    if (saindoParaIndex) return;
    const now = new Date();
    const h = now.getHours();
    const hh = String(h).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    const saudacao = obterSaudacaoPorHorario(h);

    setHtml("homeGreetingIconWrap", svg(estadoClima.icone));
    setHtml("homeGreetingText", `
      <span class="pill-item">Olá, ${escaparHtml(saudacao)}, ${escaparHtml(nomeExibicao)}</span>
      <span class="pill-sep">•</span>
      <span class="pill-item">${svg("pin")}${escaparHtml(estadoClima.cidade)}</span>
      <span class="pill-sep">•</span>
      <span class="pill-item pill-temp">${escaparHtml(estadoClima.temperatura)}</span>
      <span class="pill-sep">•</span>
      <span class="pill-item pill-clock">${hh}:${mm}:${ss}</span>
    `);
    setText("liveClockTxt", `Portal ativo · ${hh}:${mm}`);
  }

  function montarSlotIcone(containerId, iconName, extraClass = "") {
    const el = byId(containerId);
    if (!el) return;
    el.innerHTML = `<span class="${extraClass}" data-icon-slot="${iconName}">${svg(iconName)}</span>`;
  }

  function reaplicarTodosOsIcones() {
    try {
      document.querySelectorAll("[data-svg]").forEach(el => {
        const antiga = el.querySelector("svg.ico-svg");
        if (antiga) antiga.remove();
        el.insertAdjacentHTML("afterbegin", svg(el.getAttribute("data-svg")));
      });

      setHtml("btnVoltarHome", svg("arrowLeft"));
      setHtml("btnVoltarMobile", svg("arrowLeft"));
      setHtml("iconMobileMenuBtn", svg(mobileDropdownPanel && mobileDropdownPanel.classList.contains("open") ? "close" : "menu"));
      setHtml("heroMainIconBox", svg("layers"));

      const clockEl = byId("liveClockTxt");
      const clockText = clockEl ? clockEl.textContent : "Portal ativo · --:--";
      setHtml("liveBadgeEl", `${svg("checkCircle")}<span id="liveClockTxt">${escaparHtml(clockText)}</span>`);

      setHtml("favStarIcon", svg("starFilled"));
      setHtml("iconAutoPlayWrap", svg(autoPlayAtivo ? "pause" : "play"));
      setHtml("iconAutoPlayWrapMob", svg(autoPlayAtivo ? "pause" : "play"));

      const oculto = document.body.classList.contains("menu-hidden");
      setHtml("iconToggleMenuWrap", svg(oculto ? "menu" : "eyeOff"));

      montarSlotIcone("searchIconSlot", "search");
      montarSlotIcone("kbdIconSlot", "keyboard");

      setHtml("btnPrevCard", svg("chevronLeft"));
      setHtml("btnNextCard", svg("chevronRight"));

      const footerSysText = byId("footerSysText");
      if (footerSysText) {
        footerSysText.querySelectorAll("[data-footer-ico]").forEach(n => n.remove());
        footerSysText.insertAdjacentHTML("afterbegin", `<span data-footer-ico="1" style="color:#64748b;">${svg("shield")}</span>`);
      }

      if (btnFooterSupport) {
        btnFooterSupport.querySelectorAll("[data-footer-ico]").forEach(n => n.remove());
        btnFooterSupport.insertAdjacentHTML("afterbegin", `<span data-footer-ico="1" style="color:#38bdf8;">${svg("headset")}</span>`);
      }

      const footerUserWrap = byId("footerUserWrap");
      if (footerUserWrap) {
        footerUserWrap.querySelectorAll("[data-footer-ico]").forEach(n => n.remove());
        footerUserWrap.insertAdjacentHTML("afterbegin", `<span data-footer-ico="1" style="color:#34d399;">${svg("userCheck")}</span>`);
      }

      if (btnSairRodape) {
        btnSairRodape.querySelectorAll("svg.ico-svg").forEach(n => n.remove());
        btnSairRodape.insertAdjacentHTML("afterbegin", svg("logout"));
      }

      setHtml("btnFecharDrawer", svg("close"));
      renderizarSaudacaoEHorario();
    } catch (err) {
      console.warn("Aviso ao aplicar ícones:", err);
    }
  }

  async function buscarClimaELocalizacao(lat, lon, cidadePadrao = null) {
    if (saindoParaIndex) return;
    try {
      const meteoResp = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=auto`);
      if (meteoResp.ok) {
        const meteoData = await meteoResp.json();
        if (meteoData.current) {
          estadoClima.temperatura = `${Math.round(meteoData.current.temperature_2m)}°C`;
          estadoClima.icone = mapearIconeClima(meteoData.current.weather_code, meteoData.current.is_day === 1);
        }
      }
      if (!cidadePadrao) {
        const geoResp = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=pt`);
        if (geoResp.ok) {
          const geoData = await geoResp.json();
          const cidade = capitalizarPrimeira(geoData.city || geoData.locality || "Ananindeua");
          const uf = (geoData.principalSubdivisionCode || "BR-PA").replace("BR-", "").toUpperCase();
          estadoClima.cidade = `${cidade} - ${uf}`;
        }
      } else {
        estadoClima.cidade = cidadePadrao;
      }
    } catch (err) {
      console.warn("Falha ao buscar clima/localização:", err);
    } finally {
      renderizarSaudacaoEHorario();
    }
  }

  function iniciarLocalizacaoClima() {
    if (saindoParaIndex) return;
    // Coordenadas padrão (Ananindeua - PA) caso o navegador bloqueie geolocalização
    const defaultLat = -1.3656, defaultLon = -48.3722;
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => buscarClimaELocalizacao(pos.coords.latitude, pos.coords.longitude),
        () => buscarClimaELocalizacao(defaultLat, defaultLon, "Ananindeua - PA"),
        { timeout: 6000, maximumAge: 600000 }
      );
    } else {
      buscarClimaELocalizacao(defaultLat, defaultLon, "Ananindeua - PA");
    }
  }

  // --------------------------------------------------------------------------
  // 9. FAVORITOS, FILTROS POR CATEGORIA, BUSCA E REGRAS DO CARROSSEL
  // --------------------------------------------------------------------------
  function navegarParaModulo(mod) {
    if (!mod) return;
    const destino = resolverCaminhoPaginaPortal(mod.url);
    if (!destino || destino === "#") {
      abrirDrawerDetalhes(mod.key);
      return;
    }

    if (/^https?:\/\//i.test(destino)) {
      window.open(destino, "_blank", "noopener,noreferrer");
      return;
    }

    registrarVisitaAba(destino);
    window.location.href = destino;
  }

  // Chave única de favoritos por página no localStorage (ex: "ellca_dashboard_favs")
  const STORAGE_FAVS_KEY = `ellca_${PAGINA_KEY}_favs`;

  function obterFavoritos() {
    try {
      const lista = JSON.parse(localStorage.getItem(STORAGE_FAVS_KEY) || "[]");
      return Array.isArray(lista) ? lista : [];
    } catch {
      return [];
    }
  }

  function salvarFavoritos(lista) {
    try {
      localStorage.setItem(STORAGE_FAVS_KEY, JSON.stringify(lista));
    } catch {}
    setText("favCountTxt", lista.length);
  }
  setText("favCountTxt", obterFavoritos().length);

  // Filtra os cards pela categoria, favoritos e campo de busca, mantendo favoritos no topo
  function obterItensFiltrados() {
    const searchInput = byId("moduleSearch");
    const termo = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const favSet = new Set(obterFavoritos());

    return MODULOS_ATUAIS
      .map((mod, idx) => ({ ...mod, origIdx: idx }))
      .filter(mod => {
        const okCat = categoriaAtiva === "TODOS" || mod.categoria === categoriaAtiva;
        const okFav = !somenteFavoritos || favSet.has(mod.key);
        const okBusca = !termo || `${mod.titulo} ${mod.desc} ${mod.classificacao} ${mod.searchTags}`.toLowerCase().includes(termo);
        return okCat && okFav && okBusca;
      })
      .sort((a, b) => {
        const aFav = favSet.has(a.key) ? 0 : 1;
        const bFav = favSet.has(b.key) ? 0 : 1;
        return aFav !== bFav ? aFav - bFav : a.origIdx - b.origIdx;
      });
  }

  // Define quantos cards cabem lado a lado conforme a largura da tela
  function obterQtdVisivelCarrossel() {
    if (window.innerWidth <= 640) return 1;
    if (window.innerWidth <= 1180) return 2;
    return 4;
  }

  function lerDuracaoVoltaCssSegundos() {
    const fallback = 3.2;
    try {
      const raw = getComputedStyle(document.documentElement).getPropertyValue("--card-turn").trim();
      if (!raw) return fallback;
      if (raw.endsWith("ms")) {
        const ms = parseFloat(raw);
        return Number.isFinite(ms) && ms > 0 ? ms / 1000 : fallback;
      }
      const seg = parseFloat(raw);
      return Number.isFinite(seg) && seg > 0 ? seg : fallback;
    } catch {
      return fallback;
    }
  }

  duracaoVoltaCacheSeg = lerDuracaoVoltaCssSegundos();

  function obterDuracaoVoltaSegundos() {
    return duracaoVoltaCacheSeg;
  }

  // --------------------------------------------------------------------------
  // 10. RENDERIZAÇÃO DOS CARDS E EVENTOS (EVENT DELEGATION + TILT 3D)
  // --------------------------------------------------------------------------
  function criarHtmlCard(mod, favSet, slotIdx = 0, slotClass = "", duracaoVoltaSeg = 3.2) {
    const isFav = favSet.has(mod.key);
    const relayDelay = `${(slotIdx * duracaoVoltaSeg).toFixed(2)}s`;
    const hrefCard = resolverCaminhoPaginaPortal(mod.url) || "#";
    const isExterno = /^https?:\/\//i.test(hrefCard);

    return `
      <div class="card-3d-wrap ${escaparHtml(slotClass)}" data-slot-idx="${slotIdx}" data-mod-key="${escaparHtml(mod.key)}">
        <div class="card-surface" style="--relay-delay: ${relayDelay};">
          <div class="card-body">
            <div class="card-img-banner" style="background-image: url('${escaparHtml(mod.imagem)}');">
              <span class="card-badge-tag ${mod.badgeGold ? "gold" : ""}">
                ${escaparHtml(mod.badge)} ${svg(mod.icone)}
              </span>
              <button type="button" class="btn-fav-card ${isFav ? "favorited" : ""}" data-fav-key="${escaparHtml(mod.key)}" title="Fixar nos favoritos" aria-label="Fixar nos favoritos">
                ${isFav ? svg("starFilled") : svg("star")}
              </button>
            </div>

            <div class="card-copy-block">
              <h3 class="card-title-txt">${escaparHtml(mod.titulo)}</h3>
              <p class="card-desc-txt">${escaparHtml(mod.desc)}</p>
            </div>

            <div class="kpi-pills-row">
              <span class="kpi-pill-item">${formatarKpiHtml(mod, "kpi1")}</span>
              <span class="kpi-pill-item">${formatarKpiHtml(mod, "kpi2")}</span>
            </div>

            <div class="card-actions-stack">
              <div class="acessar-line">
                <a href="${escaparHtml(hrefCard)}"
                   ${isExterno ? 'target="_blank" rel="noopener noreferrer"' : ""}
                   class="btn-primary-card btn-abrir-mod"
                   data-key="${escaparHtml(mod.key)}"
                   style="text-decoration: none;"
                   title="Acessar ${escaparHtml(mod.titulo)}">
                  ACESSAR ${svg("rocket")}
                </a>
                <button type="button" class="btn-info-aba btn-detalhes-mod" data-key="${escaparHtml(mod.key)}" title="Ver detalhes na barra lateral" aria-label="Ver detalhes na barra lateral">
                  ${svg("info")}
                </button>
              </div>
              <button type="button" class="btn-glass-card btn-detalhes-mod" data-key="${escaparHtml(mod.key)}">
                DETALHES
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderizarCards(forcarRebuild = false) {
    if (!cardsWrapper) return;
    sincronizarContadoresTotais();

    const itens = obterItensFiltrados();
    const totalFiltrado = itens.length;
    const duracaoVoltaSeg = obterDuracaoVoltaSegundos();

    const qtdVisivel = Math.min(obterQtdVisivelCarrossel(), totalFiltrado);
    const qtdCicloGlow = modoVisualizacao === "grade"
      ? Math.max(1, totalFiltrado)
      : (modoVisualizacao === "3d" ? Math.max(1, Math.min(totalFiltrado, 4)) : Math.max(1, qtdVisivel));

    document.documentElement.style.setProperty("--card-count", qtdCicloGlow);
    cardsWrapper.classList.toggle("grid-mode", modoVisualizacao === "grade");
    cardsWrapper.classList.toggle("mode-3d", modoVisualizacao === "3d");

    const mostraSetas = modoVisualizacao !== "grade" && (modoVisualizacao === "3d" ? totalFiltrado > 1 : totalFiltrado > qtdVisivel);
    const navControls = byId("carouselNavControls");
    if (navControls) navControls.style.display = mostraSetas ? "inline-flex" : "none";
    if (paginationDots) paginationDots.style.display = mostraSetas ? "flex" : "none";

    const nomeModo = modoVisualizacao === "3d" ? "CARROSSEL 3D" : (modoVisualizacao === "grade" ? "MODO GRADE" : "MODO CARROSSEL");
    setHtml(
      "carouselStatusLabel",
      `${svg("layers")} EXIBINDO ${totalFiltrado} DE ${TOTAL_CARDS_PAGINA} CARDS · ${escaparHtml(PAGINA_KEY.toUpperCase())} · ${nomeModo}`
    );

    if (totalFiltrado === 0) {
      assinaturaDomAtual = "vazio";
      cardsWrapper.innerHTML = `
        <div class="card-3d-wrap" style="grid-column: 1 / -1; position: relative; height: auto; max-height: none; max-width: 100%;">
          <div class="card-surface">
            <div class="card-body" style="text-align:center; padding:24px; min-height:160px;">
              <strong style="color:#7dd3fc; font-size:15px;">Nenhum card encontrado para o filtro atual.</strong>
              <span style="font-size:12px; color:#94a3b8; margin-top:4px;">Limpe a busca ou altere a categoria selecionada.</span>
            </div>
          </div>
        </div>
      `;
      if (paginationDots) paginationDots.innerHTML = "";
      return;
    }

    if (indiceCarrossel >= totalFiltrado) indiceCarrossel = 0;
    const favs = obterFavoritos();
    const favSet = new Set(favs);

    if (modoVisualizacao === "3d") {
      const prevIdx = (indiceCarrossel - 1 + totalFiltrado) % totalFiltrado;
      const nextIdx = (indiceCarrossel + 1) % totalFiltrado;
      const novaAssinatura = `3d|${TOTAL_CARDS_PAGINA}|${modoIconeAtivo}|${duracaoVoltaSeg}|${itens.map(i => i.key).join(",")}|${favs.join(",")}`;

      if (!forcarRebuild && assinaturaDomAtual === novaAssinatura) {
        cardsWrapper.querySelectorAll(".card-3d-wrap[data-slot-idx]").forEach((wrap, idx) => {
          wrap.classList.remove("slot-center", "slot-left", "slot-right", "slot-hidden");
          let slotClass = "slot-hidden";
          if (idx === indiceCarrossel) slotClass = "slot-center";
          else if (totalFiltrado > 1 && idx === prevIdx) slotClass = "slot-left";
          else if (totalFiltrado > 2 && idx === nextIdx) slotClass = "slot-right";
          wrap.classList.add(slotClass);
        });
      } else {
        assinaturaDomAtual = novaAssinatura;
        cardsWrapper.innerHTML = itens.map((item, idx) => {
          let slotClass = "slot-hidden";
          if (idx === indiceCarrossel) slotClass = "slot-center";
          else if (totalFiltrado > 1 && idx === prevIdx) slotClass = "slot-left";
          else if (totalFiltrado > 2 && idx === nextIdx) slotClass = "slot-right";
          return criarHtmlCard(item, favSet, idx, slotClass, duracaoVoltaSeg);
        }).join("");
        aplicarTilt3D();
      }
    } else if (modoVisualizacao === "grade") {
      const novaAssinatura = `grade|${TOTAL_CARDS_PAGINA}|${modoIconeAtivo}|${duracaoVoltaSeg}|${itens.map(i => i.key).join(",")}|${favs.join(",")}`;
      if (forcarRebuild || assinaturaDomAtual !== novaAssinatura) {
        assinaturaDomAtual = novaAssinatura;
        cardsWrapper.innerHTML = itens.map((item, i) => criarHtmlCard(item, favSet, i, "", duracaoVoltaSeg)).join("");
        aplicarTilt3D();
      }
    } else {
      const listaExibida = [];
      for (let i = 0; i < qtdVisivel; i++) listaExibida.push(itens[(indiceCarrossel + i) % totalFiltrado]);
      document.documentElement.style.setProperty("--card-count", Math.max(1, listaExibida.length));
      const novaAssinatura = `carrossel|${TOTAL_CARDS_PAGINA}|${modoIconeAtivo}|${duracaoVoltaSeg}|${listaExibida.map(i => i.key).join(",")}|${favs.join(",")}`;
      if (forcarRebuild || assinaturaDomAtual !== novaAssinatura) {
        assinaturaDomAtual = novaAssinatura;
        cardsWrapper.innerHTML = listaExibida.map((item, i) => criarHtmlCard(item, favSet, i, "", duracaoVoltaSeg)).join("");
        aplicarTilt3D();
      }
    }

    if (mostraSetas && paginationDots) {
      paginationDots.innerHTML = itens.map((_, idx) => `
        <button type="button" class="p-dot ${idx === indiceCarrossel ? "active" : ""}" data-dot-idx="${idx}" aria-label="Slide ${idx + 1}"></button>
      `).join("");
    }
  }

  // Listener único (Event Delegation) para todos os cliques dentro dos cards
  if (cardsWrapper) {
    cardsWrapper.addEventListener("click", (e) => {
      const wrap = e.target.closest(".card-3d-wrap");
      const isCardLateral3D = modoVisualizacao === "3d" && wrap && !wrap.classList.contains("slot-center");

      // 1. Clique na estrela de favorito
      const btnFav = e.target.closest(".btn-fav-card");
      if (btnFav) {
        e.stopPropagation();
        const key = btnFav.getAttribute("data-fav-key");
        let favs = obterFavoritos();
        if (favs.includes(key)) favs = favs.filter(x => x !== key);
        else favs.unshift(key);
        salvarFavoritos(favs);
        renderizarCards(true);
        return;
      }

      // 2. No modo 3D, clicar em um card lateral apenas gira ele para o centro
      if (isCardLateral3D) {
        e.preventDefault();
        const slotIdx = Number(wrap.getAttribute("data-slot-idx"));
        if (!Number.isNaN(slotIdx) && slotIdx !== indiceCarrossel) {
          indiceCarrossel = slotIdx;
          renderizarCards(false);
        }
        return;
      }

      // 3. Clique em "DETALHES" ou no ícone "(i)" abre a gaveta lateral
      const btnDet = e.target.closest(".btn-detalhes-mod");
      if (btnDet) {
        e.stopPropagation();
        abrirDrawerDetalhes(btnDet.getAttribute("data-key"));
        return;
      }

      // 4. Clique em "ACESSAR" registra o histórico e segue o link
      const linkAbrir = e.target.closest(".btn-abrir-mod");
      if (linkAbrir) {
        e.stopPropagation();
        const href = linkAbrir.getAttribute("href") || "";
        if (!href || href === "#") {
          e.preventDefault();
          abrirDrawerDetalhes(linkAbrir.getAttribute("data-key"));
          return;
        }
        if (!/^https?:\/\//i.test(href)) {
          registrarVisitaAba(href);
        }
      }
    });

    // Pausa a rotação automática enquanto o cursor estiver sobre os cards
    cardsWrapper.addEventListener("mouseenter", () => { mouseSobreCarrossel = true; });
    cardsWrapper.addEventListener("mouseleave", () => { mouseSobreCarrossel = false; });
  }

  // Clique nas bolinhas de paginação abaixo do carrossel
  if (paginationDots) {
    paginationDots.addEventListener("click", (e) => {
      const dot = e.target.closest(".p-dot");
      if (!dot) return;
      indiceCarrossel = Number(dot.getAttribute("data-dot-idx"));
      renderizarCards(false);
    });
  }

  // Efeito sutil de inclinação 3D ao passar o mouse sobre o card
  function aplicarTilt3D() {
    document.querySelectorAll(".card-3d-wrap:not(.slot-left):not(.slot-right):not(.slot-hidden)").forEach(wrap => {
      const surface = wrap.querySelector(".card-surface");
      if (!surface || wrap.dataset.tiltBound) return;
      wrap.dataset.tiltBound = "1";
      wrap.addEventListener("mousemove", (e) => {
        if (modoVisualizacao === "3d") return;
        const rect = wrap.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        surface.style.setProperty("--ry", `${(nx * 2.2).toFixed(2)}deg`);
        surface.style.setProperty("--rx", `${(-ny * 2.2).toFixed(2)}deg`);
      });
      wrap.addEventListener("mouseleave", () => {
        surface.style.setProperty("--ry", "0deg");
        surface.style.setProperty("--rx", "0deg");
      });
    });
  }

  // --------------------------------------------------------------------------
  // 11. GAVETA LATERAL (DRAWER) DE DETALHES DO CARD
  // --------------------------------------------------------------------------
  function abrirDrawerDetalhes(key) {
    const mod = MODULOS_POR_KEY.get(key);
    if (!mod) return;
    itemAtualDrawer = mod;
    const rotaResolvida = resolverCaminhoPaginaPortal(mod.url);

    setText("drawerModTitulo", mod.titulo);
    setText("drawerModDesc", mod.desc);
    setText("drawerModCat", mod.classificacao || mod.categoria);
    setText("drawerModKpi", mod.kpiResumo);
    setText("drawerModRota", rotaResolvida || mod.url);

    const permEl = byId("drawerModPerm");
    if (permEl) {
      permEl.textContent = "DISPONÍVEL";
      permEl.style.color = "#34d399";
    }

    setHtml("drawerModRecursos", (mod.recursos || []).map(rec => `
      <li><span>${escaparHtml(rec)}</span><span style="color:#38bdf8;">${svg("check")}</span></li>
    `).join(""));

    const btnDrawer = byId("btnDrawerAcessar");
    if (btnDrawer) {
      btnDrawer.disabled = false;
      btnDrawer.style.opacity = "1";
      btnDrawer.style.pointerEvents = "auto";
      btnDrawer.innerHTML = `ACESSAR MÓDULO ${svg("rocket")}`;
    }

    if (detailsBackdrop) detailsBackdrop.classList.add("open");
    if (detailsDrawer) {
      detailsDrawer.classList.add("open");
      detailsDrawer.setAttribute("aria-hidden", "false");
    }
  }

  function fecharDrawerDetalhes() {
    if (detailsDrawer) {
      detailsDrawer.classList.remove("open");
      detailsDrawer.setAttribute("aria-hidden", "true");
    }
    if (detailsBackdrop) detailsBackdrop.classList.remove("open");
  }

  const btnFecharDrawer = byId("btnFecharDrawer");
  if (btnFecharDrawer) btnFecharDrawer.addEventListener("click", fecharDrawerDetalhes);
  if (detailsBackdrop) detailsBackdrop.addEventListener("click", fecharDrawerDetalhes);
  const btnDrawerAcessar = byId("btnDrawerAcessar");
  if (btnDrawerAcessar) {
    btnDrawerAcessar.addEventListener("click", () => {
      if (itemAtualDrawer) {
        const mod = itemAtualDrawer;
        fecharDrawerDetalhes();
        navegarParaModulo(mod);
      }
    });
  }

  // --------------------------------------------------------------------------
  // 12. CONTROLES DE NAVEGAÇÃO (SETAS, TOUCH SWIPE, TECLADO, AUTOPLAY E MODOS)
  // --------------------------------------------------------------------------
  function avancarCarrossel(passo) {
    const total = obterItensFiltrados().length;
    if (total <= 1) return;
    indiceCarrossel = (indiceCarrossel + passo + total) % total;
    renderizarCards(false);
  }

  const btnPrevCard = byId("btnPrevCard");
  const btnNextCard = byId("btnNextCard");
  if (btnPrevCard) btnPrevCard.addEventListener("click", () => avancarCarrossel(-1));
  if (btnNextCard) btnNextCard.addEventListener("click", () => avancarCarrossel(1));

  // Suporte a deslizar o dedo (swipe) no celular/tablet
  let touchStartX = 0;
  let touchStartY = 0;
  if (cardsWrapper) {
    cardsWrapper.addEventListener("touchstart", (e) => {
      if (!e.touches || !e.touches[0]) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });

    cardsWrapper.addEventListener("touchend", (e) => {
      if (modoVisualizacao === "grade" || !e.changedTouches || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        avancarCarrossel(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  // Só avança automaticamente se o mouse não estiver em cima, a aba estiver visível e os drawers fechados
  function podeAvancarAutomaticamente() {
    if (!autoPlayAtivo || saindoParaIndex || mouseSobreCarrossel || document.hidden) return false;
    if (detailsDrawer && detailsDrawer.classList.contains("open")) return false;
    if (mobileDropdownPanel && mobileDropdownPanel.classList.contains("open")) return false;
    return true;
  }

  function iniciarAutoPlay() {
    clearInterval(timerCarrossel);
    timerCarrossel = null;
    document.body.classList.toggle("glow-paused", !autoPlayAtivo);
    if (!autoPlayAtivo || saindoParaIndex) return;

    if (modoVisualizacao === "3d") {
      timerCarrossel = setInterval(() => {
        if (podeAvancarAutomaticamente()) avancarCarrossel(1);
      }, 13000);
    } else if (modoVisualizacao === "carrossel") {
      timerCarrossel = setInterval(() => {
        if (!podeAvancarAutomaticamente()) return;
        const total = obterItensFiltrados().length;
        if (total > obterQtdVisivelCarrossel()) {
          avancarCarrossel(1);
        }
      }, 13000);
    }
  }

  function alternarAutoPlay() {
    autoPlayAtivo = !autoPlayAtivo;
    const icone = autoPlayAtivo ? svg("pause") : svg("play");
    const texto = autoPlayAtivo ? "AUTOPLAY: ON" : "AUTOPLAY: OFF";
    setHtml("iconAutoPlayWrap", icone);
    setText("txtAutoPlay", texto);
    setHtml("iconAutoPlayWrapMob", icone);
    setText("txtAutoPlayMob", texto);
    iniciarAutoPlay();
  }

  const btnAutoPlay = byId("btnAutoPlay");
  const btnAutoPlayMob = byId("btnAutoPlayMob");
  if (btnAutoPlay) btnAutoPlay.addEventListener("click", alternarAutoPlay);
  if (btnAutoPlayMob) {
    btnAutoPlayMob.addEventListener("click", () => {
      alternarAutoPlay();
      alternarMenuSuspensoMobile(false);
    });
  }

  // Atalhos de teclado: Setas (navegar), Espaço (pausar/retomar AutoPlay) e ESC (fechar painéis)
  document.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : "";
    if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
    if (e.key === "Escape") {
      if (mobileDropdownPanel && mobileDropdownPanel.classList.contains("open")) alternarMenuSuspensoMobile(false);
      if (detailsDrawer && detailsDrawer.classList.contains("open")) fecharDrawerDetalhes();
      return;
    }
    if (e.key === "ArrowRight") { e.preventDefault(); avancarCarrossel(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); avancarCarrossel(-1); }
    else if (e.code === "Space" || e.key === " ") { e.preventDefault(); alternarAutoPlay(); }
  });

  // Alterna entre Carrossel, Carrossel 3D e Modo Grade
  function atualizarBotoesModo(novoModo) {
    modoVisualizacao = novoModo;
    const pares = [
      ["carrossel", "btnModoCarrossel", "btnModoCarrosselMob"],
      ["3d", "btnModoCarrossel3D", "btnModoCarrossel3DMob"],
      ["grade", "btnModoGrade", "btnModoGradeMob"]
    ];
    pares.forEach(([modo, idDesk, idMob]) => {
      const ativo = novoModo === modo;
      const cls = ativo ? "hero-btn hero-btn-cyan active" : "hero-btn hero-btn-blue";
      const btnDesk = byId(idDesk);
      const btnMob = byId(idMob);
      if (btnDesk) btnDesk.className = `${cls} desktop-only-control`;
      if (btnMob) btnMob.className = cls;
    });
    renderizarCards(true);
    iniciarAutoPlay();
  }

  const btnModoCarrossel = byId("btnModoCarrossel");
  const btnModoCarrossel3D = byId("btnModoCarrossel3D");
  const btnModoGrade = byId("btnModoGrade");
  if (btnModoCarrossel) btnModoCarrossel.addEventListener("click", () => atualizarBotoesModo("carrossel"));
  if (btnModoCarrossel3D) btnModoCarrossel3D.addEventListener("click", () => atualizarBotoesModo("3d"));
  if (btnModoGrade) btnModoGrade.addEventListener("click", () => atualizarBotoesModo("grade"));

  const btnModoCarrosselMob = byId("btnModoCarrosselMob");
  const btnModoCarrossel3DMob = byId("btnModoCarrossel3DMob");
  const btnModoGradeMob = byId("btnModoGradeMob");
  if (btnModoCarrosselMob) {
    btnModoCarrosselMob.addEventListener("click", () => {
      atualizarBotoesModo("carrossel");
      alternarMenuSuspensoMobile(false);
    });
  }
  if (btnModoCarrossel3DMob) {
    btnModoCarrossel3DMob.addEventListener("click", () => {
      atualizarBotoesModo("3d");
      alternarMenuSuspensoMobile(false);
    });
  }
  if (btnModoGradeMob) {
    btnModoGradeMob.addEventListener("click", () => {
      atualizarBotoesModo("grade");
      alternarMenuSuspensoMobile(false);
    });
  }

  // Botão filtro "Somente Favoritos"
  const btnFiltroFavoritos = byId("btnFiltroFavoritos");
  if (btnFiltroFavoritos) {
    btnFiltroFavoritos.addEventListener("click", () => {
      somenteFavoritos = !somenteFavoritos;
      btnFiltroFavoritos.classList.toggle("active", somenteFavoritos);
      indiceCarrossel = 0;
      renderizarCards(true);
    });
  }

  // Botões de filtro por categoria (ex: TODOS, BI_DADOS, OPERACIONAL, etc.)
  document.querySelectorAll("#categoryPills .cat-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#categoryPills .cat-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      categoriaAtiva = btn.getAttribute("data-cat") || "TODOS";
      indiceCarrossel = 0;
      renderizarCards(true);
    });
  });

  // Campo de pesquisa por texto
  const moduleSearch = byId("moduleSearch");
  if (moduleSearch) {
    moduleSearch.addEventListener("input", debounce(() => {
      indiceCarrossel = 0;
      renderizarCards(true);
    }, 130));
  }

  // Botão para ocultar/mostrar o cabeçalho superior (modo foco)
  const btnToggleMenu = byId("btnToggleMenu");
  if (btnToggleMenu) {
    btnToggleMenu.addEventListener("click", () => {
      const oculto = document.body.classList.toggle("menu-hidden");
      setHtml("iconToggleMenuWrap", svg(oculto ? "menu" : "eyeOff"));
      setText("txtToggleMenu", oculto ? "MOSTRAR MENU" : "OCULTAR MENU");
    });
  }

  window.addEventListener("resize", debounce(() => {
    duracaoVoltaCacheSeg = lerDuracaoVoltaCssSegundos();
    if (window.innerWidth > 640 && mobileDropdownPanel && mobileDropdownPanel.classList.contains("open")) {
      alternarMenuSuspensoMobile(false);
    }
    if (modoVisualizacao === "carrossel") renderizarCards(true);
  }, 150));

  // --------------------------------------------------------------------------
  // 13. INICIALIZAÇÃO GERAL DO PORTAL
  // --------------------------------------------------------------------------
  reaplicarTodosOsIcones();
  iniciarLocalizacaoClima();
  setInterval(renderizarSaudacaoEHorario, 1000);           // Atualiza relógio a cada 1 segundo
  setInterval(iniciarLocalizacaoClima, 15 * 60 * 1000);   // Atualiza clima a cada 15 minutos
  renderizarCards(true);
  iniciarAutoPlay();
  tentarAtivarIconesDoSite();
})();
