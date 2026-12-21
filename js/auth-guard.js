// js/auth-guard.js
window.ELLCA_ACCESS = (function (global) {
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

  // Fallback opcional para perfis administrativos
  const PERFIS_POR_NOME = {
    "Administrador": { navbar: ["todos"], cards: ["todos"] },
    "Rodrigo Lopes": { navbar: ["todos"], cards: ["todos"] },
    "Arioston Paixão": { navbar: ["todos"], cards: ["todos"] },
    "Jhonattan Alencar": { navbar: ["todos"], cards: ["todos"] }
  };

  function normalizar(txt) {
    return String(txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\w\s./-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toUpperCase();
  }

  function normalizarChave(txt) {
    return normalizar(txt).toLowerCase();
  }

  function listaEhTotal(lista) {
    return (lista || []).some(item => {
      const n = normalizarChave(item);
      return n === "todos" || n === "all" || n === "*";
    });
  }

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

  function temCallbackOAuthNaUrl() {
    const hash = String(window.location.hash || "");
    const search = String(window.location.search || "");
    return (
      /access_token=|refresh_token=|provider_token=|error_description=/i.test(hash) ||
      /[?&](code|error)=/i.test(search)
    );
  }

  function getUsuarioAtual() {
    return sessionStorage.getItem("ellca_user_name") || localStorage.getItem("ellca_user_name") || "";
  }

  function getNivelAtual() {
    return sessionStorage.getItem("ellca_user_nivel") || localStorage.getItem("ellca_user_nivel") || "operacional";
  }

  function lerListaStorage(chave) {
    try {
      const raw = sessionStorage.getItem(chave);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch (_) {
      return null;
    }
  }

  function registrarPerfilSessao(nomeUsuario, perfil) {
    if (!perfil) return;
    const limpo = {
      navbar: Array.isArray(perfil.navbar) && perfil.navbar.length ? perfil.navbar : ["home.html"],
      cards: Array.isArray(perfil.cards) ? perfil.cards : []
    };

    if (nomeUsuario) {
      PERFIS_POR_NOME[nomeUsuario] = limpo;
    }

    try {
      sessionStorage.setItem("ellca_navbar_permitido", JSON.stringify(limpo.navbar));
      sessionStorage.setItem("ellca_cards_permitidos", JSON.stringify(limpo.cards));
    } catch (_) {}
  }

  function getPerfil(nomeUsuario) {
    const navSessao = lerListaStorage("ellca_navbar_permitido");
    const cardsSessao = lerListaStorage("ellca_cards_permitidos");

    if (navSessao || cardsSessao) {
      return {
        navbar: navSessao && navSessao.length ? navSessao : ["home.html"],
        cards: cardsSessao || []
      };
    }

    const nome = nomeUsuario || getUsuarioAtual();
    const nomeNorm = normalizar(nome);
    const encontrado = Object.entries(PERFIS_POR_NOME).find(([k]) => normalizar(k) === nomeNorm);
    if (encontrado) return encontrado[1];

    if (normalizarChave(getNivelAtual()) === "gerencial") {
      return { navbar: ["todos"], cards: ["todos"] };
    }

    return { navbar: ["home.html"], cards: [] };
  }

  // CONTROLE 1: NAVBAR (verifica pelo nome do arquivo .html ou data-nav-key)
  function podeAcessarPagina(hrefOuKey, nomeUsuario) {
    const bruto = String(hrefOuKey || "").trim();
    if (!bruto || bruto === "#") return true;

    const pagina = extrairPagina(bruto);
    if (pagina === "home.html" || pagina === "index.html" || pagina === "login.html") {
      return true;
    }

    const perfil = getPerfil(nomeUsuario);
    if (normalizarChave(getNivelAtual()) === "gerencial" || listaEhTotal(perfil.navbar)) {
      return true;
    }

    const alvo = pagina || normalizarChave(bruto);
    const permitidos = (perfil.navbar || []).map(item => {
      const pag = extrairPagina(item);
      return pag || normalizarChave(item);
    });

    if (alvo === "supervisao.html" && permitidos.includes("supervisor.html")) return true;
    if (alvo === "supervisor.html" && permitidos.includes("supervisao.html")) return true;

    return permitidos.includes(alvo);
  }

  // CONTROLE 2: CARDS (verifica pelo título exato do card, key ou rota)
  function podeAcessarCard(cardOuNome, nomeUsuario) {
    if (!cardOuNome) return false;

    const perfil = getPerfil(nomeUsuario);
    if (normalizarChave(getNivelAtual()) === "gerencial" || listaEhTotal(perfil.cards)) {
      return true;
    }

    const permitidos = new Set((perfil.cards || []).map(normalizar));
    const isObj = typeof cardOuNome === "object" && cardOuNome !== null;
    const candidatos = isObj
      ? [cardOuNome.titulo, cardOuNome.title, cardOuNome.key, cardOuNome.id, cardOuNome.url]
      : [cardOuNome];

    return candidatos.some(cand => {
      if (!cand) return false;
      const norm = normalizar(cand);
      const pag = normalizar(extrairPagina(cand));
      return permitidos.has(norm) || (pag && permitidos.has(pag));
    });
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
      const navKey = link.getAttribute("data-nav-key") || "";
      const alvo = navKey || href;
      if (!alvo || alvo.trim() === "#") return;

      const liberado = podeAcessarPagina(alvo);
      link.classList.toggle("nav-sem-acesso", !liberado);
      link.classList.toggle("nav-bloqueado", !liberado);
      link.setAttribute("aria-disabled", String(!liberado));
      link.removeEventListener("click", bloquearCliqueSemAcesso, true);

      if (!liberado) {
        link.dataset.bloqueado = "1";
        link.setAttribute("tabindex", "-1");
        link.setAttribute("title", "Acesso não autorizado para o seu perfil");
        link.addEventListener("click", bloquearCliqueSemAcesso, true);
      } else {
        delete link.dataset.bloqueado;
        if (link.getAttribute("tabindex") === "-1") link.removeAttribute("tabindex");
        if (link.getAttribute("title") === "Acesso não autorizado para o seu perfil") {
          link.removeAttribute("title");
        }
      }
    });
  }

  function protegerPaginaAtual() {
    const autenticado = sessionStorage.getItem("ellca_auth") === "true";
    const atual = extrairPagina(window.location.pathname) || "index.html";

    // Permite que o callback OAuth do Supabase seja processado antes de redirecionar
    if (!autenticado && atual === "login.html" && temCallbackOAuthNaUrl()) {
      return;
    }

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
    aplicarNavbar,
    protegerPaginaAtual
  };
})(window);
