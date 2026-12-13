// js/auth-guard.js
window.ELLCA_ACCESS = (function () {
  "use strict";

  const ROTA_HOME_PADRAO = "home/home.html";
  const SUBPASTAS_CONHECIDAS = [
    "home",
    "dashboard",
    "planilha",
    "supervisao",
    "gerencia",
    "organograma",
    "portal-dashboards",
    "js",
    "css"
  ];

  // Fallback opcional caso não haja perfil na sessão
  const PERFIS_POR_NOME = {
    "Administrador": { navbar: ["*"], cards: ["*"] },
    "Rodrigo Lopes": { navbar: ["*"], cards: ["*"] },
    "Arioston Paixão": { navbar: ["*"], cards: ["*"] },
    "Jhonattan Alencar": { navbar: ["*"], cards: ["*"] }
  };

  function normalizar(txt) {
    return String(txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toUpperCase();
  }

  function normalizarChave(txt) {
    return normalizar(txt).toLowerCase();
  }

  const PERFIS_NORMALIZADOS = Object.entries(PERFIS_POR_NOME).reduce((acc, [chave, valor]) => {
    acc[normalizar(chave)] = valor;
    return acc;
  }, {});

  function extrairPagina(href) {
    const limpo = String(href || "").trim();
    if (!limpo || limpo === "#") return "";
    const semHash = limpo.split("#")[0].split("?")[0];
    const partes = semHash.split("/").filter(Boolean);
    return (partes.pop() || "").toLowerCase();
  }

  function resolverCaminhoRaiz(arquivoAlvo) {
    const pathname = String(window.location.pathname || "/");
    const partes = pathname.split("/").filter(Boolean);
    const ultimoSegmento = partes[partes.length - 1] || "";
    const estaEmArquivo = /\.[a-z0-9]+$/i.test(ultimoSegmento);
    const diretorios = estaEmArquivo ? partes.slice(0, -1) : partes;

    const indiceSubpasta = diretorios.findIndex(dir =>
      SUBPASTAS_CONHECIDAS.includes(String(dir).toLowerCase())
    );

    if (indiceSubpasta !== -1) {
      const profundidade = diretorios.length - indiceSubpasta;
      return "../".repeat(profundidade) + String(arquivoAlvo || "").replace(/^\/+/, "");
    }

    return String(arquivoAlvo || "").replace(/^\/+/, "");
  }

  function getUsuarioAtual() {
    return (
      sessionStorage.getItem("ellca_user_name") ||
      localStorage.getItem("ellca_user_name") ||
      ""
    );
  }

  function getNivelAtual() {
    return (
      sessionStorage.getItem("ellca_user_nivel") ||
      localStorage.getItem("ellca_user_nivel") ||
      "operacional"
    );
  }

  function getSetoresAtual() {
    try {
      const raw = sessionStorage.getItem("ellca_user_setores") || "[]";
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(normalizarChave).filter(Boolean) : [];
    } catch (_) {
      return [];
    }
  }

  function registrarPerfilSessao(nomeUsuario, perfil) {
    if (!perfil) return;
    const limpo = {
      navbar: Array.isArray(perfil.navbar) && perfil.navbar.length ? perfil.navbar : [ROTA_HOME_PADRAO],
      cards: Array.isArray(perfil.cards) ? perfil.cards : []
    };

    if (nomeUsuario) {
      PERFIS_POR_NOME[nomeUsuario] = limpo;
      PERFIS_NORMALIZADOS[normalizar(nomeUsuario)] = limpo;
    }

    try {
      sessionStorage.setItem("ellca_navbar_permitido", JSON.stringify(limpo.navbar));
      sessionStorage.setItem("ellca_cards_permitidos", JSON.stringify(limpo.cards));
    } catch (_) {}
  }

  function lerSessaoSalva() {
    let navbar = null;
    let cards = null;
    try {
      const rawNav = sessionStorage.getItem("ellca_navbar_permitido");
      const rawCards = sessionStorage.getItem("ellca_cards_permitidos");
      if (rawNav) navbar = JSON.parse(rawNav);
      if (rawCards) cards = JSON.parse(rawCards);
    } catch (_) {}

    if (Array.isArray(navbar) || Array.isArray(cards)) {
      return {
        navbar: Array.isArray(navbar) && navbar.length ? navbar : [ROTA_HOME_PADRAO],
        cards: Array.isArray(cards) ? cards : []
      };
    }
    return null;
  }

  function getPerfil(nomeUsuario) {
    const daSessao = lerSessaoSalva();
    if (daSessao && !nomeUsuario) {
      return daSessao;
    }

    const nome = nomeUsuario || getUsuarioAtual();
    const chaveNormalizada = normalizar(nome);
    if (chaveNormalizada && PERFIS_NORMALIZADOS[chaveNormalizada]) {
      return PERFIS_NORMALIZADOS[chaveNormalizada];
    }

    if (daSessao) {
      return daSessao;
    }

    const setoresNorm = getSetoresAtual();
    if (normalizarChave(getNivelAtual()) === "gerencial" || setoresNorm.includes("todos") || setoresNorm.includes("*")) {
      return { navbar: ["*"], cards: ["*"] };
    }

    return {
      navbar: [ROTA_HOME_PADRAO, "dashboard.html", "planilha.html"],
      cards: setoresNorm.map(normalizar)
    };
  }

  // CONTROLE 1: NAVBAR / ROTAS
  function podeAcessarPagina(href, nomeUsuario) {
    const pagina = extrairPagina(href);
    if (
      !pagina ||
      pagina === "home.html" ||
      pagina === "index.html" ||
      pagina === "login.html"
    ) {
      return true;
    }

    const nivel = normalizarChave(getNivelAtual());
    const setores = getSetoresAtual();
    if (nivel === "gerencial" || setores.includes("todos")) {
      return true;
    }

    const perfil = getPerfil(nomeUsuario);
    const listaNav = (perfil.navbar || []).map(p => extrairPagina(p) || String(p).trim().toLowerCase());
    return listaNav.includes("*") || listaNav.includes(pagina);
  }

  // CONTROLE 2: CARD (aceita string ou objeto do portal-config.js)
  function podeAcessarCard(cardOuNome, nomeUsuario) {
    const nivel = normalizarChave(getNivelAtual());
    const setores = getSetoresAtual();
    if (nivel === "gerencial" || setores.includes("todos")) {
      return true;
    }

    if (
      global.ELLCA_PORTAL_CONFIG &&
      typeof global.ELLCA_PORTAL_CONFIG.cardPermitidoParaUsuario === "function" &&
      cardOuNome &&
      typeof cardOuNome === "object"
    ) {
      return global.ELLCA_PORTAL_CONFIG.cardPermitidoParaUsuario(cardOuNome, setores, nivel);
    }

    const nomeCard = typeof cardOuNome === "object" && cardOuNome !== null
      ? (cardOuNome.titulo || cardOuNome.chaveAcesso || cardOuNome.key || "")
      : cardOuNome;

    const perfil = getPerfil(nomeUsuario);
    const listaCards = (perfil.cards || []).map(normalizar);
    if (listaCards.includes("*")) return true;

    const cardNorm = normalizar(nomeCard);
    if (listaCards.includes(cardNorm)) return true;

    const chaveCardNorm = normalizarChave(nomeCard);
    return Boolean(chaveCardNorm && setores.includes(chaveCardNorm));
  }

  function bloquearCliqueSemAcesso(event) {
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.stopImmediatePropagation === "function") {
      event.stopImmediatePropagation();
    }
  }

  function aplicarNavbar() {
    document.querySelectorAll(".top-nav-link").forEach(link => {
      const href = link.getAttribute("href") || "";
      if (!href || href.trim() === "#") return;

      const liberado = podeAcessarPagina(href);
      link.classList.toggle("nav-sem-acesso", !liberado);
      link.setAttribute("aria-disabled", String(!liberado));

      link.removeEventListener("click", bloquearCliqueSemAcesso, true);

      if (!liberado) {
        link.setAttribute("tabindex", "-1");
        link.setAttribute("title", "Acesso não autorizado para o seu perfil");
        link.addEventListener("click", bloquearCliqueSemAcesso, true);
      } else {
        if (link.getAttribute("tabindex") === "-1") {
          link.removeAttribute("tabindex");
        }
        if (link.getAttribute("title") === "Acesso não autorizado para o seu perfil") {
          link.removeAttribute("title");
        }
      }
    });
  }

  function protegerPaginaAtual() {
    const autenticado = sessionStorage.getItem("ellca_auth") === "true";
    const atual = extrairPagina(window.location.pathname) || "index.html";

    if (!autenticado && atual !== "login.html" && atual !== "index.html") {
      window.location.replace(resolverCaminhoRaiz("login.html"));
      return;
    }

    if (autenticado && atual !== "login.html" && atual !== "index.html" && !podeAcessarPagina(atual)) {
      window.location.replace(resolverCaminhoRaiz(ROTA_HOME_PADRAO));
    }
  }

  protegerPaginaAtual();
  document.addEventListener("DOMContentLoaded", aplicarNavbar);

  return {
    PERFIS_POR_NOME,
    getPerfil,
    registrarPerfilSessao,
    podeAcessarPagina,
    podeAcessarCard,
    aplicarNavbar
  };
})(window);

