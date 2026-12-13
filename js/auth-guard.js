// js/auth-guard.js
window.ELLCA_ACCESS = (function () {
  const PERFIS_POR_NOME = {
    "Administrador": {
      navbar: ["*"],
      cards: ["*"]
    },
    "Rodrigo Lopes": {
      navbar: ["*"],
      cards: ["*"]
    },
    "Arioston Paixão": {
      navbar: ["*"],
      cards: ["*"]
    },
    "Jhonattan Alencar": {
      navbar: ["*"],
      cards: ["*"]
    },
    "Adriana Costa": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["ALMOXARIFADO"]
    },
    "Adriano Leite": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html", "supervisao.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Elenilson Lima": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html", "supervisao.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Jadison Santos": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html", "supervisao.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "BACKOFFICE", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Janilson Vieira": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html", "supervisao.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "José Amiel": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html", "supervisao.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Júlio Moura": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html", "supervisao.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PRODUÇÃO DE CAMPO", "ESTRUTURA OPERACIONAL", "PRODUTIVIDADE", "ESTRUTURA", "PROGRAMAÇÃO"]
    },
    "Fábio Lima": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html", "supervisao.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PROJETO", "PROGRAMAÇÃO"]
    },
    "Suellem Lopes": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "supervisor.html", "supervisao.html"],
      cards: ["PROGRAMAÇÃO DE CAMPO", "PROJETO", "PROGRAMAÇÃO"]
    },
    "Ana Carolina": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["BACKOFFICE"]
    },
    "Daniel Pantoja": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["BACKOFFICE"]
    },
    "Gladson Afonso": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["BACKOFFICE"]
    },
    "Eduarda Ribeiro": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "organograma.html"],
      cards: ["RH", "DP"]
    },
    "Andreza Gomes": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "organograma.html"],
      cards: ["RH", "DP"]
    },
    "Vanessa Oliveira": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "organograma.html"],
      cards: ["RH", "DP"]
    },
    "Wellington Pantoja": {
      navbar: ["home.html", "dashboard.html", "planilha.html", "organograma.html"],
      cards: ["RH", "DP"]
    },
    "Alex Sandro": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["FROTA"]
    },
    "Jacqueline Pimentel": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["INFRAESTRUTURA"]
    },
    "Fernanda Dantas": {
      navbar: ["home.html", "dashboard.html", "planilha.html"],
      cards: ["INFRAESTRUTURA"]
    }
  };

  const PERFIS_NORMALIZADOS = Object.entries(PERFIS_POR_NOME).reduce((acc, [chave, valor]) => {
    acc[normalizar(chave)] = valor;
    return acc;
  }, {});

  function normalizar(txt) {
    return String(txt || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toUpperCase();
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

    const subpastasConhecidas = ["home", "dashboard", "planilha", "supervisao", "gerencia", "organograma", "js", "css"];
    const indiceSubpasta = diretorios.findIndex(dir =>
      subpastasConhecidas.includes(String(dir).toLowerCase())
    );

    if (indiceSubpasta !== -1) {
      const profundidade = diretorios.length - indiceSubpasta;
      return "../".repeat(profundidade) + arquivoAlvo;
    }

    return arquivoAlvo;
  }
  }

  function getUsuarioAtual() {
    return (
      sessionStorage.getItem("ellca_user_name") ||
      localStorage.getItem("ellca_user_name") ||
      ""
    );
  }

  function registrarPerfilSessao(nomeUsuario, perfil) {
    if (!nomeUsuario || !perfil) return;
    const limpo = {
      navbar: Array.isArray(perfil.navbar) && perfil.navbar.length ? perfil.navbar : ["home.html"],
      cards: Array.isArray(perfil.cards) ? perfil.cards : []
    };
    PERFIS_POR_NOME[nomeUsuario] = limpo;
    PERFIS_NORMALIZADOS[normalizar(nomeUsuario)] = limpo;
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
        navbar: Array.isArray(navbar) && navbar.length ? navbar : ["home.html"],
        cards: Array.isArray(cards) ? cards : []
      };
    }
    return null;
  }

  function getPerfil(nomeUsuario) {
    const nome = nomeUsuario || getUsuarioAtual();
    if (!nomeUsuario && nome) {
      const daSessao = lerSessaoSalva();
      if (daSessao) return daSessao;
    }

    const chaveNormalizada = normalizar(nome);
    if (chaveNormalizada && PERFIS_NORMALIZADOS[chaveNormalizada]) {
      return PERFIS_NORMALIZADOS[chaveNormalizada];
    }

    try {
      const setores = JSON.parse(sessionStorage.getItem("ellca_user_setores") || "[]");
      const setoresNorm = Array.isArray(setores) ? setores.map(normalizar) : [];
      if (setoresNorm.includes("TODOS") || setoresNorm.includes("*")) {
        return { navbar: ["*"], cards: ["*"] };
      }
      return {
        navbar: ["home.html", "dashboard.html", "planilha.html"],
        cards: setoresNorm
      };
    } catch (_) {
      return { navbar: ["home.html"], cards: [] };
    }
  }

  // CONTROLE 1: NAVBAR / ROTAS
  function podeAcessarPagina(href, nomeUsuario) {
    const pagina = extrairPagina(href);
    if (!pagina || pagina === "home.html" || pagina === "index.html" || pagina === "login.html") {
      return true;
    }

    const perfil = getPerfil(nomeUsuario);
    const listaNav = (perfil.navbar || []).map(p => extrairPagina(p) || String(p).trim().toLowerCase());
    return listaNav.includes("*") || listaNav.includes(pagina);
  }

  // CONTROLE 2: NOME DO CARD
  function podeAcessarCard(nomeCard, nomeUsuario) {
    const perfil = getPerfil(nomeUsuario);
    const listaCards = (perfil.cards || []).map(normalizar);
    if (listaCards.includes("*")) return true;
    return listaCards.includes(normalizar(nomeCard));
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
      window.location.replace(resolverCaminhoRaiz("home.html"));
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
})();
