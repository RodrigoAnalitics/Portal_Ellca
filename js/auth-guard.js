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
    "Administrador": { navbar: ["*"], cards: ["*"] },
    "Rodrigo Lopes": { navbar: ["*"], cards: ["*"] },
    "Arioston Paixão": { navbar: ["*"], cards: ["*"] },
    "Jhonattan Alencar": { navbar: ["*"], cards: ["*"] }
  };

  // Tabela canônica que unifica Navbar (rotas/data-nav-key) e Cards da Home (singular/plural/sinônimos)
  const MODULOS_CANONICOS = {
    HOME: {
      paginas: ["home.html", "index.html"],
      tokens: ["HOME", "INICIO", "PORTAL"]
    },
    DASHBOARD: {
      paginas: ["dashboard.html"],
      tokens: ["DASHBOARD", "DASHBOARDS", "BI", "BI_DADOS"]
    },
    PLANILHA: {
      paginas: ["planilha.html"],
      tokens: ["PLANILHA", "PLANILHAS", "BANCO DE DADOS", "BANCO_DADOS", "BASE DE DADOS"]
    },
    SUPERVISOR: {
      paginas: ["supervisao.html", "supervisor.html"],
      tokens: ["SUPERVISOR", "SUPERVISAO", "CAMPO"]
    },
    GERENCIA: {
      paginas: ["gerencia.html"],
      tokens: ["GERENCIA", "GERENCIAL", "DIRETORIA", "EXECUTIVO"]
    },
    ORGANOGRAMA: {
      paginas: ["organograma.html"],
      tokens: ["ORGANOGRAMA", "EQUIPE", "COLABORADORES"]
    }
  };

  // Aliases para cards internos (subpáginas)
  const ALIAS_CARDS_INTERNOS = {
    "PROGRAMACAO DE CAMPO": ["ORDEM DE SERVICOS (OS)", "PROGRAMACAO", "PROGRAMACAO.HTML"],
    "PROGRAMACAO": ["ORDEM DE SERVICOS (OS)", "PROGRAMACAO DE CAMPO", "PROGRAMACAO.HTML"],
    "PRODUCAO DE CAMPO": ["PRODUCAO", "PRODUTIVIDADE", "PRODUCAO.HTML"],
    "PRODUTIVIDADE": ["PRODUCAO", "PRODUCAO DE CAMPO", "PRODUCAO.HTML"],
    "ESTRUTURA OPERACIONAL": ["ESTRUTURA", "ESTRUTURA.HTML"],
    "ESTRUTURA": ["ESTRUTURA", "ESTRUTURA OPERACIONAL", "ESTRUTURA.HTML"],
    "ALMOX. EPI/EPC": ["ALMOXARIFADO EPI / EPC", "ALMOX_EPI_EPC", "ALMOX_EPI_EPC.HTML"],
    "ALMOXARIFADO EPI / EPC": ["ALMOX. EPI/EPC", "ALMOX_EPI_EPC", "ALMOX_EPI_EPC.HTML"]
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

  const PERFIS_NORMALIZADOS = Object.entries(PERFIS_POR_NOME).reduce((acc, [chave, valor]) => {
    acc[normalizar(chave)] = valor;
    return acc;
  }, {});

  // Índices reversos para descoberta instantânea do módulo canônico
  const MAPA_PAGINA_PARA_MODULO = {};
  const MAPA_TOKEN_PARA_MODULO = {};

  Object.entries(MODULOS_CANONICOS).forEach(([chaveCanonica, def]) => {
    MAPA_TOKEN_PARA_MODULO[normalizar(chaveCanonica)] = chaveCanonica;
    (def.paginas || []).forEach(pag => {
      MAPA_PAGINA_PARA_MODULO[pag.toLowerCase()] = chaveCanonica;
      MAPA_TOKEN_PARA_MODULO[normalizar(pag)] = chaveCanonica;
    });
    (def.tokens || []).forEach(tok => {
      MAPA_TOKEN_PARA_MODULO[normalizar(tok)] = chaveCanonica;
    });
  });

  function identificarModuloCanonico(valor) {
    const bruto = String(valor || "").trim();
    if (!bruto || bruto === "#") return null;

    const pagina = extrairPagina(bruto);
    if (pagina && MAPA_PAGINA_PARA_MODULO[pagina]) {
      return MAPA_PAGINA_PARA_MODULO[pagina];
    }

    const norm = normalizar(bruto);
    if (MAPA_TOKEN_PARA_MODULO[norm]) {
      return MAPA_TOKEN_PARA_MODULO[norm];
    }

    return null;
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
    if (
      normalizarChave(getNivelAtual()) === "gerencial" ||
      setoresNorm.includes("todos") ||
      setoresNorm.includes("*")
    ) {
      return { navbar: ["*"], cards: ["*"] };
    }

    // Sem perfil explícito na sessão: libera apenas Home por padrão
    return {
      navbar: [ROTA_HOME_PADRAO],
      cards: setoresNorm.map(normalizar)
    };
  }

  function usuarioTemAcessoTotal(nomeUsuario) {
    const nivel = normalizarChave(getNivelAtual());
    const setores = getSetoresAtual();
    if (nivel === "gerencial" || setores.includes("todos") || setores.includes("*")) {
      return true;
    }
    const perfil = getPerfil(nomeUsuario);
    const nav = (perfil.navbar || []).map(normalizar);
    const cards = (perfil.cards || []).map(normalizar);
    return nav.includes("*") || cards.includes("*");
  }

  // Coleta o conjunto unificado de Módulos Canônicos (HOME, DASHBOARD, PLANILHA, SUPERVISOR, GERENCIA, ORGANOGRAMA)
  function obterModulosCanonicosLiberados(nomeUsuario) {
    const liberados = new Set(["HOME"]);
    const perfil = getPerfil(nomeUsuario);
    const setores = getSetoresAtual();

    const fontes = [
      ...(perfil.navbar || []),
      ...(perfil.cards || []),
      ...setores
    ];

    fontes.forEach(item => {
      const mod = identificarModuloCanonico(item);
      if (mod) liberados.add(mod);
    });

    return liberados;
  }

  // CONTROLE 1: NAVBAR / ROTAS (aceita href ou data-nav-key)
  function podeAcessarPagina(hrefOuKey, nomeUsuario) {
    const bruto = String(hrefOuKey || "").trim();
    if (!bruto || bruto === "#") return true;

    const pagina = extrairPagina(bruto);
    if (
      pagina === "home.html" ||
      pagina === "index.html" ||
      pagina === "login.html"
    ) {
      return true;
    }

    if (usuarioTemAcessoTotal(nomeUsuario)) {
      return true;
    }

    // Verifica pelo módulo canônico unificado (espelha Navbar <-> Cards principais)
    const moduloCanonico = identificarModuloCanonico(bruto);
    if (moduloCanonico) {
      return obterModulosCanonicosLiberados(nomeUsuario).has(moduloCanonico);
    }

    // Fallback para rotas específicas (ex.: sub-dashboards)
    const perfil = getPerfil(nomeUsuario);
    const listaNav = (perfil.navbar || []).map(p => extrairPagina(p) || normalizarChave(p));
    const listaCards = (perfil.cards || []).map(p => extrairPagina(p) || normalizarChave(p));
    const alvo = pagina || normalizarChave(bruto);

    return listaNav.includes(alvo) || listaCards.includes(alvo);
  }

  function expandirAliasesCard(token) {
    const t = normalizar(token);
    const set = new Set([t]);
    if (ALIAS_CARDS_INTERNOS[t]) {
      ALIAS_CARDS_INTERNOS[t].forEach(a => set.add(normalizar(a)));
    }
    Object.entries(ALIAS_CARDS_INTERNOS).forEach(([chave, vals]) => {
      if (vals.map(normalizar).includes(t)) {
        set.add(normalizar(chave));
      }
    });
    return set;
  }

  // CONTROLE 2: CARD (aceita string ou objeto de card do portal.js / portal-config.js)
  function podeAcessarCard(cardOuNome, nomeUsuario) {
    if (!cardOuNome) return false;

    if (usuarioTemAcessoTotal(nomeUsuario)) {
      return true;
    }

    const isObj = typeof cardOuNome === "object" && cardOuNome !== null;
    const candidatos = isObj
      ? [
          cardOuNome.key,
          cardOuNome.id,
          cardOuNome.titulo,
          cardOuNome.title,
          cardOuNome.chaveAcesso,
          cardOuNome.url,
          cardOuNome.href
        ].filter(Boolean)
      : [cardOuNome];

    // 1. Se o card corresponde a um módulo principal do Navbar (ex.: Dashboards, Banco de Dados/Planilha, Supervisor, Gerência, Organograma),
    // usa exatamente a mesma regra do Navbar para garantir 100% de paridade.
    for (const cand of candidatos) {
      const modCanonico = identificarModuloCanonico(cand);
      if (modCanonico) {
        return obterModulosCanonicosLiberados(nomeUsuario).has(modCanonico);
      }
    }

    // 2. Se houver regra customizada no portal-config.js para cards internos
    const nivel = normalizarChave(getNivelAtual());
    const setores = getSetoresAtual();
    if (
      global.ELLCA_PORTAL_CONFIG &&
      typeof global.ELLCA_PORTAL_CONFIG.cardPermitidoParaUsuario === "function" &&
      isObj
    ) {
      return global.ELLCA_PORTAL_CONFIG.cardPermitidoParaUsuario(cardOuNome, setores, nivel);
    }

    // 3. Verificação granular para cards internos (dentro de dashboard, planilha, supervisao, gerencia)
    const perfil = getPerfil(nomeUsuario);
    const tokensPermitidos = new Set();
    (perfil.cards || []).forEach(c => {
      expandirAliasesCard(c).forEach(exp => tokensPermitidos.add(exp));
    });

    if (isObj) {
      candidatos.push(cardOuNome.classificacao, cardOuNome.categoria);
    }

    const candidatosNorm = candidatos
      .filter(Boolean)
      .flatMap(c => {
        const n = normalizar(c);
        const arq = normalizar(extrairPagina(c));
        return arq && arq !== n ? [n, arq] : [n];
      });

    if (candidatosNorm.some(cand => tokensPermitidos.has(cand))) {
      return true;
    }

    // Fallback por setor do colaborador
    return candidatosNorm.some(cand => setores.includes(cand.toLowerCase()));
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
    MODULOS_CANONICOS,
    identificarModuloCanonico,
    getPerfil,
    registrarPerfilSessao,
    podeAcessarPagina,
    podeAcessarCard,
    aplicarNavbar
  };
})(window);
