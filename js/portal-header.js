(function iniciarBarraPortalEllca() {
  if (document.getElementById("ellca-subpage-bar")) return;

  // 1. Lê usuário, tema e histórico salvos pelo portal.js
  function obterUsuario() {
    try {
      return (
        sessionStorage.getItem("ellca_user_name") ||
        localStorage.getItem("ellca_user_name") ||
        "Usuário ELLCA"
      );
    } catch {
      return "Usuário ELLCA";
    }
  }

  function formatarNomeSobrenome(nome) {
    const partes = String(nome || "").trim().replace(/[._-]+/g, " ").split(/\s+/).filter(Boolean);
    const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
    if (partes.length === 0) return "Usuário";
    if (partes.length === 1) return cap(partes[0]);
    return `${cap(partes[0])} ${cap(partes[partes.length - 1])}`;
  }

  function obterIniciais(nome) {
    const p = String(nome || "EL").trim().split(/\s+/).filter(Boolean);
    if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
    return (p[0][0] + p[p.length - 1][0]).toUpperCase();
  }

  function saudacaoAtual() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return "Bom dia";
    if (h >= 12 && h < 18) return "Boa tarde";
    return "Boa noite";
  }

  function obterTema() {
    try {
      return localStorage.getItem("ellca_portal_theme") || "dark";
    } catch {
      return "dark";
    }
  }

  // Descobre a página anterior no histórico do portal
  function voltarParaPortal() {
    const mapaPastas = {
      "home.html": "../home/home.html",
      "dashboard.html": "../dashboard/dashboard.html",
      "planilha.html": "../planilha/planilha.html",
      "supervisao.html": "../supervisao/supervisao.html",
      "supervisor.html": "../supervisao/supervisao.html",
      "gerencia.html": "../gerencia/gerencia.html",
      "organograma.html": "../organograma/organograma.html"
    };

    try {
      const hist = JSON.parse(sessionStorage.getItem("ellca_tab_history") || "[]");
      if (Array.isArray(hist) && hist.length > 0) {
        const atual = window.location.pathname.split("/").pop().toLowerCase();
        while (hist.length && hist[hist.length - 1].toLowerCase() === atual) hist.pop();
        const anterior = hist.pop();
        sessionStorage.setItem("ellca_tab_history", JSON.stringify(hist));
        if (anterior && mapaPastas[anterior.toLowerCase()]) {
          window.location.href = mapaPastas[anterior.toLowerCase()];
          return;
        }
      }
    } catch {}

    window.location.href = window.ELLCA_BACK_URL || "../home/home.html";
  }

  const usuarioCompleto = obterUsuario();
  const nomeCurto = formatarNomeSobrenome(usuarioCompleto);
  const iniciais = obterIniciais(usuarioCompleto);
  const tituloDash = document.body.dataset.dashTitle || document.title || "Dashboard ELLCA";
  const isLight = obterTema() === "light";

  // 2. Estilos isolados da barra (Dark & Light)
  const style = document.createElement("style");
  style.textContent = `
    #ellca-subpage-bar {
      position: sticky;
      top: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 18px;
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      background: ${isLight ? "rgba(255,255,255,0.96)" : "rgba(5, 9, 19, 0.94)"};
      color: ${isLight ? "#0b1f3a" : "#f8fafc"};
      border-bottom: 1px solid ${isLight ? "#d5e3f2" : "rgba(56, 189, 248, 0.28)"};
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
    }
    .ellca-bar-left, .ellca-bar-right {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .ellca-bar-btn-back {
      height: 32px;
      padding: 0 12px;
      border-radius: 999px;
      border: 1px solid ${isLight ? "#cbd5e1" : "rgba(96, 165, 250, 0.35)"};
      background: ${isLight ? "#f4f8fc" : "rgba(15, 23, 42, 0.9)"};
      color: ${isLight ? "#0b1f3a" : "#bfdbfe"};
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.2s ease;
    }
    .ellca-bar-btn-back:hover {
      background: linear-gradient(90deg, #0369a1, #06b6d4);
      border-color: #cffafe;
      color: #040d1e;
    }
    .ellca-bar-title {
      font-size: 12px;
      font-weight: 800;
      letter-spacing: 0.4px;
      text-transform: uppercase;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .ellca-bar-greeting {
      font-size: 11px;
      font-weight: 600;
      color: ${isLight ? "#1e3a5f" : "#cbd5e1"};
      white-space: nowrap;
    }
    .ellca-bar-greeting strong {
      color: ${isLight ? "#005596" : "#7dd3fc"};
      font-weight: 800;
    }
    .ellca-bar-clock {
      font-size: 11px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(52, 211, 153, 0.35);
      color: ${isLight ? "#067647" : "#34d399"};
      font-variant-numeric: tabular-nums;
    }
    .ellca-bar-avatar {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1.5px solid #06b6d4;
      background: ${isLight ? "#0b1f3a" : "rgba(15, 23, 42, 0.9)"};
      color: ${isLight ? "#ffffff" : "#cffafe"};
      font-size: 10px;
      font-weight: 800;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    @media (max-width: 680px) {
      .ellca-bar-greeting, .ellca-bar-clock { display: none; }
      #ellca-subpage-bar { padding: 8px 12px; }
    }
  `;
  document.head.appendChild(style);

  // 3. Injeta a barra no topo do <body>
  const bar = document.createElement("header");
  bar.id = "ellca-subpage-bar";
  bar.innerHTML = `
    <div class="ellca-bar-left">
      <button type="button" class="ellca-bar-btn-back" id="ellcaBtnVoltar">
        ← Voltar
      </button>
      <span class="ellca-bar-title">${tituloDash}</span>
    </div>
    <div class="ellca-bar-right">
      <span class="ellca-bar-greeting" id="ellcaGreetingText">
        ${saudacaoAtual()}, <strong>${nomeCurto}</strong>
      </span>
      <span class="ellca-bar-clock" id="ellcaBarClock">--:--</span>
      <span class="ellca-bar-avatar" title="${usuarioCompleto}">${iniciais}</span>
    </div>
  `;

  document.body.prepend(bar);

  document.getElementById("ellcaBtnVoltar").addEventListener("click", voltarParaPortal);

  function atualizarRelogio() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const clockEl = document.getElementById("ellcaBarClock");
    const greetEl = document.getElementById("ellcaGreetingText");
    if (clockEl) clockEl.textContent = `${hh}:${mm}`;
    if (greetEl) greetEl.innerHTML = `${saudacaoAtual()}, <strong>${nomeCurto}</strong>`;
  }

  atualizarRelogio();
  setInterval(atualizarRelogio, 1000);
})();
