<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Ellca — Executive Suite · Estrutura & Frota</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2"></script>
  <style>
    @property --border-angle {
      syntax: "<angle>";
      initial-value: 0deg;
      inherits: false;
    }

    @keyframes borderGlide {
      to { --border-angle: 360deg; }
    }

    *, *::before, *::after {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* ================= VARIÁVEIS DE TEMA (DARK OBSIDIAN & LIGHT EXECUTIVE) ================= */
    :root {
      --bg-canvas: #03060c;
      --bg-glow-1: rgba(37, 99, 235, 0.16);
      --bg-glow-2: rgba(14, 165, 233, 0.09);
      --surface-primary: rgba(9, 14, 26, 0.90);
      --surface-secondary: rgba(14, 21, 38, 0.94);
      --surface-input: #050914;
      --surface-hover: rgba(56, 189, 248, 0.10);
      --border-subtle: rgba(255, 255, 255, 0.08);
      --border-strong: rgba(56, 189, 248, 0.32);
      --text-primary: #f8fafc;
      --text-secondary: #cbd5e1;
      --text-muted: #94a3b8;
      --accent-primary: #38bdf8;
      --accent-secondary: #2563eb;
      --accent-emerald: #34d399;
      --accent-amber: #fbbf24;
      --accent-rose: #f87171;
      --accent-indigo: #818cf8;
      --shadow-card: 0 14px 32px rgba(0, 0, 0, 0.65);
      --shadow-floating: 0 18px 40px rgba(0, 0, 0, 0.85);
      --chart-grid: rgba(255, 255, 255, 0.05);
      --chart-tick: #94a3b8;
      --ring-track: rgba(15, 23, 42, 0.78);
      --logo-filter: none;
    }

    body.theme-light {
      --bg-canvas: #f1f5f9;
      --bg-glow-1: rgba(37, 99, 235, 0.06);
      --bg-glow-2: rgba(14, 165, 233, 0.05);
      --surface-primary: rgba(255, 255, 255, 0.96);
      --surface-secondary: #f8fafc;
      --surface-input: #f8fafc;
      --surface-hover: rgba(37, 99, 235, 0.06);
      --border-subtle: rgba(15, 23, 42, 0.09);
      --border-strong: rgba(37, 99, 235, 0.28);
      --text-primary: #0f172a;
      --text-secondary: #334155;
      --text-muted: #64748b;
      --accent-primary: #0284c7;
      --accent-secondary: #1d4ed8;
      --accent-emerald: #059669;
      --accent-amber: #d97706;
      --accent-rose: #dc2626;
      --accent-indigo: #4f46e5;
      --shadow-card: 0 8px 24px rgba(15, 23, 42, 0.06);
      --shadow-floating: 0 16px 36px rgba(15, 23, 42, 0.14);
      --chart-grid: rgba(15, 23, 42, 0.06);
      --chart-tick: #64748b;
      --ring-track: rgba(226, 232, 240, 0.85);
      --logo-filter: drop-shadow(0 1px 2px rgba(15, 23, 42, 0.15));
    }

    body {
      background-color: var(--bg-canvas);
      background-image:
        radial-gradient(ellipse 80% 45% at 50% -5%, var(--bg-glow-1) 0%, transparent 65%),
        radial-gradient(ellipse 60% 35% at 90% 10%, var(--bg-glow-2) 0%, transparent 60%);
      color: var(--text-primary);
      min-height: 100vh;
      padding: 14px 20px 24px;
      overflow-x: hidden;
      transition: background-color 0.28s ease, color 0.28s ease;
    }

    .tabular { font-variant-numeric: tabular-nums; }
    .font-display { font-family: 'Plus Jakarta Sans', 'Inter', sans-serif; }

    /* ================= SVG DUOTONE & CRISP GEOMETRY ================= */
    .svg-icon {
      display: inline-block;
      flex-shrink: 0;
      vertical-align: middle;
      shape-rendering: geometricPrecision;
    }

    .svg-duotone {
      fill: none;
      stroke: currentColor;
      stroke-width: 1.75;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .svg-duotone-fill {
      fill: currentColor;
      stroke: none;
    }

    .svg-duotone-soft {
      fill: currentColor;
      fill-opacity: 0.16;
      stroke: currentColor;
      stroke-width: 1.65;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    ::-webkit-scrollbar { width: 6px; height: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: rgba(100, 116, 139, 0.35); border-radius: 999px; }

    .dashboard-container {
      max-width: 1480px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* ================= TOOLTIP FLUTUANTE GERENCIAL ================= */
    #ellcaModernTooltip {
      position: fixed;
      pointer-events: none;
      z-index: 9999;
      min-width: 205px;
      max-width: 280px;
      padding: 11px 14px;
      border-radius: 12px;
      background: var(--surface-secondary);
      backdrop-filter: blur(18px) saturate(150%);
      -webkit-backdrop-filter: blur(18px) saturate(150%);
      border: 1px solid var(--border-strong);
      box-shadow: var(--shadow-floating);
      color: var(--text-primary);
      font-size: 11.5px;
      opacity: 0;
      transform: translateY(6px) scale(0.97);
      transition: opacity 0.15s ease, transform 0.15s ease;
    }

    #ellcaModernTooltip.visible {
      opacity: 1;
      transform: translateY(0) scale(1);
    }

    .tt-header {
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      color: var(--accent-primary);
      padding-bottom: 6px;
      margin-bottom: 6px;
      border-bottom: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .tt-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-top: 4px;
    }

    .tt-label-wrap {
      display: inline-flex;
      align-items: center;
      gap: 7px;
      color: var(--text-secondary);
      font-weight: 600;
      font-size: 11px;
    }

    .tt-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; }
    .tt-val { font-weight: 800; color: var(--text-primary); font-variant-numeric: tabular-nums; font-size: 11.5px; }

    .tt-footer-pill {
      margin-top: 7px;
      padding-top: 6px;
      border-top: 1px solid var(--border-subtle);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 10px;
      color: var(--text-muted);
      font-weight: 700;
    }

    /* ================= NAVBAR DO PORTAL COM LOGO NO CANTO SUPERIOR ESQUERDO ================= */
    .top-navbar-collapse {
      max-height: 84px;
      opacity: 1;
      transform: translateY(0);
      overflow: hidden;
      transition: max-height 0.28s ease, opacity 0.22s ease, transform 0.25s ease, margin 0.25s ease;
    }

    body.menu-hidden .top-navbar-collapse {
      max-height: 0;
      opacity: 0;
      transform: translateY(-8px);
      pointer-events: none;
      margin-bottom: -16px;
    }

    .top-navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding: 9px 16px;
      border-radius: 15px;
      background: var(--surface-primary);
      border: 1px solid var(--border-subtle);
      box-shadow: var(--shadow-card);
    }

    .nav-brand-side {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }

    .brand-logo {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      color: var(--text-primary);
      font-weight: 800;
      font-size: 16px;
      padding: 2px 4px;
      border-radius: 8px;
      transition: transform 0.18s ease;
    }

    .brand-logo:hover { transform: scale(1.02); }

    .brand-logo img {
      height: 36px;
      width: auto;
      max-width: 155px;
      object-fit: contain;
      display: block;
      filter: var(--logo-filter);
    }

    .brand-fallback {
      display: none;
      align-items: center;
      gap: 6px;
      font-weight: 800;
      font-size: 18px;
      color: var(--accent-primary);
    }

    .nav-divider {
      width: 1px;
      height: 22px;
      background: var(--border-subtle);
    }

    .module-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 11px;
      border-radius: 999px;
      background: rgba(56, 189, 248, 0.11);
      border: 1px solid var(--border-strong);
      color: var(--accent-primary);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }

    .module-pill .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent-primary);
      box-shadow: 0 0 8px var(--accent-primary);
    }

    .nav-links-side {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
    }

    .top-nav-link {
      text-decoration: none;
      color: var(--text-secondary);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.35px;
      text-transform: uppercase;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 10px;
      border-radius: 8px;
      border: 1px solid transparent;
      transition: all 0.18s ease;
    }

    .top-nav-link:hover, .top-nav-link.active {
      color: var(--accent-primary);
      background: var(--surface-hover);
      border-color: var(--border-strong);
    }

    .btn-theme-toggle {
      height: 31px;
      padding: 0 12px;
      border-radius: 8px;
      border: 1px solid var(--border-strong);
      background: var(--surface-secondary);
      color: var(--text-primary);
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.35px;
      text-transform: uppercase;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.18s ease;
    }

    .btn-theme-toggle:hover {
      border-color: var(--accent-primary);
      color: var(--accent-primary);
    }

    .btn-portal-menu {
      height: 31px;
      padding: 0 11px;
      border-radius: 8px;
      border: 1px solid var(--border-subtle);
      background: var(--surface-secondary);
      color: var(--text-primary);
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: all 0.18s ease;
    }

    .btn-portal-menu:hover { border-color: var(--accent-primary); color: var(--accent-primary); }

    .btn-back-circle {
      width: 31px;
      height: 31px;
      border-radius: 50%;
      border: 1px solid var(--border-subtle);
      background: var(--surface-secondary);
      color: var(--text-primary);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 11px;
      transition: all 0.18s ease;
    }

    .btn-back-circle:hover { border-color: var(--accent-primary); color: var(--accent-primary); }

    /* ================= BANNER EXECUTIVO (HERO) ================= */
    .hero-banner {
      position: relative;
      border-radius: 16px;
      padding: 16px 20px;
      background: var(--surface-primary);
      border: 1px solid var(--border-strong);
      box-shadow: var(--shadow-card);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .hero-top-split {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px;
    }

    .hero-title-row {
      display: flex;
      align-items: center;
      gap: 13px;
    }

    .hero-logo-box {
      height: 44px;
      padding: 0 12px;
      border-radius: 11px;
      background: var(--surface-secondary);
      border: 1px solid var(--border-strong);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .hero-logo-box img {
      height: 28px;
      width: auto;
      object-fit: contain;
      filter: var(--logo-filter);
    }

    .hero-main-title {
      font-size: 17px;
      font-weight: 800;
      letter-spacing: -0.2px;
      color: var(--text-primary);
      text-transform: uppercase;
    }

    .hero-subtitle {
      font-size: 11.5px;
      color: var(--text-muted);
      margin-top: 2px;
      font-weight: 500;
    }

    /* HEALTH SCORE EXECUTIVO NO HERO */
    .exec-health-pill {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 7px 14px;
      border-radius: 12px;
      background: var(--surface-secondary);
      border: 1px solid var(--border-subtle);
    }

    .exec-health-score {
      font-size: 20px;
      font-weight: 800;
      color: var(--accent-emerald);
      line-height: 1;
    }

    .exec-health-meta {
      display: flex;
      flex-direction: column;
      gap: 1px;
    }

    .exec-health-label {
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 0.45px;
      text-transform: uppercase;
      color: var(--text-muted);
    }

    .exec-health-sub {
      font-size: 11px;
      font-weight: 700;
      color: var(--text-primary);
    }

    .hero-actions-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding-top: 11px;
      border-top: 1px solid var(--border-subtle);
    }

    .live-badge {
      height: 31px;
      padding: 0 11px;
      border-radius: 8px;
      background: rgba(16, 185, 129, 0.12);
      border: 1px solid rgba(52, 211, 153, 0.34);
      color: var(--accent-emerald);
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .hero-btn {
      height: 31px;
      padding: 0 13px;
      border-radius: 8px;
      font-size: 10.5px;
      font-weight: 800;
      letter-spacing: 0.35px;
      text-transform: uppercase;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-decoration: none;
      transition: all 0.18s ease;
    }

    .hero-btn-blue {
      background: rgba(37, 99, 235, 0.14);
      border: 1px solid rgba(59, 130, 246, 0.36);
      color: var(--accent-primary);
    }

    .hero-btn-blue:hover { background: var(--accent-secondary); color: #ffffff; }

    .hero-btn-cyan {
      background: rgba(14, 165, 233, 0.12);
      border: 1px solid rgba(56, 189, 248, 0.35);
      color: var(--accent-primary);
    }

    .hero-btn-cyan:hover { background: var(--accent-primary); color: #ffffff; }

    .hero-btn-menu-toggle {
      background: rgba(16, 185, 129, 0.15);
      border: 1px solid rgba(52, 211, 153, 0.40);
      color: var(--accent-emerald);
    }

    body.menu-hidden .hero-btn-menu-toggle {
      background: rgba(37, 99, 235, 0.18);
      border-color: rgba(59, 130, 246, 0.40);
      color: var(--accent-primary);
    }

    .hero-btn-gold {
      background: rgba(245, 158, 11, 0.13);
      border: 1px solid rgba(251, 191, 36, 0.42);
      color: var(--accent-amber);
    }

    .hero-btn-gold:hover { background: var(--accent-amber); color: #0f172a; }

    .mode-switch-group {
      margin-left: auto;
      display: inline-flex;
      background: var(--surface-input);
      border: 1px solid var(--border-subtle);
      border-radius: 9px;
      padding: 2px;
      gap: 2px;
    }

    .mode-btn {
      height: 26px;
      padding: 0 11px;
      border: none;
      border-radius: 7px;
      background: transparent;
      color: var(--text-muted);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.35px;
      text-transform: uppercase;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      transition: all 0.18s ease;
    }

    .mode-btn.active {
      background: linear-gradient(90deg, var(--accent-secondary), var(--accent-primary));
      color: #ffffff;
    }

    .btn-chart-label {
      height: 22px;
      padding: 0 8px;
      border-radius: 6px;
      background: rgba(56, 189, 248, 0.12);
      border: 1px solid var(--border-strong);
      color: var(--accent-primary);
      font-size: 9.5px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      transition: all 0.18s ease;
    }

    .btn-chart-label.off {
      background: transparent;
      border-color: var(--border-subtle);
      color: var(--text-muted);
    }

    /* ================= PAINEL DE FILTROS ================= */
    .filters-collapse {
      max-height: 360px;
      opacity: 1;
      overflow: visible;
      transition: max-height 0.28s ease, opacity 0.22s ease, margin 0.25s ease;
      position: relative;
      z-index: 40;
    }

    body.menu-hidden .filters-collapse {
      max-height: 0;
      opacity: 0;
      overflow: hidden;
      pointer-events: none;
      margin-bottom: -16px;
    }

    .filters-panel {
      background: var(--surface-primary);
      border: 1px solid var(--border-subtle);
      border-radius: 15px;
      padding: 13px 16px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      box-shadow: var(--shadow-card);
    }

    .filters-grid-top {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 10px;
    }

    .filters-grid-bottom {
      display: flex;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 10px;
    }

    .filter-field {
      display: flex;
      flex-direction: column;
      gap: 5px;
      position: relative;
    }

    .filter-field label {
      font-size: 9.5px;
      font-weight: 800;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      text-transform: uppercase;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .filter-field label i,
    .filter-field label svg { color: var(--accent-primary); }

    .filter-control {
      height: 34px;
      border-radius: 8px;
      background: var(--surface-input);
      border: 1px solid var(--border-subtle);
      color: var(--text-primary);
      font-size: 11.5px;
      font-weight: 600;
      padding: 0 10px;
      outline: none;
      width: 100%;
    }

    .filter-control:focus { border-color: var(--accent-primary); }

    .multi-select-trigger {
      height: 34px;
      border-radius: 8px;
      background: var(--surface-input);
      border: 1px solid var(--border-subtle);
      color: var(--text-primary);
      font-size: 11.5px;
      font-weight: 600;
      padding: 0 10px;
      width: 100%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      text-align: left;
      transition: border-color 0.18s ease;
    }

    .multi-select-trigger:hover, .multi-select-trigger.open { border-color: var(--accent-primary); }
    .multi-select-trigger span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

    .multi-select-dropdown {
      position: absolute;
      top: calc(100% + 5px);
      left: 0;
      min-width: 230px;
      width: 100%;
      max-height: 255px;
      border-radius: 11px;
      background: var(--surface-secondary);
      border: 1px solid var(--border-strong);
      box-shadow: var(--shadow-floating);
      padding: 7px;
      z-index: 120;
      display: none;
      flex-direction: column;
      gap: 5px;
    }

    .multi-select-dropdown.open { display: flex; }

    .multi-select-actions {
      display: flex;
      gap: 6px;
      padding-bottom: 5px;
      border-bottom: 1px solid var(--border-subtle);
    }

    .multi-select-mini-btn {
      flex: 1;
      height: 24px;
      border-radius: 6px;
      border: 1px solid var(--border-strong);
      background: rgba(56, 189, 248, 0.12);
      color: var(--accent-primary);
      font-size: 10px;
      font-weight: 700;
      cursor: pointer;
    }

    .multi-select-mini-btn.uncheck {
      border-color: var(--border-subtle);
      background: transparent;
      color: var(--text-muted);
    }

    .multi-select-list {
      overflow-y: auto;
      max-height: 185px;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .multi-select-option {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 5px 7px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-secondary);
      cursor: pointer;
    }

    .multi-select-option:hover { background: var(--surface-hover); color: var(--text-primary); }

    .multi-select-option input[type="checkbox"] {
      accent-color: var(--accent-primary);
      width: 13px;
      height: 13px;
      cursor: pointer;
    }

    .btn-clear-filters {
      height: 34px;
      padding: 0 14px;
      border-radius: 8px;
      background: rgba(239, 68, 68, 0.12);
      border: 1px solid rgba(248, 113, 113, 0.34);
      color: var(--accent-rose);
      font-size: 10.5px;
      font-weight: 800;
      text-transform: uppercase;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .btn-clear-filters:hover { background: var(--accent-rose); color: #ffffff; }

    .dias-badges-group {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }

    .dias-badge-item {
      height: 34px;
      padding: 0 12px;
      border-radius: 8px;
      background: rgba(37, 99, 235, 0.12);
      border: 1px solid rgba(59, 130, 246, 0.30);
      color: var(--accent-primary);
      font-size: 11px;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .dias-badge-item.worked {
      background: rgba(16, 185, 129, 0.12);
      border-color: rgba(52, 211, 153, 0.30);
      color: var(--accent-emerald);
    }

    /* ================= CARDS COM BORDA SUTIL E SUPORTE DUAL-THEME ================= */
    .card-3d-wrap { perspective: 1400px; height: 100%; }

    .card-surface {
      --border-glow: #38bdf8;
      --border-soft: #1d4ed8;
      position: relative;
      border-radius: 16px;
      background: var(--surface-primary);
      border: 1px solid var(--border-subtle);
      box-shadow: var(--shadow-card);
      transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
      transition: transform 0.3s ease-out, border-color 0.25s ease, background 0.28s ease;
      height: 100%;
    }

    .card-surface:hover { border-color: var(--border-strong); }

    body:not(.theme-light) .card-surface::before {
      content: "";
      position: absolute;
      inset: -1px;
      border-radius: 17px;
      padding: 1px;
      background: conic-gradient(
        from var(--border-angle),
        transparent 0deg,
        transparent 295deg,
        var(--border-soft) 322deg,
        var(--border-glow) 346deg,
        transparent 360deg
      );
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      animation: borderGlide 14s linear infinite;
      opacity: 0.40;
      pointer-events: none;
    }

    body:not(.theme-light) .card-surface:hover::before { opacity: 0.78; }

    .card-surface.kpi-tint-total { --border-glow: #38bdf8; --border-soft: #0284c7; border-top: 2px solid var(--accent-primary); }
    .card-surface.kpi-tint-ativo { --border-glow: #34d399; --border-soft: #059669; border-top: 2px solid var(--accent-emerald); }
    .card-surface.kpi-tint-oficina { --border-glow: #fbbf24; --border-soft: #d97706; border-top: 2px solid var(--accent-amber); }
    .card-surface.kpi-tint-ferias { --border-glow: #818cf8; --border-soft: #4f46e5; border-top: 2px solid var(--accent-indigo); }
    .card-surface.kpi-tint-headcount { --border-glow: #2dd4bf; --border-soft: #0d9488; border-top: 2px solid #14b8a6; }

    .card-body {
      position: relative;
      z-index: 2;
      padding: 14px 16px;
      border-radius: 15px;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    /* ================= LAYOUT GERENCIAL (5 KPIS + MATRIZ + GRÁFICOS) ================= */
    .top-kpis-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 14px;
    }

    .main-grid {
      display: grid;
      grid-template-columns: 1.58fr 1fr;
      gap: 16px;
      align-items: stretch;
    }

    .left-column, .right-column {
      display: flex;
      flex-direction: column;
      gap: 16px;
      height: 100%;
    }

    .mid-charts-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
      align-items: stretch;
    }

    .bottom-two-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }

    .card-header-title { font-size: 12.5px; font-weight: 700; color: var(--text-primary); }
    .card-header-sub { font-size: 10px; font-weight: 600; color: var(--text-muted); }

    .kpi-label-top {
      font-size: 11px;
      font-weight: 700;
      color: var(--text-secondary);
      margin-bottom: 5px;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .kpi-icon-pill {
      width: 26px;
      height: 26px;
      border-radius: 8px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 11px;
    }

    .kpi-icon-pill.total { background: rgba(56, 189, 248, 0.14); border: 1px solid rgba(56, 189, 248, 0.25); color: var(--accent-primary); }
    .kpi-icon-pill.ativo { background: rgba(52, 211, 153, 0.14); border: 1px solid rgba(52, 211, 153, 0.25); color: var(--accent-emerald); }
    .kpi-icon-pill.oficina { background: rgba(251, 191, 36, 0.14); border: 1px solid rgba(251, 191, 36, 0.25); color: var(--accent-amber); }
    .kpi-icon-pill.ferias { background: rgba(129, 140, 248, 0.14); border: 1px solid rgba(129, 140, 248, 0.25); color: var(--accent-indigo); }
    .kpi-icon-pill.headcount { background: rgba(20, 184, 166, 0.14); border: 1px solid rgba(20, 184, 166, 0.25); color: #14b8a6; }

    .kpi-middle-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .kpi-val-main {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.4px;
      color: var(--text-primary);
    }

    .kpi-sparkline-box { width: 64px; height: 24px; flex-shrink: 0; }

    .kpi-footer-meta {
      margin-top: 7px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 5px;
      font-size: 10px;
      color: var(--text-muted);
      font-weight: 600;
    }

    .pill-up { color: var(--accent-emerald); background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(52, 211, 153, 0.28); padding: 2px 7px; border-radius: 999px; font-weight: 700; font-size: 9.5px; }
    .pill-warn { color: var(--accent-amber); background: rgba(245, 158, 11, 0.14); border: 1px solid rgba(251, 191, 36, 0.28); padding: 2px 7px; border-radius: 999px; font-weight: 700; font-size: 9.5px; }
    .pill-down { color: var(--accent-rose); background: rgba(248, 113, 113, 0.14); border: 1px solid rgba(248, 113, 113, 0.28); padding: 2px 7px; border-radius: 999px; font-weight: 700; font-size: 9.5px; }
    .pill-info { color: var(--accent-primary); background: rgba(59, 130, 246, 0.14); border: 1px solid rgba(96, 165, 250, 0.28); padding: 2px 7px; border-radius: 999px; font-weight: 700; font-size: 9.5px; }

    .line-legend-inline {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      margin-top: 4px;
      font-size: 10.5px;
      color: var(--text-muted);
      font-weight: 600;
    }

    .line-legend-inline span { display: inline-flex; align-items: center; gap: 5px; }
    .dot-blue { width: 7px; height: 7px; border-radius: 50%; background: var(--accent-primary); }
    .dot-amber { width: 7px; height: 7px; border-radius: 50%; background: var(--accent-amber); }

    .chart-header-bar {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 4px;
    }

    /* MATRIZ GERENCIAL POR PROCESSO */
    .exec-matrix-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
    }

    .exec-matrix-table th {
      text-align: left;
      padding: 6px 8px;
      font-size: 9px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.45px;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border-subtle);
    }

    .exec-matrix-table td {
      padding: 7px 8px;
      border-bottom: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      font-weight: 600;
    }

    .exec-matrix-table tr:hover {
      background: var(--surface-hover);
      cursor: pointer;
    }

    .sla-bar-bg {
      width: 78px;
      height: 6px;
      border-radius: 999px;
      background: var(--ring-track);
      overflow: hidden;
      display: inline-block;
      vertical-align: middle;
      margin-right: 6px;
    }

    .sla-bar-fill {
      height: 100%;
      border-radius: 999px;
      transition: width 0.4s ease;
    }

    /* SUPERVISORES */
    .sup-profile-spotlight {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 8px 10px;
      margin-bottom: 8px;
      border-radius: 11px;
      background: rgba(56, 189, 248, 0.08);
      border: 1px solid var(--border-strong);
    }

    .sup-profile-left { display: flex; align-items: center; gap: 10px; min-width: 0; }

    .sup-photo-frame {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      border: 1.5px solid var(--accent-primary);
      background: var(--surface-input);
      overflow: hidden;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .sup-photo-frame img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .sup-photo-initials { font-size: 12.5px; font-weight: 800; color: #ffffff; width: 100%; height: 100%; display: inline-flex; align-items: center; justify-content: center; }
    .sup-profile-name { font-size: 12px; font-weight: 700; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sup-profile-role { font-size: 10px; color: var(--accent-primary); font-weight: 600; margin-top: 1px; }
    .sup-profile-meta { font-size: 9.5px; color: var(--text-muted); margin-top: 1px; }
    .sup-profile-right { text-align: right; flex-shrink: 0; }
    .sup-profile-val { font-size: 12.5px; font-weight: 800; color: var(--text-primary); }
    .sup-profile-badge { display: inline-block; margin-top: 2px; padding: 2px 6px; border-radius: 999px; font-size: 9px; font-weight: 700; background: rgba(16, 185, 129, 0.14); border: 1px solid rgba(52, 211, 153, 0.28); color: var(--accent-emerald); }

    .sup-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 8px;
      border-radius: 9px;
      cursor: pointer;
      border: 1px solid transparent;
      transition: background 0.16s ease, border-color 0.16s ease;
    }

    .sup-item:hover, .sup-item.active {
      background: var(--surface-hover);
      border-color: var(--border-strong);
    }

    .sup-avatar {
      width: 28px;
      height: 28px;
      border-radius: 8px;
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #ffffff;
      font-size: 10px;
      font-weight: 800;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      overflow: hidden;
    }

    .sup-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }

    /* ANÉIS & VELOCÍMETRO COMPACTOS */
    .rings-widget-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      height: 205px;
    }

    .rings-canvas-box {
      position: relative;
      width: 156px;
      height: 156px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .rings-center-label { position: absolute; text-align: center; pointer-events: none; max-width: 72px; line-height: 1.15; }
    .rings-center-val { font-size: 14px; font-weight: 800; color: var(--text-primary); }
    .rings-center-sub { font-size: 8px; color: var(--text-muted); font-weight: 600; margin-top: 2px; }

    .rings-bottom-legend {
      width: 100%;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      padding-top: 5px;
      border-top: 1px solid var(--border-subtle);
    }

    .ring-leg-val { font-size: 11px; font-weight: 700; color: var(--text-primary); }
    .ring-leg-name { font-size: 9.5px; color: var(--text-muted); display: flex; align-items: center; gap: 4px; margin-top: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .ring-dot { width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0; }

    .gauge-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      height: 205px;
    }

    .gauge-svg-wrap {
      position: relative;
      width: 224px;
      height: 126px;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      margin-top: 2px;
    }

    .gauge-center-txt { position: absolute; bottom: 4px; text-align: center; }
    .gauge-pct { font-size: 24px; font-weight: 800; color: var(--text-primary); letter-spacing: -0.4px; }
    .gauge-sub { font-size: 10px; color: var(--text-muted); font-weight: 600; }

    .gauge-bottom-pair {
      width: 100%;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      padding-top: 6px;
      border-top: 1px solid var(--border-subtle);
      text-align: center;
      font-size: 10.5px;
    }

    .ai-box {
      margin-top: 8px;
      padding: 10px 12px;
      border-radius: 10px;
      background: var(--surface-input);
      border: 1px solid var(--border-strong);
      font-size: 11px;
      line-height: 1.5;
      color: var(--text-secondary);
    }

    .btn-ai-refresh {
      margin-top: 8px;
      width: 100%;
      padding: 7px 12px;
      border-radius: 9px;
      border: 1px solid var(--border-strong);
      background: rgba(37, 99, 235, 0.14);
      color: var(--accent-primary);
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      transition: all 0.18s ease;
    }

    .btn-ai-refresh:hover { background: var(--accent-secondary); color: #ffffff; }

    /* TABELA */
    .table-toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
    }

    .quick-status-pills { display: inline-flex; flex-wrap: wrap; gap: 5px; }

    .quick-pill-btn {
      padding: 3px 9px;
      border-radius: 999px;
      border: 1px solid var(--border-subtle);
      background: var(--surface-input);
      color: var(--text-muted);
      font-size: 10px;
      font-weight: 700;
      cursor: pointer;
    }

    .quick-pill-btn:hover, .quick-pill-btn.active {
      border-color: var(--accent-primary);
      background: var(--surface-hover);
      color: var(--accent-primary);
    }

    .table-wrap { overflow: auto; max-height: 320px; }
    table.detail-table { width: 100%; border-collapse: collapse; font-size: 11.5px; }

    table.detail-table thead th {
      text-align: left;
      padding: 8px 9px;
      font-size: 9.5px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border-subtle);
      position: sticky;
      top: 0;
      background: var(--surface-secondary);
      cursor: pointer;
      user-select: none;
    }

    table.detail-table thead th:hover { color: var(--accent-primary); }
    table.detail-table tbody td { padding: 7px 9px; border-bottom: 1px solid var(--border-subtle); color: var(--text-secondary); }
    table.detail-table tbody tr { cursor: pointer; }
    table.detail-table tbody tr:hover { background: var(--surface-hover); }

    /* DRAWERS */
    .drawer-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(2, 6, 23, 0.65);
      backdrop-filter: blur(3px);
      z-index: 200;
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
    }

    .drawer-backdrop.open { opacity: 1; pointer-events: auto; }

    .side-drawer {
      position: fixed;
      top: 0;
      right: 0;
      width: min(410px, 92vw);
      height: 100vh;
      z-index: 210;
      background: var(--surface-secondary);
      border-left: 1px solid var(--border-strong);
      box-shadow: var(--shadow-floating);
      padding: 18px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      transform: translateX(100%);
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
      overflow-y: auto;
    }

    .side-drawer.open { transform: translateX(0); }

    .drawer-head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 10px;
      padding-bottom: 10px;
      border-bottom: 1px solid var(--border-subtle);
    }

    .btn-drawer-close {
      width: 30px;
      height: 30px;
      border-radius: 8px;
      border: 1px solid var(--border-subtle);
      background: var(--surface-input);
      color: var(--text-primary);
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
    }

    .drawer-meta-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .drawer-meta-box { padding: 9px 11px; border-radius: 10px; background: var(--surface-input); border: 1px solid var(--border-subtle); }
    .drawer-meta-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.45px; color: var(--text-muted); font-weight: 700; }
    .drawer-meta-val { font-size: 11.5px; font-weight: 700; color: var(--text-primary); margin-top: 2px; }

    .drawer-history-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 10px;
      border-radius: 9px;
      background: var(--surface-input);
      border: 1px solid var(--border-subtle);
      font-size: 11px;
    }

    .portal-nav-card {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 11px 13px;
      border-radius: 10px;
      text-decoration: none;
      color: var(--text-primary);
      background: var(--surface-input);
      border: 1px solid var(--border-subtle);
      font-size: 12px;
      font-weight: 700;
      transition: all 0.18s ease;
    }

    .portal-nav-card:hover {
      border-color: var(--accent-primary);
      background: var(--surface-hover);
      color: var(--accent-primary);
    }

    /* LOOKER STUDIO */
    .looker-frame-wrap {
      position: relative;
      width: 100%;
      height: 66vh;
      min-height: 460px;
      border-radius: 11px;
      overflow: hidden;
      border: 1px solid var(--border-strong);
      background: var(--surface-input);
    }

    .looker-frame-wrap iframe { width: 100%; height: 100%; border: 0; display: block; }
    .hidden-section { display: none !important; }
    .c-blue { color: var(--accent-primary) !important; }
    .c-emerald { color: var(--accent-emerald) !important; }

    /* RODAPÉ */
    .ellca-official-footer {
      padding: 8px 2px 2px;
      display: flex;
      align-items: center;
      justify-content: flex-end;
      flex-wrap: wrap;
      gap: 10px;
      font-size: 11.5px;
      color: var(--text-muted);
    }

    .footer-system-text strong { color: var(--text-primary); font-weight: 700; }

    .btn-footer-support {
      height: 28px;
      padding: 0 12px;
      border-radius: 999px;
      background: var(--surface-primary);
      border: 1px solid var(--border-subtle);
      color: var(--text-secondary);
      font-size: 11px;
      font-weight: 600;
      text-decoration: none;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .btn-footer-support:hover { border-color: var(--accent-primary); color: var(--accent-primary); }

    @media (max-width: 1240px) {
      .top-kpis-grid { grid-template-columns: repeat(3, 1fr); }
    }

    @media (max-width: 1120px) {
      .filters-grid-top { grid-template-columns: repeat(3, 1fr); }
      .main-grid, .mid-charts-grid, .bottom-two-grid { grid-template-columns: 1fr !important; }
    }

    @media (max-width: 680px) {
      .filters-grid-top { grid-template-columns: repeat(2, 1fr); }
      .top-kpis-grid { grid-template-columns: 1fr; }
    }
  </style>
</head>
<body>

  <!-- PROTEÇÃO DE ROTA E PERMISSÃO POR SETOR -->
  <script>
    if (sessionStorage.getItem('ellca_auth') !== 'true') {
      window.location.replace('../login.html');
    }

    (function validarPermissaoEstrutura() {
      let setores = [];
      try {
        setores = JSON.parse(sessionStorage.getItem('ellca_user_setores') || '[]')
          .map(s => String(s).trim().toLowerCase());
      } catch (e) {
        setores = [];
      }

      const autorizado = setores.includes('todos') || setores.includes('estrutura');
      if (!autorizado) {
        alert('Acesso restrito: seu usuário não possui permissão para acessar o módulo Estrutura.');
        window.location.replace('../dashboard/dashboard.html');
      }
    })();
  </script>

  <!-- TOOLTIP MODERNO FLUTUANTE -->
  <div id="ellcaModernTooltip"></div>

  <!-- BACKDROP PARA DRAWERS -->
  <div class="drawer-backdrop" id="drawerBackdrop"></div>

  <!-- DRAWER LATERAL: NAVEGAÇÃO DO PORTAL -->
  <aside class="side-drawer" id="portalDrawer" aria-label="Navegação do Portal">
    <div class="drawer-head">
      <div>
        <div class="module-pill" style="margin-bottom:5px;">
          <span class="dot"></span> PORTAL ELLCA
        </div>
        <h2 style="font-size:16px; font-weight:800; color:var(--text-primary);">Módulos & Atalhos</h2>
      </div>
      <button type="button" class="btn-drawer-close" id="btnClosePortalDrawer" title="Fechar">
        <svg class="svg-icon svg-duotone" width="14" height="14" viewBox="0 0 24 24">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div style="display:flex; flex-direction:column; gap:8px;">
      <a href="../home/home.html" class="portal-nav-card">
        <span style="display:inline-flex; align-items:center; gap:8px;">
          <svg class="svg-icon svg-duotone-soft c-blue" width="15" height="15" viewBox="0 0 24 24">
            <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
          </svg>
          Home
        </span>
        <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24" style="color:var(--text-muted);">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </a>
      <a href="../dashboard/dashboard.html" class="portal-nav-card">
        <span style="display:inline-flex; align-items:center; gap:8px;">
          <svg class="svg-icon svg-duotone-soft c-blue" width="15" height="15" viewBox="0 0 24 24">
            <path d="M21.21 15.89A10 10 0 1 1 8.11 2.99" />
            <path d="M22 12A10 10 0 0 0 12 2v10z" />
          </svg>
          Central de Dashboards
        </span>
        <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24" style="color:var(--text-muted);">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </a>
      <a href="../planilha/planilha.html" class="portal-nav-card">
        <span style="display:inline-flex; align-items:center; gap:8px;">
          <svg class="svg-icon svg-duotone-soft c-emerald" width="15" height="15" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2.5" />
            <path d="M3 9h18M3 15h18M9 3v18M15 3v18" />
          </svg>
          Planilhas Operacionais
        </span>
        <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24" style="color:var(--text-muted);">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </a>
      <a href="../supervisao/supervisao.html" class="portal-nav-card">
        <span style="display:inline-flex; align-items:center; gap:8px;">
          <svg class="svg-icon svg-duotone-soft" width="15" height="15" viewBox="0 0 24 24" style="color:var(--accent-amber);">
            <circle cx="12" cy="7.5" r="3.5" />
            <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
            <path d="M12 11l-1.5 2.5L12 15l1.5-1.5L12 11z" />
          </svg>
          Supervisão
        </span>
        <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24" style="color:var(--text-muted);">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </a>
      <a href="../gerencia/gerencia.html" class="portal-nav-card">
        <span style="display:inline-flex; align-items:center; gap:8px;">
          <svg class="svg-icon svg-duotone-soft" width="15" height="15" viewBox="0 0 24 24" style="color:var(--accent-indigo);">
            <rect x="3" y="7" width="18" height="13" rx="2.5" />
            <path d="M8.5 7V5a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 5v2" />
            <path d="M3 12.5h18" />
          </svg>
          Gerência
        </span>
        <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24" style="color:var(--text-muted);">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </a>
    </div>
  </aside>

  <!-- DRAWER LATERAL: RAIO-X DA EQUIPE -->
  <aside class="side-drawer" id="teamDrawer" aria-label="Detalhes da Equipe">
    <div class="drawer-head">
      <div>
        <div class="module-pill" style="margin-bottom:5px;">
          <span class="dot"></span> RAIO-X DA EQUIPE
        </div>
        <h2 style="font-size:17px; font-weight:800; color:var(--text-primary);" id="drawerEqTitle">Equipe</h2>
        <p style="font-size:11px; color:var(--text-muted); margin-top:2px;" id="drawerEqSubtitle">Processo · Supervisor</p>
      </div>
      <button type="button" class="btn-drawer-close" id="btnCloseTeamDrawer" title="Fechar">
        <svg class="svg-icon svg-duotone" width="14" height="14" viewBox="0 0 24 24">
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div class="drawer-meta-grid tabular">
      <div class="drawer-meta-box">
        <div class="drawer-meta-label">Veículo</div>
        <div class="drawer-meta-val" id="drawerVeic">—</div>
      </div>
      <div class="drawer-meta-box">
        <div class="drawer-meta-label">Equipamento</div>
        <div class="drawer-meta-val" id="drawerEquip">—</div>
      </div>
      <div class="drawer-meta-box">
        <div class="drawer-meta-label">Estrutura da Equipe</div>
        <div class="drawer-meta-val" id="drawerEstEq">—</div>
      </div>
      <div class="drawer-meta-box">
        <div class="drawer-meta-label">Status Atual</div>
        <div class="drawer-meta-val" id="drawerStatus">—</div>
      </div>
    </div>

    <div>
      <div class="card-header-title" style="margin-bottom:7px; display:flex; align-items:center; gap:6px;">
        <svg class="svg-icon svg-duotone c-blue" width="14" height="14" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </svg>
        Histórico Recente nas Datas
      </div>
      <div id="drawerHistoryList" style="display:flex; flex-direction:column; gap:5px;"></div>
    </div>
  </aside>

  <div class="dashboard-container">

    <!-- 1. NAVBAR DO PORTAL COM LOGO NO CANTO SUPERIOR ESQUERDO -->
    <div class="top-navbar-collapse">
      <header class="top-navbar">
        <div class="nav-brand-side">
          <a href="../home/home.html" class="brand-logo" title="Ellca — Página Inicial">
            <img src="../logo_ellca.png" alt="Logo Ellca"
                 onerror="this.style.display='none'; document.getElementById('logoFallback').style.display='inline-flex';" />
            <span id="logoFallback" class="brand-fallback">
              <svg class="svg-icon svg-duotone" width="20" height="20" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 3a6 6 0 0 1 6 6c0 3.5-3 5-6 5s-6 1.5-6 5a6 6 0 0 0 6 6" />
              </svg>
              Ellca
            </span>
          </a>

          <span class="nav-divider"></span>

          <span class="module-pill">
            <span class="dot"></span>
            EXECUTIVE SUITE · ESTRUTURA & FROTA
          </span>
        </div>

        <nav class="nav-links-side" aria-label="Menu do Portal">
          <a href="../home/home.html" class="top-nav-link">
            <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24">
              <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
            </svg>
            HOME
          </a>
          <a href="../dashboard/dashboard.html" class="top-nav-link">
            <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24">
              <path d="M21.21 15.89A10 10 0 1 1 8.11 2.99" />
              <path d="M22 12A10 10 0 0 0 12 2v10z" />
            </svg>
            DASHBOARDS
          </a>
          <a href="../planilha/planilha.html" class="top-nav-link">
            <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2.5" />
              <path d="M3 9h18M3 15h18M9 3v18" />
            </svg>
            PLANILHAS
          </a>

          <button type="button" class="btn-theme-toggle" id="btnToggleTheme" title="Alternar entre Dark Obsidian e Light Executive">
            <svg id="svgThemeToggle" class="svg-icon svg-duotone-soft" width="13" height="13" viewBox="0 0 24 24" style="color:var(--accent-amber);">
              <circle cx="12" cy="12" r="4.5" />
              <path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
            <span id="txtThemeToggle">TEMA CLARO</span>
          </button>

          <button type="button" class="btn-portal-menu" id="btnAbrirPortalDrawer" title="Menu do Portal">
            <svg class="svg-icon svg-duotone c-blue" width="13" height="13" viewBox="0 0 24 24">
              <path d="M4 6.5h16M4 12h16M4 17.5h16" />
            </svg>
            PORTAL
          </button>

          <button type="button" class="btn-back-circle" id="btnVoltarNav" title="Voltar">
            <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24">
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
          </button>
        </nav>
      </header>
    </div>

    <!-- 2. BANNER HERO EXECUTIVO -->
    <section class="hero-banner">
      <div class="hero-top-split">
        <div class="hero-title-row">
          <div class="hero-logo-box" title="Ellca">
            <img src="../logo_ellca.png" alt="Logo Ellca"
                 onerror="this.style.display='none'; this.parentElement.innerHTML='<span style=\'font-weight:800;color:var(--accent-primary);\'>Ellca</span>';" />
          </div>
          <div>
            <h1 class="hero-main-title font-display">PAINEL GERENCIAL — ESTRUTURA OPERACIONAL & FROTA</h1>
            <p class="hero-subtitle" id="lblStatusPlanilha">Conectando via Apps Script à aba Estrutura Processo...</p>
          </div>
        </div>

        <!-- SCORE EXECUTIVO DE PRONTIDÃO -->
        <div class="exec-health-pill tabular">
          <div class="exec-health-score" id="heroReadinessScore">0%</div>
          <div class="exec-health-meta">
            <span class="exec-health-label">Prontidão da Frota</span>
            <span class="exec-health-sub" id="heroReadinessDetail">0 ativas · 0 indisponíveis</span>
          </div>
        </div>
      </div>

      <div class="hero-actions-row">
        <span class="live-badge tabular" id="liveClockBadge">
          <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="9" />
            <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
          </svg>
          <span id="liveClockTxt">Ao Vivo · --:--</span>
        </span>

        <button type="button" class="hero-btn hero-btn-blue" id="btnAtualizarDados">
          <svg id="svgAtualizarIcon" class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24">
            <path d="M20 12a8 8 0 0 1-13.66 5.66L4 15.32" />
            <path d="M4 12a8 8 0 0 1 13.66-5.66L20 8.68" />
            <path d="M4 19v-3.68h3.68M20 5v3.68h-3.68" />
          </svg>
          <span>ATUALIZAR</span>
        </button>

        <button type="button" class="hero-btn hero-btn-cyan" id="btnBaixarPlanilha">
          <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24">
            <path d="M12 3v12M7.5 10.5L12 15l4.5-4.5" />
            <path d="M4 17.5v1.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1.5" />
          </svg>
          EXPORTAR CSV
        </button>

        <button type="button" class="hero-btn hero-btn-menu-toggle" id="btnToggleMenu">
          <svg id="svgToggleMenu" class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24">
            <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
            <circle cx="12" cy="12" r="2.5" />
            <path d="M4 4l16 16" />
          </svg>
          <span id="txtToggleMenu">OCULTAR MENU</span>
        </button>

        <a href="https://docs.google.com/spreadsheets/d/1RrdaiA8uhiflOJ9Eag0sv0Oa6hoM-D28knNZRYbjtTo/edit?gid=369952144#gid=369952144"
           id="linkEditarPlanilha" target="_blank" rel="noopener noreferrer" class="hero-btn hero-btn-gold">
          <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24">
            <path d="M12 20h9" />
            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
          </svg>
          PREENCHER NA PLANILHA
        </a>

        <div class="mode-switch-group" id="seletorModoView">
          <button type="button" class="mode-btn active" data-mode="ambos">
            <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
              <rect x="3" y="3" width="8" height="8" rx="1.5" />
              <rect x="13" y="3" width="8" height="8" rx="1.5" />
              <rect x="3" y="13" width="18" height="8" rx="1.5" />
            </svg>
            Tudo
          </button>
          <button type="button" class="mode-btn" data-mode="resumo">
            <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
              <path d="M5 20V11M12 20V5M19 20v-7" />
            </svg>
            Executivo
          </button>
          <button type="button" class="mode-btn" data-mode="looker">
            <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
              <path d="M21.21 15.89A10 10 0 1 1 8.11 2.99" />
              <path d="M22 12A10 10 0 0 0 12 2v10z" />
            </svg>
            Looker
          </button>
        </div>
      </div>
    </section>

    <!-- 3. PAINEL DE FILTROS -->
    <div class="filters-collapse">
      <div class="filters-panel">
        <div class="filters-grid-top">
          <div class="filter-field" data-ms-field="data">
            <label>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
              </svg>
              DATA / PERÍODOS
            </label>
            <button type="button" class="multi-select-trigger" id="msTrigger_data">
              <span id="msLabel_data">Todas as Datas</span>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24" style="color:var(--text-muted);">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div class="multi-select-dropdown" id="msDropdown_data">
              <div class="multi-select-actions">
                <button type="button" class="multi-select-mini-btn" data-ms-all="data">Todas</button>
                <button type="button" class="multi-select-mini-btn uncheck" data-ms-none="data">Desmarcar</button>
              </div>
              <div class="multi-select-list" id="msList_data"></div>
            </div>
          </div>

          <div class="filter-field" data-ms-field="processo">
            <label>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                <rect x="3.5" y="4" width="17" height="5" rx="1.5" />
                <rect x="3.5" y="11.5" width="17" height="4" rx="1.2" />
                <rect x="3.5" y="18" width="17" height="3" rx="1" />
              </svg>
              PROCESSO
            </label>
            <button type="button" class="multi-select-trigger" id="msTrigger_processo">
              <span id="msLabel_processo">Todos os Processos</span>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24" style="color:var(--text-muted);">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div class="multi-select-dropdown" id="msDropdown_processo">
              <div class="multi-select-actions">
                <button type="button" class="multi-select-mini-btn" data-ms-all="processo">Todas</button>
                <button type="button" class="multi-select-mini-btn uncheck" data-ms-none="processo">Desmarcar</button>
              </div>
              <div class="multi-select-list" id="msList_processo"></div>
            </div>
          </div>

          <div class="filter-field" data-ms-field="supervisor">
            <label>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                <circle cx="12" cy="7.5" r="3.5" />
                <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
              </svg>
              SUPERVISOR
            </label>
            <button type="button" class="multi-select-trigger" id="msTrigger_supervisor">
              <span id="msLabel_supervisor">Todos os Supervisores</span>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24" style="color:var(--text-muted);">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div class="multi-select-dropdown" id="msDropdown_supervisor">
              <div class="multi-select-actions">
                <button type="button" class="multi-select-mini-btn" data-ms-all="supervisor">Todas</button>
                <button type="button" class="multi-select-mini-btn uncheck" data-ms-none="supervisor">Desmarcar</button>
              </div>
              <div class="multi-select-list" id="msList_supervisor"></div>
            </div>
          </div>

          <div class="filter-field" data-ms-field="veiculo">
            <label>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                <path d="M2.5 15V8.5A1.5 1.5 0 0 1 4 7h10l3.5 3.5V15" />
                <path d="M17.5 10.5H20a1.5 1.5 0 0 1 1.5 1.5V15h-4" />
                <circle cx="7" cy="15.5" r="2" />
                <circle cx="17.5" cy="15.5" r="2" />
              </svg>
              VEÍCULO
            </label>
            <button type="button" class="multi-select-trigger" id="msTrigger_veiculo">
              <span id="msLabel_veiculo">Todos os Veículos</span>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24" style="color:var(--text-muted);">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div class="multi-select-dropdown" id="msDropdown_veiculo">
              <div class="multi-select-actions">
                <button type="button" class="multi-select-mini-btn" data-ms-all="veiculo">Todas</button>
                <button type="button" class="multi-select-mini-btn uncheck" data-ms-none="veiculo">Desmarcar</button>
              </div>
              <div class="multi-select-list" id="msList_veiculo"></div>
            </div>
          </div>

          <div class="filter-field" data-ms-field="status">
            <label>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                <path d="M5 20v-4M10 20v-8M15 20v-12M20 20V4" />
              </svg>
              STATUS
            </label>
            <button type="button" class="multi-select-trigger" id="msTrigger_status">
              <span id="msLabel_status">Todos os Status</span>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24" style="color:var(--text-muted);">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            <div class="multi-select-dropdown" id="msDropdown_status">
              <div class="multi-select-actions">
                <button type="button" class="multi-select-mini-btn" data-ms-all="status">Todas</button>
                <button type="button" class="multi-select-mini-btn uncheck" data-ms-none="status">Desmarcar</button>
              </div>
              <div class="multi-select-list" id="msList_status"></div>
            </div>
          </div>
        </div>

        <div class="filters-grid-bottom">
          <div class="filter-field" style="min-width: 240px;">
            <label>
              <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4.5 4.5" />
              </svg>
              BUSCA RÁPIDA
            </label>
            <input type="text" id="buscaRapida" class="filter-control" placeholder="Equipe, Supervisor, Equipamento, Função..." />
          </div>

          <button type="button" class="btn-clear-filters" id="btnLimparFiltros">
            <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24">
              <path d="M3 5h18l-7 8v6l-4-2v-4L3 5z" />
              <path d="M16 15l5 5M21 15l-5 5" />
            </svg>
            LIMPAR FILTROS
          </button>

          <div class="dias-badges-group tabular">
            <div class="dias-badge-item" id="badgeDatasRef">
              <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18M8.5 15l2 2 4.5-4.5" />
              </svg>
              <span>0 Datas Filtradas</span>
            </div>
            <div class="dias-badge-item worked" id="badgeEquipesAtivas">
              <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24">
                <path d="M2.5 15V8.5A1.5 1.5 0 0 1 4 7h10l3.5 3.5V15" />
                <path d="M17.5 10.5H20a1.5 1.5 0 0 1 1.5 1.5V15h-4" />
                <circle cx="7" cy="15.5" r="2" />
                <circle cx="17.5" cy="15.5" r="2" />
              </svg>
              <span>0 Equipes Ativas</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===========================================================
         SEÇÃO 1 — RESUMO GERENCIAL ESTRUTURA PROCESSO
         =========================================================== -->
    <div id="blocoResumo" style="display:flex; flex-direction:column; gap:16px;">

      <!-- 5 KPIS GERENCIAIS (INCLUINDO EFETIVO HUMANO ESTIMADO) -->
      <div class="top-kpis-grid tabular">
        <div class="card-3d-wrap">
          <div class="card-surface kpi-tint-total">
            <div class="card-body">
              <div class="kpi-label-top">
                <span>Total de Equipes</span>
                <span class="kpi-icon-pill total">
                  <svg class="svg-icon svg-duotone-soft" width="14" height="14" viewBox="0 0 24 24">
                    <path d="M2.5 15V8.5A1.5 1.5 0 0 1 4 7h10l3.5 3.5V15" />
                    <path d="M17.5 10.5H20a1.5 1.5 0 0 1 1.5 1.5V15h-4" />
                    <circle cx="7" cy="15.5" r="2" />
                    <circle cx="17.5" cy="15.5" r="2" />
                  </svg>
                </span>
              </div>
              <div class="kpi-middle-row">
                <div class="kpi-val-main font-display" id="kpiTotal">0</div>
                <div class="kpi-sparkline-box" id="sparkTotal"></div>
              </div>
              <div class="kpi-footer-meta" id="pillsTotal">
                <span class="pill-up">Ativo: 0</span>
                <span class="pill-warn">Mobilizar: 0</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card-3d-wrap">
          <div class="card-surface kpi-tint-ativo">
            <div class="card-body">
              <div class="kpi-label-top">
                <span>Equipes Ativas</span>
                <span class="kpi-icon-pill ativo">
                  <svg class="svg-icon svg-duotone-soft" width="14" height="14" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
                  </svg>
                </span>
              </div>
              <div class="kpi-middle-row">
                <div class="kpi-val-main font-display" id="kpiAtivo">0</div>
                <div class="kpi-sparkline-box" id="sparkAtivo"></div>
              </div>
              <div class="kpi-footer-meta" id="pillsAtivo">
                <span>Disponibilidade</span>
                <span class="pill-up">0,0%</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card-3d-wrap">
          <div class="card-surface kpi-tint-oficina">
            <div class="card-body">
              <div class="kpi-label-top">
                <span>Em Oficina</span>
                <span class="kpi-icon-pill oficina">
                  <svg class="svg-icon svg-duotone-soft" width="14" height="14" viewBox="0 0 24 24">
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                  </svg>
                </span>
              </div>
              <div class="kpi-middle-row">
                <div class="kpi-val-main font-display" id="kpiOficina">0</div>
                <div class="kpi-sparkline-box" id="sparkOficina"></div>
              </div>
              <div class="kpi-footer-meta">
                <span>Impacto Frota</span>
                <span class="pill-warn" id="badgePctOficina">0,0%</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card-3d-wrap">
          <div class="card-surface kpi-tint-ferias">
            <div class="card-body">
              <div class="kpi-label-top">
                <span>Férias & Mobilizar</span>
                <span class="kpi-icon-pill ferias">
                  <svg class="svg-icon svg-duotone-soft" width="14" height="14" viewBox="0 0 24 24">
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M16 3v4M8 3v4M3 10h18" />
                    <circle cx="8.5" cy="14.5" r="1.2" class="svg-duotone-fill" />
                    <circle cx="12" cy="14.5" r="1.2" class="svg-duotone-fill" />
                  </svg>
                </span>
              </div>
              <div class="kpi-middle-row">
                <div class="kpi-val-main font-display" id="kpiFeriasMob">0</div>
                <div class="kpi-sparkline-box" id="sparkFeriasMob"></div>
              </div>
              <div class="kpi-footer-meta" id="pillsFeriasMob">
                <span class="pill-info">Férias: 0</span>
                <span class="pill-down">Mobilizar: 0</span>
              </div>
            </div>
          </div>
        </div>

        <div class="card-3d-wrap">
          <div class="card-surface kpi-tint-headcount">
            <div class="card-body">
              <div class="kpi-label-top">
                <span>Efetivo Campo (Est.)</span>
                <span class="kpi-icon-pill headcount">
                  <svg class="svg-icon svg-duotone-soft" width="14" height="14" viewBox="0 0 24 24">
                    <circle cx="9" cy="8.5" r="3" />
                    <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
                    <circle cx="16.5" cy="9.5" r="2.3" />
                    <path d="M15.5 19a4.5 4.5 0 0 1 5-4.4" />
                  </svg>
                </span>
              </div>
              <div class="kpi-middle-row">
                <div class="kpi-val-main font-display" id="kpiHeadcount">0</div>
                <span class="pill-info" id="badgeMediaColab">0,0 / eq.</span>
              </div>
              <div class="kpi-footer-meta">
                <span>Colaboradores Ativos</span>
                <span class="pill-up" id="badgeHeadcountTotal">de 0 prev.</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- GRADE PRINCIPAL: EVOLUÇÃO + MATRIZ GERENCIAL + IA + SUPERVISORES -->
      <div class="main-grid">
        <div class="left-column">
          <!-- GRÁFICO DE EVOLUÇÃO -->
          <div class="card-3d-wrap">
            <div class="card-surface">
              <div class="card-body">
                <div class="chart-header-bar tabular">
                  <div>
                    <div class="card-header-sub">Evolução Histórica da Estrutura por Data</div>
                    <div style="display:flex; align-items:center; gap:10px; margin-top:3px;">
                      <span style="font-size:20px; font-weight:800; letter-spacing:-0.4px;" id="valorDestaqueCurva">0 equipes</span>
                      <span class="pill-up" id="badgeDispCurva">0,0% ativas</span>
                    </div>
                    <div class="line-legend-inline">
                      <span><i class="dot-blue"></i> Equipes Ativas</span>
                      <span><i class="dot-amber"></i> Indisponíveis</span>
                    </div>
                  </div>

                  <button type="button" class="btn-chart-label" data-chart-label="principal" title="Mostrar ou ocultar rótulos deste gráfico">
                    <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                      <circle cx="7" cy="7" r="1.4" class="svg-duotone-fill" />
                    </svg>
                    <span>Rótulos</span>
                  </button>
                </div>

                <div style="height: 205px; width: 100%;">
                  <canvas id="chartEstruturaEvolucao"></canvas>
                </div>
              </div>
            </div>
          </div>

          <!-- MATRIZ EXECUTIVA DE SLA POR PROCESSO -->
          <div class="card-3d-wrap" style="flex:1;">
            <div class="card-surface">
              <div class="card-body tabular">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
                  <div>
                    <span class="card-header-title">Matriz Gerencial de Prontidão por Processo</span>
                    <span class="card-header-sub" style="margin-left:6px;">(Clique na linha p/ filtrar)</span>
                  </div>
                  <span class="pill-info">Meta SLA: 85%</span>
                </div>

                <div style="overflow-x:auto;">
                  <table class="exec-matrix-table">
                    <thead>
                      <tr>
                        <th>Processo</th>
                        <th>Total</th>
                        <th>Ativas</th>
                        <th>Oficina</th>
                        <th>Férias/Mob.</th>
                        <th>Prontidão (SLA)</th>
                      </tr>
                    </thead>
                    <tbody id="corpoMatrizProcessos"></tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="right-column">
          <!-- BRIEFING EXECUTIVO (IA) -->
          <div class="card-3d-wrap">
            <div class="card-surface">
              <div class="card-body tabular">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:5px;">
                  <span class="card-header-title c-blue" style="display:inline-flex; align-items:center; gap:6px;">
                    <svg class="svg-icon svg-duotone-soft" width="15" height="15" viewBox="0 0 24 24">
                      <rect x="6" y="6" width="12" height="12" rx="2.5" />
                      <rect x="9.5" y="9.5" width="5" height="5" rx="0.8" />
                      <path d="M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9h3.5M2.5 15h3.5M18 9h3.5M18 15h3.5" />
                    </svg>
                    Briefing Executivo (IA)
                  </span>
                  <span class="pill-up" id="pctDispBadge">0% disp.</span>
                </div>

                <div style="display:flex; align-items:baseline; gap:8px;">
                  <span style="font-size:20px; font-weight:800;" id="kpiAtivoSide">0 ativas</span>
                  <span style="font-size:10.5px; color:var(--text-muted);" id="statusFrotaTxt">de 0 equipes mapeadas</span>
                </div>

                <div class="ai-box" id="textoInsightIA">
                  Carregando leitura executiva da estrutura operacional...
                </div>

                <button type="button" class="btn-ai-refresh" id="btnGerarInsightIA">
                  <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24">
                    <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z" />
                    <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
                  </svg>
                  Alternar Diagnóstico Gerencial
                </button>
              </div>
            </div>
          </div>

          <!-- SUPERVISORES -->
          <div class="card-3d-wrap" style="flex:1;">
            <div class="card-surface">
              <div class="card-body tabular">
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
                  <span class="card-header-title">Supervisores & Span of Control</span>
                  <span class="card-header-sub">Clique p/ filtrar</span>
                </div>

                <div class="sup-profile-spotlight" id="supSpotlightCard">
                  <div class="sup-profile-left">
                    <div class="sup-photo-frame" id="supPhotoFrame">
                      <img id="supPhotoImg" src="" alt="Foto Supervisor" style="display:none;" />
                      <span class="sup-photo-initials" id="supPhotoInitials">SP</span>
                    </div>
                    <div style="min-width:0;">
                      <div class="sup-profile-name" id="supSpotlightName">Visão Geral · Supervisão</div>
                      <div class="sup-profile-role" id="supSpotlightRole">Estrutura Operacional · Ellca</div>
                      <div class="sup-profile-meta" id="supSpotlightMeta">Selecione um supervisor abaixo</div>
                    </div>
                  </div>
                  <div class="sup-profile-right">
                    <div class="sup-profile-val" id="supSpotlightVal">0 equipes.</div>
                    <span class="sup-profile-badge" id="supSpotlightBadge">0% ativas</span>
                  </div>
                </div>

                <div id="listaSupervisoresRight" style="display:flex; flex-direction:column; gap:3px; max-height:175px; overflow-y:auto;"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- GRADE MÉDIA -->
      <div class="mid-charts-grid tabular">
        <div class="card-3d-wrap">
          <div class="card-surface">
            <div class="card-body">
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:2px;">
                <span class="card-header-title">Índice de Disponibilidade</span>
                <span class="card-header-sub c-blue">Frota & Equipes</span>
              </div>

              <div class="gauge-box">
                <div class="gauge-svg-wrap">
                  <svg class="svg-icon" viewBox="0 0 240 138" width="218" height="124">
                    <defs>
                      <linearGradient id="blueGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#1d4ed8" />
                        <stop offset="55%" stop-color="#38bdf8" />
                        <stop offset="100%" stop-color="#34d399" />
                      </linearGradient>
                    </defs>
                    <!-- Trilho de fundo -->
                    <path d="M 22 120 A 98 98 0 0 1 218 120"
                          fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="15" stroke-linecap="round" />
                    <!-- Arco de progresso dinâmico (comprimento ~307.88) -->
                    <path id="gaugeArcPath" d="M 22 120 A 98 98 0 0 1 218 120"
                          fill="none" stroke="url(#blueGaugeGrad)" stroke-width="15"
                          stroke-dasharray="308" stroke-dashoffset="308" stroke-linecap="round"
                          style="transition: stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1);" />
                    <!-- Marcador de meta SLA 85% -->
                    <line x1="184" y1="34" x2="177" y2="47" stroke="var(--accent-emerald)" stroke-width="2" stroke-linecap="round" opacity="0.7" />
                  </svg>
                  <div class="gauge-center-txt">
                    <div class="gauge-pct font-display" id="gaugePctValue">0%</div>
                    <div class="gauge-sub">Equipes Ativas</div>
                  </div>
                </div>

                <div class="gauge-bottom-pair">
                  <div>
                    <strong style="color:var(--text-primary);" id="gaugeIndispTxt">0 equipes.</strong>
                    <div style="font-size:9.5px; color:var(--text-muted);">Indisponíveis</div>
                  </div>
                  <div>
                    <strong class="c-emerald" id="gaugeAtivoRatioTxt">0 / 0</strong>
                    <div style="font-size:9.5px; color:var(--text-muted);">Ativas / Total</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="card-3d-wrap">
          <div class="card-surface">
            <div class="card-body">
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:2px;">
                <span class="card-header-title">Distribuição por Status</span>
                <span class="card-header-sub" style="background:var(--surface-input); border:1px solid var(--border-subtle); padding:2px 8px; border-radius:6px;">Operacional</span>
              </div>

              <div class="rings-widget-wrap">
                <div class="rings-canvas-box">
                  <canvas id="chartAneisStatus"></canvas>
                  <div class="rings-center-label">
                    <div class="rings-center-val font-display" id="ringsTotalCenter">0</div>
                    <div class="rings-center-sub">Total Equipes.</div>
                  </div>
                </div>

                <div class="rings-bottom-legend" id="ringsLegendBottom"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="card-3d-wrap">
          <div class="card-surface">
            <div class="card-body">
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px;">
                <div>
                  <span class="card-header-title">Equipes por Processo</span>
                  <span class="card-header-sub" style="margin-left:5px;">(Clique p/ filtrar)</span>
                </div>
                <button type="button" class="btn-chart-label" data-chart-label="barrasProc" title="Mostrar ou ocultar rótulos">
                  <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                    <circle cx="7" cy="7" r="1.4" class="svg-duotone-fill" />
                  </svg>
                  <span>Rótulos</span>
                </button>
              </div>
              <div style="height: 205px; width: 100%;">
                <canvas id="chartBarrasProcessos"></canvas>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- GRADE INFERIOR -->
      <div class="bottom-two-grid">
        <div class="card-3d-wrap">
          <div class="card-surface">
            <div class="card-body">
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px;">
                <div>
                  <span class="card-header-title">Distribuição por Tipo de Veículo</span>
                  <span class="card-header-sub" style="margin-left:5px;">(Clique p/ filtrar)</span>
                </div>
                <button type="button" class="btn-chart-label" data-chart-label="barrasVeic" title="Mostrar ou ocultar rótulos">
                  <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                    <circle cx="7" cy="7" r="1.4" class="svg-duotone-fill" />
                  </svg>
                  <span>Rótulos</span>
                </button>
              </div>
              <div style="height: 195px; width: 100%;">
                <canvas id="chartBarrasVeiculos"></canvas>
              </div>
            </div>
          </div>
        </div>

        <div class="card-3d-wrap">
          <div class="card-surface">
            <div class="card-body">
              <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:4px;">
                <span class="card-header-title">Ativas x Indisponíveis por Supervisor</span>
                <button type="button" class="btn-chart-label" data-chart-label="supComp" title="Mostrar ou ocultar rótulos">
                  <svg class="svg-icon svg-duotone" width="11" height="11" viewBox="0 0 24 24">
                    <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
                    <circle cx="7" cy="7" r="1.4" class="svg-duotone-fill" />
                  </svg>
                  <span>Rótulos</span>
                </button>
              </div>
              <div style="height: 195px; width: 100%;">
                <canvas id="chartSupComparativo"></canvas>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TABELA CONSOLIDADA -->
      <div class="card-3d-wrap">
        <div class="card-surface">
          <div class="card-body tabular">
            <div class="table-toolbar">
              <div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">
                <span class="card-header-title">Detalhamento de Equipes — Estrutura Processo</span>
                <div class="quick-status-pills" id="quickStatusPills">
                  <button type="button" class="quick-pill-btn active" data-qstatus="ALL">Todos</button>
                  <button type="button" class="quick-pill-btn" data-qstatus="ATIVO">Ativo</button>
                  <button type="button" class="quick-pill-btn" data-qstatus="OFICINA">Oficina</button>
                  <button type="button" class="quick-pill-btn" data-qstatus="FERIAS">Férias</button>
                  <button type="button" class="quick-pill-btn" data-qstatus="MOBILIZAR">Mobilizar</button>
                </div>
              </div>
              <span class="card-header-sub" id="lblQtdLinhas">0 linhas · Clique p/ inspecionar</span>
            </div>
            <div class="table-wrap">
              <table class="detail-table">
                <thead>
                  <tr>
                    <th data-sort="dt">Data</th>
                    <th data-sort="proc">Processo</th>
                    <th data-sort="sup">Supervisor</th>
                    <th data-sort="eq">Equipe</th>
                    <th data-sort="veic">Veículo</th>
                    <th data-sort="equip">Equipamento</th>
                    <th data-sort="estEq">Estrutura da Equipe</th>
                    <th data-sort="statusKey">Status</th>
                  </tr>
                </thead>
                <tbody id="corpoTabela">
                  <tr><td colspan="8" style="text-align:center; padding:16px; color:var(--text-muted);">Carregando dados da planilha...</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

    </div>

    <!-- ===========================================================
         SEÇÃO 2 — PAINEL INTERATIVO LOOKER STUDIO
         =========================================================== -->
    <div class="card-3d-wrap" id="blocoLooker">
      <div class="card-surface">
        <div class="card-body">
          <div style="display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px; margin-bottom:10px;">
            <span class="card-header-title" style="display:flex; align-items:center; gap:7px;">
              <svg class="svg-icon svg-duotone c-blue" width="15" height="15" viewBox="0 0 24 24">
                <path d="M3 3v18h18" />
                <path d="M7.5 15l3.5-4 3 2.5 5-6" />
              </svg>
              Painel Looker Studio — Estrutura Processo
            </span>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="hero-btn hero-btn-blue" id="btnTelaCheia">
                <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24">
                  <path d="M8 3H4v4M16 3h4v4M8 21H4v-4M16 21h4v-4" />
                </svg>
                TELA CHEIA
              </button>
              <a href="https://lookerstudio.google.com/reporting/8e7e6849-5e2a-4e2a-aad7-83d4735c05cd/page/5jm7F"
                 target="_blank" rel="noopener noreferrer" class="hero-btn hero-btn-cyan" id="linkAbrirExterno">
                <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24">
                  <path d="M14 4h6v6M20 4l-9 9" />
                  <path d="M19 14v5a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V7.5A1.5 1.5 0 0 1 6 6h5" />
                </svg>
                ABRIR EXTERNO
              </a>
            </div>
          </div>

          <div class="looker-frame-wrap" id="lookerContainer">
            <iframe id="lookerIframe"
                    src="https://lookerstudio.google.com/embed/reporting/8e7e6849-5e2a-4e2a-aad7-83d4735c05cd/page/5jm7F"
                    allowfullscreen
                    sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox">
            </iframe>
          </div>
        </div>
      </div>
    </div>

    <!-- RODAPÉ OFICIAL -->
    <footer class="ellca-official-footer">
      <span class="footer-system-text" style="display:inline-flex; align-items:center; gap:6px;">
        <svg class="svg-icon svg-duotone" width="13" height="13" viewBox="0 0 24 24" style="color:var(--text-muted);">
          <path d="M12 3l8 3.5v5.5c0 5.2-3.4 9.5-8 11-4.6-1.5-8-5.8-8-11V6.5L12 3z" />
          <path d="M9.2 12.2l1.9 1.9 3.8-4" />
        </svg>
        Sistema ELLCA <strong>v2.8.1 Executive</strong> · Módulo: <strong>Estrutura Processo</strong>
      </span>
      <a href="#suporte" id="btnSuporteFooter" class="btn-footer-support">
        <svg class="svg-icon svg-duotone c-blue" width="13" height="13" viewBox="0 0 24 24">
          <path d="M4 13a8 8 0 0 1 16 0v5a2 2 0 0 1-2 2h-2v-6h4" />
          <path d="M4 14h4v6H6a2 2 0 0 1-2-2v-4z" />
        </svg>
        Suporte
      </a>
    </footer>

  </div>

<script>
  const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzHybDzDjWlikLTZuehRMGzKYiWjPzydHXJ0yLprFA0t17WZCt40tkqhm78XMmuFyk/exec";
  const PLANILHA_EDIT_URL = "https://docs.google.com/spreadsheets/d/1RrdaiA8uhiflOJ9Eag0sv0Oa6hoM-D28knNZRYbjtTo/edit?gid=369952144#gid=369952144";
  const CACHE_KEY = "ellca_estrutura_processo_cache_v1";
  const PREFS_KEY = "ellca_estrutura_prefs_v2";

  const FOTOS_SUPERVISORES = {};

  const AVATAR_PALETAS = [
    "linear-gradient(135deg, #1d4ed8, #0ea5e9)",
    "linear-gradient(135deg, #047857, #10b981)",
    "linear-gradient(135deg, #6d28d9, #3b82f6)",
    "linear-gradient(135deg, #b45309, #f59e0b)",
    "linear-gradient(135deg, #0369a1, #2dd4bf)",
    "linear-gradient(135deg, #4338ca, #818cf8)"
  ];

  const STATUS_OPCOES = [
    { valor: "ATIVO", rotulo: "ATIVO" },
    { valor: "OFICINA", rotulo: "OFICINA" },
    { valor: "FERIAS", rotulo: "FÉRIAS" },
    { valor: "MOBILIZAR", rotulo: "MOBILIZAR" }
  ];

  const SVG_MOON_PATHS = `<path d="M20.2 14.4A8 8 0 0 1 9.6 3.8a8.2 8.2 0 1 0 10.6 10.6z" />`;
  const SVG_SUN_PATHS = `<circle cx="12" cy="12" r="4.5" /><path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />`;
  const SVG_EYE_SLASH_PATHS = `<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.5" /><path d="M4 4l16 16" />`;
  const SVG_EYE_OPEN_PATHS = `<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" /><circle cx="12" cy="12" r="2.5" />`;

  let registros = [];
  let variacaoIA = 0;
  let charts = {};
  let ultimoEstado = null;
  let filtrosInicializados = false;
  let quickStatusFiltro = "ALL";
  let sortColuna = { campo: "eq", asc: true };
  let temaAtual = "dark";
  const valoresKpiAnteriores = { kpiTotal: 0, kpiAtivo: 0, kpiOficina: 0, kpiFeriasMob: 0, kpiHeadcount: 0 };

  const multiFiltros = {
    data:       { disponiveis: [], selecionados: new Set(), nomeTodos: "Todas as Datas" },
    processo:   { disponiveis: [], selecionados: new Set(), nomeTodos: "Todos os Processos" },
    supervisor: { disponiveis: [], selecionados: new Set(), nomeTodos: "Todos os Supervisores" },
    veiculo:    { disponiveis: [], selecionados: new Set(), nomeTodos: "Todos os Veículos" },
    status:     { disponiveis: [], selecionados: new Set(), nomeTodos: "Todos os Status" }
  };

  let rotulosAtivos = {
    principal: true,
    barrasProc: true,
    barrasVeic: true,
    supComp: true
  };

  Chart.register(ChartDataLabels);

  const neonGlowPlugin = {
    id: "neonGlowPlugin",
    beforeDatasetDraw(chart, args) {
      if (temaAtual === "light") return;
      const { ctx } = chart;
      if (chart.config.type === "doughnut") return;
      if (args.index === 0 || (chart.config.type === "bar" && args.index === chart.data.datasets.length - 1)) {
        ctx.save();
        ctx.shadowColor = "rgba(56, 189, 248, 0.28)";
        ctx.shadowBlur = 10;
      }
    },
    afterDatasetDraw(chart) { chart.ctx.restore(); }
  };
  Chart.register(neonGlowPlugin);

  function aplicarTema(tema, salvar = true) {
    temaAtual = tema === "light" ? "light" : "dark";
    document.body.classList.toggle("theme-light", temaAtual === "light");
    const svgEl = document.getElementById("svgThemeToggle");
    const txt = document.getElementById("txtThemeToggle");
    if (temaAtual === "light") {
      svgEl.innerHTML = SVG_MOON_PATHS;
      svgEl.style.color = "#1d4ed8";
      txt.textContent = "TEMA ESCURO";
    } else {
      svgEl.innerHTML = SVG_SUN_PATHS;
      svgEl.style.color = "#fbbf24";
      txt.textContent = "TEMA CLARO";
    }
    if (salvar) salvarPreferencias({ theme: temaAtual });
    if (ultimoEstado) atualizarDashboard();
  }

  function atualizarIconeMenu(oculto) {
    const svgEl = document.getElementById("svgToggleMenu");
    const txt = document.getElementById("txtToggleMenu");
    if (oculto) {
      svgEl.innerHTML = SVG_EYE_OPEN_PATHS;
      txt.textContent = "MOSTRAR MENU";
    } else {
      svgEl.innerHTML = SVG_EYE_SLASH_PATHS;
      txt.textContent = "OCULTAR MENU";
    }
  }

  function carregarPreferencias() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return;
      const p = JSON.parse(raw);
      if (p.rotulos) rotulosAtivos = { ...rotulosAtivos, ...p.rotulos };
      if (p.menuHidden) {
        document.body.classList.add("menu-hidden");
        atualizarIconeMenu(true);
      }
      if (p.viewMode) aplicarModoVisualizacao(p.viewMode);
      if (p.theme) aplicarTema(p.theme, false);
    } catch (e) {}
  }

  function salvarPreferencias(extra = {}) {
    try {
      const atual = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
      const modeAtivo = document.querySelector("#seletorModoView .mode-btn.active")?.getAttribute("data-mode") || "ambos";
      localStorage.setItem(PREFS_KEY, JSON.stringify({
        ...atual,
        rotulos: rotulosAtivos,
        menuHidden: document.body.classList.contains("menu-hidden"),
        viewMode: modeAtivo,
        theme: temaAtual,
        ...extra
      }));
    } catch (e) {}
  }

  function aplicarModoVisualizacao(mode) {
    document.querySelectorAll("#seletorModoView .mode-btn").forEach(b => {
      b.classList.toggle("active", b.getAttribute("data-mode") === mode);
    });
    document.getElementById("blocoResumo").classList.toggle("hidden-section", mode === "looker");
    document.getElementById("blocoLooker").classList.toggle("hidden-section", mode === "resumo");
  }

  function animarNumero(el, alvo, sufixo = "") {
    if (!el) return;
    const inicio = valoresKpiAnteriores[el.id] ?? 0;
    const fim = Number(alvo) || 0;
    valoresKpiAnteriores[el.id] = fim;
    if (inicio === fim) {
      el.textContent = `${fim}${sufixo}`;
      return;
    }
    const duracao = 380;
    const t0 = performance.now();
    function passo(agora) {
      const prog = Math.min((agora - t0) / duracao, 1);
      const ease = 1 - Math.pow(1 - prog, 3);
      el.textContent = `${Math.round(inicio + (fim - inicio) * ease)}${sufixo}`;
      if (prog < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  function gerarGradienteAvatar(nome) {
    let hash = 0;
    for (let i = 0; i < nome.length; i++) hash = nome.charCodeAt(i) + ((hash << 5) - hash);
    return AVATAR_PALETAS[Math.abs(hash) % AVATAR_PALETAS.length];
  }

  function renderizarSparkline(containerId, serie, cor) {
    const el = document.getElementById(containerId);
    if (!el || !serie || serie.length < 2) {
      if (el) el.innerHTML = "";
      return;
    }
    const w = 64, h = 24, pad = 3;
    const min = Math.min(...serie);
    const max = Math.max(...serie);
    const span = max - min || 1;
    const coords = serie.map((v, idx) => {
      const x = pad + (idx / (serie.length - 1)) * (w - pad * 2);
      const y = h - pad - ((v - min) / span) * (h - pad * 2);
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
    });
    const pts = coords.map(p => `${p.x},${p.y}`).join(" ");
    const areaPts = `${coords[0].x},${h - pad} ${pts} ${coords[coords.length - 1].x},${h - pad}`;
    const last = coords[coords.length - 1];

    el.innerHTML = `
      <svg class="svg-icon" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <polygon points="${areaPts}" fill="${cor}" fill-opacity="0.14" stroke="none" />
        <polyline fill="none" stroke="${cor}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" points="${pts}" />
        <circle cx="${last.x}" cy="${last.y}" r="2.3" fill="${cor}" />
      </svg>
    `;
  }

  function externalModernTooltip(context) {
    const { chart, tooltip } = context;
    const el = document.getElementById("ellcaModernTooltip");

    if (tooltip.opacity === 0) {
      el.classList.remove("visible");
      return;
    }

    const title = (tooltip.title && tooltip.title[0]) || "";
    const dataPoints = tooltip.dataPoints || [];
    if (!dataPoints.length) return;

    let rowsHtml = "";
    let totalItem = 0;

    dataPoints.forEach(dp => {
      if (chart.config.type === "doughnut" && dp.dataIndex === 1) return;
      const label = dp.dataset.label || dp.label || "";
      const rawVal = typeof dp.parsed === "object" && dp.parsed !== null
        ? (chart.options.indexAxis === "y" ? dp.parsed.x : dp.parsed.y)
        : dp.parsed;

      totalItem += Number(rawVal || 0);
      const isWarn = label.toLowerCase().includes("indisp") || label.toLowerCase().includes("oficina");
      const dotColor = isWarn ? "#f59e0b" : "#0ea5e9";

      rowsHtml += `
        <div class="tt-row">
          <span class="tt-label-wrap">
            <span class="tt-dot" style="background:${dotColor};"></span>
            <span>${label}</span>
          </span>
          <span class="tt-val">${rawVal} equipes</span>
        </div>
      `;
    });

    const footerHtml = (dataPoints.length > 1 && totalItem > 0)
      ? `<div class="tt-footer-pill"><span>Total no Grupo</span><strong class="c-blue">${totalItem} equipes</strong></div>`
      : "";

    el.innerHTML = `
      <div class="tt-header">
        <span>${title || "Detalhe"}</span>
        <svg class="svg-icon svg-duotone c-blue" width="11" height="11" viewBox="0 0 24 24">
          <rect x="4" y="3" width="6" height="5" rx="1" />
          <rect x="14" y="3" width="6" height="5" rx="1" />
          <rect x="9" y="16" width="6" height="5" rx="1" />
          <path d="M7 8v4h10V8M12 12v4" />
        </svg>
      </div>
      ${rowsHtml}${footerHtml}
    `;

    const rect = chart.canvas.getBoundingClientRect();
    const ttWidth = el.offsetWidth || 205;
    const ttHeight = el.offsetHeight || 90;

    let left = rect.left + tooltip.caretX + 14;
    let top = rect.top + tooltip.caretY - ttHeight / 2;
    if (left + ttWidth > window.innerWidth - 14) left = rect.left + tooltip.caretX - ttWidth - 14;
    if (top < 12) top = 12;
    if (top + ttHeight > window.innerHeight - 12) top = window.innerHeight - ttHeight - 12;

    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.classList.add("visible");
  }

  function obterCaminhoFotoSupervisor(nome) {
    if (!nome) return "";
    if (FOTOS_SUPERVISORES[nome]) return FOTOS_SUPERVISORES[nome];
    const slug = nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "_");
    return `../img/supervisores/${slug}.jpg`;
  }

  function atualizarRelogioAoVivo() {
    const agora = new Date();
    document.getElementById("liveClockTxt").textContent =
      `Ao Vivo · ${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
  }
  atualizarRelogioAoVivo();
  setInterval(atualizarRelogioAoVivo, 30000);

  function fecharDrawers() {
    document.getElementById("drawerBackdrop").classList.remove("open");
    document.getElementById("portalDrawer").classList.remove("open");
    document.getElementById("teamDrawer").classList.remove("open");
  }

  function abrirPortalDrawer() {
    fecharDrawers();
    document.getElementById("drawerBackdrop").classList.add("open");
    document.getElementById("portalDrawer").classList.add("open");
  }

  function abrirDrawerEquipe(reg) {
    fecharDrawers();
    document.getElementById("drawerEqTitle").textContent = reg.eq || "Equipe";
    document.getElementById("drawerEqSubtitle").textContent = `${reg.proc || "—"} · ${reg.sup || "—"}`;
    document.getElementById("drawerVeic").textContent = reg.veic || "—";
    document.getElementById("drawerEquip").textContent = reg.equip || "—";
    document.getElementById("drawerEstEq").textContent = reg.estEq || "—";
    document.getElementById("drawerStatus").textContent = reg.statusKey || "ATIVO";

    const historico = registros
      .filter(r => r.eq === reg.eq)
      .sort((a, b) => chaveDataIso(b.dt).localeCompare(chaveDataIso(a.dt)))
      .slice(0, 7);

    document.getElementById("drawerHistoryList").innerHTML = historico.map(h => {
      let badge = `<span class="pill-up">ATIVO</span>`;
      if (h.statusKey === "OFICINA") badge = `<span class="pill-warn">OFICINA</span>`;
      else if (h.statusKey === "FERIAS") badge = `<span class="pill-info">FÉRIAS</span>`;
      else if (h.statusKey === "MOBILIZAR") badge = `<span class="pill-down">MOBILIZAR</span>`;
      return `<div class="drawer-history-item"><div><strong style="color:var(--text-primary);">${h.dt}</strong><span style="color:var(--text-muted); margin-left:6px;">${h.sup || ""}</span></div>${badge}</div>`;
    }).join("") || `<div class="card-header-sub">Sem histórico adicional.</div>`;

    document.getElementById("drawerBackdrop").classList.add("open");
    document.getElementById("teamDrawer").classList.add("open");
  }

  function configurarAcoesGlobais() {
    document.getElementById("linkEditarPlanilha").href = PLANILHA_EDIT_URL;
    document.getElementById("btnToggleTheme").addEventListener("click", () => {
      aplicarTema(temaAtual === "dark" ? "light" : "dark", true);
    });
    document.getElementById("btnAbrirPortalDrawer").addEventListener("click", abrirPortalDrawer);
    document.getElementById("btnClosePortalDrawer").addEventListener("click", fecharDrawers);
    document.getElementById("btnCloseTeamDrawer").addEventListener("click", fecharDrawers);
    document.getElementById("drawerBackdrop").addEventListener("click", fecharDrawers);

    document.getElementById("btnVoltarNav").addEventListener("click", () => {
      if (window.history.length > 1) window.history.back();
      else window.location.href = "../dashboard/dashboard.html";
    });

    document.getElementById("btnBaixarPlanilha").addEventListener("click", () => {
      const lista = (ultimoEstado && ultimoEstado.filtrados) || [];
      if (!lista.length) {
        alert("Não há dados filtrados para exportar no momento.");
        return;
      }
      const cabecalho = ["DATA", "PROCESSO", "SUPERVISOR", "EQUIPE", "VEICULO", "EQUIPAMENTO", "ESTRUTURA_EQUIPE", "STATUS"];
      const linhas = lista.map(r => [r.dt, r.proc, r.sup, r.eq, r.veic, r.equip, r.estEq, r.statusKey]
        .map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(";"));
      const blob = new Blob(["\uFEFF" + [cabecalho.join(";"), ...linhas].join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `estrutura_processo_ellca_${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("btnSuporteFooter").addEventListener("click", (e) => {
      e.preventDefault();
      alert("Suporte TI / BI Ellca — Rodrigo.lopes@ellca2.com.br");
    });

    document.querySelectorAll("#seletorModoView .mode-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-mode");
        aplicarModoVisualizacao(mode);
        salvarPreferencias({ viewMode: mode });
      });
    });

    document.getElementById("btnTelaCheia").addEventListener("click", () => {
      const wrap = document.getElementById("lookerContainer");
      if (wrap.requestFullscreen) wrap.requestFullscreen();
    });

    document.querySelectorAll("table.detail-table thead th[data-sort]").forEach(th => {
      th.addEventListener("click", () => {
        const campo = th.getAttribute("data-sort");
        if (sortColuna.campo === campo) sortColuna.asc = !sortColuna.asc;
        else sortColuna = { campo, asc: true };
        if (ultimoEstado) renderizarTabela(ultimoEstado.filtrados);
      });
    });

    document.querySelectorAll("#quickStatusPills .quick-pill-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#quickStatusPills .quick-pill-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        quickStatusFiltro = btn.getAttribute("data-qstatus");
        if (ultimoEstado) renderizarTabela(ultimoEstado.filtrados);
      });
    });
  }

  document.querySelectorAll(".card-3d-wrap").forEach(wrap => {
    const surface = wrap.querySelector(".card-surface");
    if (!surface) return;
    wrap.addEventListener("mousemove", (e) => {
      const rect = wrap.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      surface.style.setProperty("--ry", `${(nx * 1.8).toFixed(2)}deg`);
      surface.style.setProperty("--rx", `${(-ny * 1.8).toFixed(2)}deg`);
    });
    wrap.addEventListener("mouseleave", () => {
      surface.style.setProperty("--ry", "0deg");
      surface.style.setProperty("--rx", "0deg");
    });
  });

  const num = (v) => {
    if (typeof v === "number") return v;
    if (!v) return 0;
    return parseFloat(String(v).replace(/[^\d.-]/g, "")) || 0;
  };

  function estimarColaboradoresEquipe(estEqStr) {
    if (!estEqStr) return 2;
    const nums = String(estEqStr).match(/\d+/g);
    if (nums && nums.length) {
      const soma = nums.reduce((acc, n) => acc + parseInt(n, 10), 0);
      if (soma > 0 && soma <= 15) return soma;
    }
    const partes = String(estEqStr).split(/[+,;/|-]+/).map(s => s.trim()).filter(Boolean);
    return partes.length > 0 ? partes.length : 2;
  }

  const chaveDataIso = (dtStr) => {
    const m = String(dtStr || "").match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    return m ? `${m[3]}-${m[2]}-${m[1]}` : String(dtStr || "");
  };

  function configurarDropdownsMultiSelect() {
    if (filtrosInicializados) return;
    filtrosInicializados = true;

    Object.keys(multiFiltros).forEach(campo => {
      const trigger = document.getElementById(`msTrigger_${campo}`);
      const dropdown = document.getElementById(`msDropdown_${campo}`);
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const jaAberto = dropdown.classList.contains("open");
        fecharTodosDropdownsMulti();
        if (!jaAberto) {
          dropdown.classList.add("open");
          trigger.classList.add("open");
        }
      });
      dropdown.addEventListener("click", (e) => e.stopPropagation());
    });

    document.addEventListener("click", fecharTodosDropdownsMulti);

    document.querySelectorAll("[data-ms-all]").forEach(btn => {
      btn.addEventListener("click", () => {
        const campo = btn.getAttribute("data-ms-all");
        const st = multiFiltros[campo];
        st.selecionados = new Set(st.disponiveis.map(item => String(item.valor)));
        sincronizarCheckboxesMulti(campo);
        atualizarDashboard();
      });
    });

    document.querySelectorAll("[data-ms-none]").forEach(btn => {
      btn.addEventListener("click", () => {
        const campo = btn.getAttribute("data-ms-none");
        multiFiltros[campo].selecionados.clear();
        sincronizarCheckboxesMulti(campo);
        atualizarDashboard();
      });
    });

    document.getElementById("buscaRapida").addEventListener("input", atualizarDashboard);

    document.getElementById("btnLimparFiltros").addEventListener("click", () => {
      const datasUnicas = multiFiltros.data.disponiveis.map(d => d.valor);
      const dataPadrao = datasUnicas.length ? [datasUnicas[datasUnicas.length - 1]] : [];
      renderizarOpcoesMulti("data", multiFiltros.data.disponiveis, dataPadrao);
      renderizarOpcoesMulti("processo", multiFiltros.processo.disponiveis);
      renderizarOpcoesMulti("supervisor", multiFiltros.supervisor.disponiveis);
      renderizarOpcoesMulti("veiculo", multiFiltros.veiculo.disponiveis);
      renderizarOpcoesMulti("status", STATUS_OPCOES);
      document.getElementById("buscaRapida").value = "";
      quickStatusFiltro = "ALL";
      document.querySelectorAll("#quickStatusPills .quick-pill-btn").forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-qstatus") === "ALL");
      });
      atualizarDashboard();
    });
  }

  function fecharTodosDropdownsMulti() {
    document.querySelectorAll(".multi-select-dropdown").forEach(d => d.classList.remove("open"));
    document.querySelectorAll(".multi-select-trigger").forEach(t => t.classList.remove("open"));
  }

  function renderizarOpcoesMulti(campo, opcoes, valoresIniciais) {
    const st = multiFiltros[campo];
    st.disponiveis = opcoes;
    st.selecionados = valoresIniciais
      ? new Set(valoresIniciais.map(String))
      : new Set(opcoes.map(o => String(o.valor)));

    const listEl = document.getElementById(`msList_${campo}`);
    listEl.innerHTML = opcoes.map(op => {
      const valStr = String(op.valor);
      const checked = st.selecionados.has(valStr) ? "checked" : "";
      return `<label class="multi-select-option"><input type="checkbox" value="${valStr}" ${checked} /><span title="${op.rotulo}">${op.rotulo}</span></label>`;
    }).join("");

    listEl.querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.addEventListener("change", () => {
        if (cb.checked) st.selecionados.add(cb.value);
        else st.selecionados.delete(cb.value);
        atualizarTextoTriggerMulti(campo);
        atualizarDashboard();
      });
    });

    atualizarTextoTriggerMulti(campo);
  }

  function sincronizarCheckboxesMulti(campo) {
    const st = multiFiltros[campo];
    document.getElementById(`msList_${campo}`).querySelectorAll('input[type="checkbox"]').forEach(cb => {
      cb.checked = st.selecionados.has(cb.value);
    });
    atualizarTextoTriggerMulti(campo);
  }

  function atualizarTextoTriggerMulti(campo) {
    const st = multiFiltros[campo];
    const labelEl = document.getElementById(`msLabel_${campo}`);
    const total = st.disponiveis.length;
    const qtdSel = st.selecionados.size;
    if (!total) { labelEl.textContent = "Sem opções"; return; }
    if (qtdSel === 0 || qtdSel === total) { labelEl.textContent = `${st.nomeTodos} (${total})`; return; }
    const selOrd = st.disponiveis.filter(o => st.selecionados.has(String(o.valor)));
    if (qtdSel === 1) labelEl.textContent = selOrd[0].rotulo;
    else if (qtdSel === 2) labelEl.textContent = `${selOrd[0].rotulo}, ${selOrd[1].rotulo}`;
    else labelEl.textContent = `${qtdSel} selecionados`;
  }

  function obterValoresAtivosMulti(campo) {
    const st = multiFiltros[campo];
    if (st.selecionados.size === 0 || st.selecionados.size === st.disponiveis.length) {
      return new Set(st.disponiveis.map(o => String(o.valor)));
    }
    return st.selecionados;
  }

  function processarMatriz(matriz, ultimaAttCache = "") {
    let ultimaDataValida = "";
    let ultimaAtt = ultimaAttCache;

    registros = matriz.slice(1).map(row => {
      let dt = String(row[0] || "").trim();
      if (dt) ultimaDataValida = dt;
      else dt = ultimaDataValida;

      const proc = String(row[1] || "").trim().toUpperCase();
      const sup = String(row[2] || "").trim().toUpperCase();
      const eq = String(row[3] || "").trim().toUpperCase();
      const veic = String(row[4] || "").trim().toUpperCase();
      const equip = String(row[5] || "").trim().toUpperCase();
      const estEq = String(row[6] || "").trim();
      const ativo = num(row[7]);
      const mob = num(row[8]);
      const oficina = num(row[9]);
      const ferias = num(row[10]);
      const att = String(row[11] || "").trim();
      if (att && !ultimaAtt) ultimaAtt = att;

      let statusKey = "ATIVO";
      if (oficina > 0) statusKey = "OFICINA";
      else if (ferias > 0) statusKey = "FERIAS";
      else if (mob > 0) statusKey = "MOBILIZAR";

      const qtdColab = estimarColaboradoresEquipe(estEq);

      return { dt, proc, sup, eq, veic, equip, estEq, ativo, mob, oficina, ferias, statusKey, qtdColab };
    }).filter(x => x.eq && x.eq !== "EQUIPE");

    document.getElementById("lblStatusPlanilha").textContent = ultimaAtt
      ? `Aba "Estrutura Processo" conectada • ${registros.length} registros • Atualizado em ${ultimaAtt}`
      : `Aba "Estrutura Processo" conectada • ${registros.length} registros`;

    popularFiltros();
    atualizarDashboard();
  }

  function tentarCarregarCacheInicial() {
    try {
      const raw = sessionStorage.getItem(CACHE_KEY);
      if (!raw) return;
      const cached = JSON.parse(raw);
      if (cached && Array.isArray(cached.rows) && cached.rows.length > 1) {
        processarMatriz(cached.rows, cached.ultimaAtt || "");
      }
    } catch (e) {}
  }

  async function carregarDados() {
    const btnAtualizar = document.getElementById("btnAtualizarDados");
    btnAtualizar.disabled = true;
    btnAtualizar.innerHTML = `
      <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24" style="animation: borderGlide 0.9s linear infinite;">
        <path d="M20 12a8 8 0 0 1-13.66 5.66" />
        <path d="M4 12a8 8 0 0 1 13.66-5.66" />
      </svg>
      <span>ATUALIZANDO...</span>
    `;

    try {
      const resp = await fetch(APPS_SCRIPT_URL, { cache: "no-store" });
      const json = await resp.json();
      if (json && Array.isArray(json.rows)) {
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ rows: json.rows, savedAt: Date.now() })); } catch (e) {}
        processarMatriz(json.rows);
      } else if (json && json.error) {
        document.getElementById("lblStatusPlanilha").textContent = `Erro no Apps Script: ${json.error}`;
      } else {
        throw new Error("Resposta inválida do Apps Script.");
      }
      atualizarRelogioAoVivo();
    } catch (err) {
      console.error(err);
      if (!registros.length) {
        document.getElementById("lblStatusPlanilha").textContent =
          'Erro ao conectar no Apps Script. Verifique se a implantação está publicada para "Qualquer pessoa".';
      }
    } finally {
      btnAtualizar.disabled = false;
      btnAtualizar.innerHTML = `
        <svg class="svg-icon svg-duotone" width="12" height="12" viewBox="0 0 24 24">
          <path d="M20 12a8 8 0 0 1-13.66 5.66L4 15.32" />
          <path d="M4 12a8 8 0 0 1 13.66-5.66L20 8.68" />
          <path d="M4 19v-3.68h3.68M20 5v3.68h-3.68" />
        </svg>
        <span>ATUALIZAR</span>
      `;
    }
  }

  function popularFiltros() {
    const datasUnicas = [...new Set(registros.map(r => r.dt).filter(Boolean))].sort((a, b) => chaveDataIso(a).localeCompare(chaveDataIso(b)));
    const processos = [...new Set(registros.map(r => r.proc).filter(Boolean))].sort();
    const supervisores = [...new Set(registros.map(r => r.sup).filter(Boolean))].sort();
    const veiculos = [...new Set(registros.map(r => r.veic).filter(Boolean))].sort();

    configurarDropdownsMultiSelect();

    const dataPadrao = datasUnicas.length ? [datasUnicas[datasUnicas.length - 1]] : [];
    renderizarOpcoesMulti("data", datasUnicas.map(d => ({ valor: d, rotulo: d })), dataPadrao);
    renderizarOpcoesMulti("processo", processos.map(p => ({ valor: p, rotulo: p })));
    renderizarOpcoesMulti("supervisor", supervisores.map(s => ({ valor: s, rotulo: s })));
    renderizarOpcoesMulti("veiculo", veiculos.map(v => ({ valor: v, rotulo: v })));
    renderizarOpcoesMulti("status", STATUS_OPCOES);
  }

  function atualizarDashboard() {
    const datasAtivas = obterValoresAtivosMulti("data");
    const procsAtivos = obterValoresAtivosMulti("processo");
    const supsAtivos = obterValoresAtivosMulti("supervisor");
    const veicsAtivos = obterValoresAtivosMulti("veiculo");
    const statusAtivos = obterValoresAtivosMulti("status");
    const termoBusca = document.getElementById("buscaRapida").value.trim().toLowerCase();

    const filtrados = registros.filter(r =>
      datasAtivas.has(r.dt) &&
      procsAtivos.has(r.proc) &&
      supsAtivos.has(r.sup) &&
      veicsAtivos.has(r.veic) &&
      statusAtivos.has(r.statusKey) &&
      (!termoBusca || `${r.dt} ${r.proc} ${r.sup} ${r.eq} ${r.veic} ${r.equip} ${r.estEq} ${r.statusKey}`.toLowerCase().includes(termoBusca))
    );

    const total = filtrados.length;
    const ativo = filtrados.reduce((a, b) => a + b.ativo, 0);
    const oficina = filtrados.reduce((a, b) => a + b.oficina, 0);
    const ferias = filtrados.reduce((a, b) => a + b.ferias, 0);
    const mob = filtrados.reduce((a, b) => a + b.mob, 0);
    const indisp = oficina + ferias + mob;

    const colabAtivos = filtrados.reduce((acc, r) => acc + (r.ativo > 0 ? r.qtdColab : 0), 0);
    const colabTotal = filtrados.reduce((acc, r) => acc + r.qtdColab, 0);
    const mediaColab = ativo > 0 ? (colabAtivos / ativo) : 0;

    const dispNum = total > 0 ? (ativo / total) * 100 : 0;
    const oficinaPct = total > 0 ? (oficina / total) * 100 : 0;
    const datasUnicasFiltradas = [...new Set(filtrados.map(r => r.dt).filter(Boolean))];

    document.querySelector("#badgeDatasRef span").textContent =
      `${datasUnicasFiltradas.length} ${datasUnicasFiltradas.length === 1 ? "Data Filtrada" : "Datas Filtradas"}`;
    document.querySelector("#badgeEquipesAtivas span").textContent =
      `${ativo} Equipes Ativas`;

    const heroScoreEl = document.getElementById("heroReadinessScore");
    heroScoreEl.textContent = `${dispNum.toFixed(1).replace(".", ",")}%`;
    heroScoreEl.style.color = dispNum >= 85 ? "var(--accent-emerald)" : (dispNum >= 70 ? "var(--accent-amber)" : "var(--accent-rose)");
    document.getElementById("heroReadinessDetail").textContent = `${ativo} ativas · ${indisp} indisponíveis`;

    animarNumero(document.getElementById("kpiTotal"), total);
    animarNumero(document.getElementById("kpiAtivo"), ativo);
    animarNumero(document.getElementById("kpiOficina"), oficina);
    animarNumero(document.getElementById("kpiFeriasMob"), ferias + mob);
    animarNumero(document.getElementById("kpiHeadcount"), colabAtivos);

    document.getElementById("pillsTotal").innerHTML = `<span class="pill-up">Ativo: ${ativo}</span><span class="pill-warn">Mobilizar: ${mob}</span>`;
    document.getElementById("pillsAtivo").innerHTML = `<span>Disponibilidade</span><span class="pill-up">${dispNum.toFixed(1).replace(".", ",")}%</span>`;
    document.getElementById("badgePctOficina").textContent = `${oficinaPct.toFixed(1).replace(".", ",")}%`;
    document.getElementById("pillsFeriasMob").innerHTML = `<span class="pill-info">Férias: ${ferias}</span><span class="pill-down">Mobilizar: ${mob}</span>`;
    document.getElementById("badgeMediaColab").textContent = `${mediaColab.toFixed(1).replace(".", ",")} / eq.`;
    document.getElementById("badgeHeadcountTotal").textContent = `de ${colabTotal} prev.`;

    const baseHistorica = registros.filter(r =>
      procsAtivos.has(r.proc) &&
      supsAtivos.has(r.sup) &&
      veicsAtivos.has(r.veic) &&
      statusAtivos.has(r.statusKey) &&
      (!termoBusca || `${r.dt} ${r.proc} ${r.sup} ${r.eq} ${r.veic} ${r.equip} ${r.estEq} ${r.statusKey}`.toLowerCase().includes(termoBusca))
    );

    const porData = {};
    baseHistorica.forEach(r => {
      if (!r.dt) return;
      if (!porData[r.dt]) porData[r.dt] = { total: 0, ativas: 0, oficina: 0, feriasMob: 0, indisp: 0 };
      porData[r.dt].total += 1;
      porData[r.dt].ativas += r.ativo;
      porData[r.dt].oficina += r.oficina;
      porData[r.dt].feriasMob += (r.ferias + r.mob);
      porData[r.dt].indisp += (r.oficina + r.ferias + r.mob);
    });

    const datasOrd = Object.keys(porData).sort((a, b) => chaveDataIso(a).localeCompare(chaveDataIso(b)));
    renderizarSparkline("sparkTotal", datasOrd.map(d => porData[d].total), "#0ea5e9");
    renderizarSparkline("sparkAtivo", datasOrd.map(d => porData[d].ativas), "#10b981");
    renderizarSparkline("sparkOficina", datasOrd.map(d => porData[d].oficina), "#f59e0b");
    renderizarSparkline("sparkFeriasMob", datasOrd.map(d => porData[d].feriasMob), "#6366f1");

    document.getElementById("pctDispBadge").textContent = `${dispNum.toFixed(0)}% disp.`;
    document.getElementById("kpiAtivoSide").textContent = `${ativo} ativas`;
    document.getElementById("statusFrotaTxt").textContent = `de ${total} equipes mapeadas`;

    const arcoLen = 308;
    const fracDisp = Math.min(Math.max(dispNum / 100, 0), 1);
    document.getElementById("gaugeArcPath").style.strokeDashoffset = (arcoLen * (1 - fracDisp)).toFixed(1);
    document.getElementById("gaugePctValue").textContent = `${dispNum.toFixed(0)}%`;
    document.getElementById("gaugeIndispTxt").textContent = `${indisp} equipes.`;
    document.getElementById("gaugeAtivoRatioTxt").textContent = `${ativo} / ${total}`;

    ultimoEstado = { filtrados, total, ativo, oficina, ferias, mob, indisp, dispNum, colabAtivos, colabTotal };

    atualizarTextoIA();
    renderizarMatrizProcessos(filtrados);
    renderizarGraficoEvolucao(datasOrd, porData, total, dispNum);
    renderizarAneisStatus(total, ativo, oficina, ferias, mob);
    renderizarBarrasProcessos(filtrados);
    renderizarBarrasVeiculos(filtrados);
    renderizarSupComparativo(filtrados);
    renderizarListaSupervisores(filtrados);
    renderizarTabela(filtrados);
  }

  function renderizarMatrizProcessos(filtrados) {
    const mapa = {};
    filtrados.forEach(r => {
      const p = r.proc || "OUTROS";
      if (!mapa[p]) mapa[p] = { total: 0, ativas: 0, oficina: 0, feriasMob: 0 };
      mapa[p].total += 1;
      mapa[p].ativas += r.ativo;
      mapa[p].oficina += r.oficina;
      mapa[p].feriasMob += (r.ferias + r.mob);
    });

    const linhas = Object.entries(mapa).sort((a, b) => b[1].total - a[1].total);
    const tbody = document.getElementById("corpoMatrizProcessos");

    if (!linhas.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:12px; color:var(--text-muted);">Sem processos no filtro atual.</td></tr>`;
      return;
    }

    tbody.innerHTML = linhas.map(([proc, d]) => {
      const pct = d.total > 0 ? (d.ativas / d.total) * 100 : 0;
      const corBarra = pct >= 85 ? "#10b981" : (pct >= 70 ? "#f59e0b" : "#ef4444");
      return `
        <tr data-matrix-proc="${proc}">
          <td style="font-weight:800; color:var(--text-primary);">${proc}</td>
          <td>${d.total}</td>
          <td class="c-emerald" style="font-weight:700;">${d.ativas}</td>
          <td style="color:var(--accent-amber);">${d.oficina}</td>
          <td>${d.feriasMob}</td>
          <td>
            <span class="sla-bar-bg"><span class="sla-bar-fill" style="width:${pct.toFixed(0)}%; background:${corBarra};"></span></span>
            <strong style="color:${corBarra};">${pct.toFixed(0)}%</strong>
          </td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll("tr[data-matrix-proc]").forEach(tr => {
      tr.addEventListener("click", () => alternarFiltroCross("processo", tr.getAttribute("data-matrix-proc")));
    });
  }

  function atualizarTextoIA() {
    if (!ultimoEstado) return;
    const { filtrados, total, ativo, oficina, ferias, mob, dispNum, colabAtivos } = ultimoEstado;
    const porProc = {};
    filtrados.forEach(r => { if (r.proc) porProc[r.proc] = (porProc[r.proc] || 0) + 1; });
    const topProc = Object.entries(porProc).sort((a, b) => b[1] - a[1])[0];
    const nomeTopProc = topProc ? topProc[0] : "sem processo";
    const qtdTopProc = topProc ? topProc[1] : 0;

    const leituras = [
      `<strong>Síntese Executiva:</strong> Capacidade ativa de <strong>${ativo} equipes</strong> (~<strong>${colabAtivos} colaboradores</strong> em campo), atingindo <strong>${dispNum.toFixed(1).replace(".", ",")}%</strong> de prontidão sobre ${total} mapeadas. O processo <strong>${nomeTopProc}</strong> concentra ${qtdTopProc} frentes.`,
      `<strong>Gargalos de Frota & Mobilização:</strong> Existem <strong>${oficina} veículos em oficina</strong>, <strong>${ferias} equipes em férias</strong> e <strong>${mob} em mobilização</strong>. Liberar a fila de oficina eleva imediatamente o SLA operacional.`,
      `<strong>Governança & Supervisão:</strong> Clique em qualquer linha da <em>Matriz por Processo</em> ou em um <em>Supervisor</em> para isolar o desempenho da carteira e inspecionar cada equipe.`
    ];

    document.getElementById("textoInsightIA").innerHTML = leituras[variacaoIA % leituras.length];
  }

  function criarDegradeNeonVertical(ctx) {
    const { chart } = ctx;
    const { ctx: c, chartArea } = chart;
    if (!chartArea) return "#2563eb";
    const g = c.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
    g.addColorStop(0, "#1d4ed8");
    g.addColorStop(0.55, "#2563eb");
    g.addColorStop(1, "#38bdf8");
    return g;
  }

  function criarDegradeNeonHorizontal(ctx) {
    const { chart } = ctx;
    const { ctx: c, chartArea } = chart;
    if (!chartArea) return "#2563eb";
    const g = c.createLinearGradient(chartArea.left, 0, chartArea.right, 0);
    g.addColorStop(0, "#1d4ed8");
    g.addColorStop(0.55, "#2563eb");
    g.addColorStop(1, "#38bdf8");
    return g;
  }

  function criarDegradeAreaNeon(ctx) {
    const { chart } = ctx;
    const { ctx: c, chartArea } = chart;
    if (!chartArea) return "rgba(37, 99, 235, 0.28)";
    const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    g.addColorStop(0, temaAtual === "light" ? "rgba(2, 132, 199, 0.25)" : "rgba(56, 189, 248, 0.36)");
    g.addColorStop(1, "rgba(4, 7, 15, 0.0)");
    return g;
  }

  function criarDegradeAmberVertical(ctx) {
    const { chart } = ctx;
    const { ctx: c, chartArea } = chart;
    if (!chartArea) return "#d97706";
    const g = c.createLinearGradient(0, chartArea.bottom, 0, chartArea.top);
    g.addColorStop(0, "#b45309");
    g.addColorStop(1, "#fbbf24");
    return g;
  }

  function criarDegradeAreaAmber(ctx) {
    const { chart } = ctx;
    const { ctx: c, chartArea } = chart;
    if (!chartArea) return "rgba(251, 191, 36, 0.16)";
    const g = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
    g.addColorStop(0, "rgba(245, 158, 11, 0.22)");
    g.addColorStop(1, "rgba(4, 7, 15, 0.0)");
    return g;
  }

  function alternarFiltroCross(campo, valor) {
    const st = multiFiltros[campo];
    if (!st) return;
    if (st.selecionados.size === 1 && st.selecionados.has(valor)) {
      st.selecionados = new Set(st.disponiveis.map(o => String(o.valor)));
    } else {
      st.selecionados = new Set([valor]);
    }
    sincronizarCheckboxesMulti(campo);
    atualizarDashboard();
  }

  function renderizarGraficoEvolucao(datasOrd, porData, total, dispNum) {
    const isLight = temaAtual === "light";
    const tickColor = isLight ? "#64748b" : "#94a3b8";
    const gridColor = isLight ? "rgba(15, 23, 42, 0.06)" : "rgba(255, 255, 255, 0.05)";
    const labelColor = isLight ? "#0f172a" : "#e0f2fe";

    const labels = datasOrd.map(d => d.slice(0, 5));
    const serieAtivas = datasOrd.map(d => porData[d].ativas);
    const serieIndisp = datasOrd.map(d => porData[d].indisp);

    document.getElementById("valorDestaqueCurva").textContent = `${total} ${total === 1 ? "equipe" : "equipes"}`;
    const badgeDisp = document.getElementById("badgeDispCurva");
    badgeDisp.textContent = `${dispNum.toFixed(1).replace(".", ",")}% ativas`;
    badgeDisp.className = (dispNum >= 85 ? "pill-up" : "pill-warn") + " tabular";

    const maxVal = Math.max(0, ...serieAtivas, ...serieIndisp);

    if (charts.principal) charts.principal.destroy();
    charts.principal = new Chart(document.getElementById("chartEstruturaEvolucao"), {
      type: "line",
      data: {
        labels,
        datasets: [
          {
            label: "Equipes Ativas",
            data: serieAtivas,
            borderColor: isLight ? "#0284c7" : "#38bdf8",
            backgroundColor: (c) => criarDegradeAreaNeon(c),
            fill: true,
            borderWidth: 2.3,
            tension: 0.38,
            pointRadius: datasOrd.length <= 15 ? 3 : 0,
            pointHoverRadius: 5,
            pointBackgroundColor: isLight ? "#0284c7" : "#38bdf8",
            pointBorderColor: isLight ? "#ffffff" : "#04070e",
            pointBorderWidth: 1.5
          },
          {
            label: "Indisponíveis",
            data: serieIndisp,
            borderColor: "#f59e0b",
            backgroundColor: (c) => criarDegradeAreaAmber(c),
            fill: true,
            borderWidth: 1.8,
            tension: 0.38,
            pointRadius: datasOrd.length <= 15 ? 2.5 : 0,
            pointHoverRadius: 4.5,
            pointBackgroundColor: "#f59e0b",
            pointBorderColor: isLight ? "#ffffff" : "#04070e",
            pointBorderWidth: 1.2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        layout: { padding: { top: 20, right: 14, left: 6, bottom: 2 } },
        plugins: {
          legend: { display: false },
          datalabels: {
            display: (c) => rotulosAtivos.principal && c.datasetIndex === 0 && serieAtivas.length <= 16,
            align: "top",
            offset: 5,
            color: labelColor,
            font: { size: 9, weight: "700" },
            formatter: v => v > 0 ? v : ""
          },
          tooltip: { enabled: false, external: externalModernTooltip }
        },
        scales: {
          x: { border: { display: false }, ticks: { color: tickColor, font: { size: 10 }, padding: 5 }, grid: { display: false } },
          y: { border: { display: false }, beginAtZero: true, suggestedMax: maxVal * 1.24 || 10, ticks: { color: tickColor, font: { size: 10 }, padding: 6, precision: 0 }, grid: { color: gridColor } }
        }
      }
    });
  }

  function renderizarAneisStatus(total, ativo, oficina, ferias, mob) {
    const isLight = temaAtual === "light";
    const totalBase = total || 1;
    document.getElementById("ringsTotalCenter").textContent = total;

    const itens = [
      { nome: "ATIVO", val: ativo, cor: "#10b981", borda: "rgba(16, 185, 129, 0.55)" },
      { nome: "OFICINA", val: oficina, cor: "#f59e0b", borda: "rgba(245, 158, 11, 0.50)" },
      { nome: "FÉRIAS / MOB.", val: ferias + mob, cor: "#0ea5e9", borda: "rgba(14, 165, 233, 0.50)" }
    ];

    const trilhaFundo = isLight ? "rgba(226, 232, 240, 0.85)" : "rgba(8, 14, 28, 0.72)";
    const trilhaBorda = isLight ? "rgba(203, 213, 225, 0.9)" : "rgba(12, 18, 32, 0.85)";

    const datasets = itens.map(it => ({
      label: it.nome,
      data: [it.val, Math.max(totalBase - it.val, 0) || (it.val === 0 ? 1 : 0)],
      backgroundColor: [it.cor, trilhaFundo],
      borderColor: [it.borda, trilhaBorda],
      borderWidth: 1,
      borderRadius: [12, 0]
    }));

    document.getElementById("ringsLegendBottom").innerHTML = itens.map(it => `
      <div>
        <div class="ring-leg-val">${it.val} equipes.</div>
        <div class="ring-leg-name" title="${it.nome}">
          <span class="ring-dot" style="background:${it.cor};"></span>
          <span>${it.nome}</span>
        </div>
      </div>
    `).join("");

    if (charts.pizza) charts.pizza.destroy();
    charts.pizza = new Chart(document.getElementById("chartAneisStatus"), {
      type: "doughnut",
      data: { labels: ["Equipes", "Restante"], datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        rotation: -115,
        cutout: "46%",
        plugins: { legend: { display: false }, datalabels: { display: false }, tooltip: { enabled: false, external: externalModernTooltip } }
      }
    });
  }

  function renderizarBarrasProcessos(filtrados) {
    const isLight = temaAtual === "light";
    const tickColor = isLight ? "#64748b" : "#94a3b8";
    const yTickColor = isLight ? "#0f172a" : "#f8fafc";
    const labelColor = isLight ? "#0f172a" : "#e0f2fe";

    const porProc = {};
    filtrados.forEach(r => { if (r.proc) porProc[r.proc] = (porProc[r.proc] || 0) + 1; });
    const top = Object.entries(porProc).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const maxVal = Math.max(0, ...top.map(e => e[1]));

    if (charts.barrasProc) charts.barrasProc.destroy();
    charts.barrasProc = new Chart(document.getElementById("chartBarrasProcessos"), {
      type: "bar",
      data: {
        labels: top.map(e => e[0]),
        datasets: [{
          label: "Equipes",
          data: top.map(e => e[1]),
          backgroundColor: (c) => criarDegradeNeonHorizontal(c),
          borderColor: "rgba(56, 189, 248, 0.42)",
          borderWidth: 0.8,
          borderRadius: 7,
          borderSkipped: false
        }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        onClick: (_, elements) => {
          if (!elements.length) return;
          const idx = elements[0].index;
          if (top[idx]) alternarFiltroCross("processo", top[idx][0]);
        },
        layout: { padding: { top: 6, right: 34, left: 4, bottom: 2 } },
        plugins: {
          legend: { display: false },
          datalabels: { display: () => rotulosAtivos.barrasProc, anchor: "end", align: "right", offset: 5, color: labelColor, font: { size: 9, weight: "700" }, formatter: v => v },
          tooltip: { enabled: false, external: externalModernTooltip }
        },
        scales: {
          x: { border: { display: false }, beginAtZero: true, suggestedMax: maxVal * 1.25 || 5, ticks: { color: tickColor, font: { size: 9 }, padding: 4, precision: 0 }, grid: { display: false } },
          y: { border: { display: false }, ticks: { color: yTickColor, font: { size: 9.5, weight: "600" }, padding: 5 }, grid: { display: false } }
        }
      }
    });
  }

  function renderizarBarrasVeiculos(filtrados) {
    const isLight = temaAtual === "light";
    const tickColor = isLight ? "#64748b" : "#94a3b8";
    const labelColor = isLight ? "#0f172a" : "#e0f2fe";

    const porVeic = {};
    filtrados.forEach(r => { if (r.veic) porVeic[r.veic] = (porVeic[r.veic] || 0) + 1; });
    const entries = Object.entries(porVeic).sort((a, b) => b[1] - a[1]).slice(0, 7);
    const maxVal = Math.max(0, ...entries.map(e => e[1]));

    if (charts.barrasVeic) charts.barrasVeic.destroy();
    charts.barrasVeic = new Chart(document.getElementById("chartBarrasVeiculos"), {
      type: "bar",
      data: {
        labels: entries.map(e => e[0]),
        datasets: [{
          label: "Equipes",
          data: entries.map(e => e[1]),
          backgroundColor: (c) => criarDegradeNeonVertical(c),
          borderColor: "rgba(56, 189, 248, 0.42)",
          borderWidth: 0.8,
          borderRadius: 7,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        onClick: (_, elements) => {
          if (!elements.length) return;
          const idx = elements[0].index;
          if (entries[idx]) alternarFiltroCross("veiculo", entries[idx][0]);
        },
        layout: { padding: { top: 20, right: 10, left: 4, bottom: 2 } },
        plugins: {
          legend: { display: false },
          datalabels: { display: () => rotulosAtivos.barrasVeic, anchor: "end", align: "top", offset: 4, color: labelColor, font: { size: 9, weight: "700" }, formatter: v => v > 0 ? v : "" },
          tooltip: { enabled: false, external: externalModernTooltip }
        },
        scales: {
          x: { border: { display: false }, ticks: { color: tickColor, font: { size: 9.5 }, padding: 5 }, grid: { display: false } },
          y: { border: { display: false }, beginAtZero: true, suggestedMax: maxVal * 1.24 || 5, ticks: { color: tickColor, font: { size: 9.5 }, padding: 6, precision: 0 }, grid: { display: false } }
        }
      }
    });
  }

  function renderizarSupComparativo(filtrados) {
    const isLight = temaAtual === "light";
    const tickColor = isLight ? "#64748b" : "#94a3b8";
    const legendColor = isLight ? "#334155" : "#cbd5e1";
    const labelColor = isLight ? "#0f172a" : "#e0f2fe";

    const porSup = {};
    filtrados.forEach(r => {
      const s = (r.sup || "SUP").split(" ")[0];
      if (!porSup[s]) porSup[s] = { ativas: 0, indisp: 0 };
      porSup[s].ativas += r.ativo;
      porSup[s].indisp += (r.oficina + r.ferias + r.mob);
    });
    const entries = Object.entries(porSup).sort((a, b) => b[1].ativas - a[1].ativas).slice(0, 6);
    const maxVal = Math.max(0, ...entries.flatMap(e => [e[1].ativas, e[1].indisp]));

    if (charts.supComp) charts.supComp.destroy();
    charts.supComp = new Chart(document.getElementById("chartSupComparativo"), {
      type: "bar",
      data: {
        labels: entries.map(e => e[0]),
        datasets: [
          {
            label: "Indisponíveis",
            data: entries.map(e => e[1].indisp),
            backgroundColor: (c) => criarDegradeAmberVertical(c),
            borderColor: "rgba(251, 191, 36, 0.35)",
            borderWidth: 0.8,
            borderRadius: 6,
            borderSkipped: false
          },
          {
            label: "Equipes Ativas",
            data: entries.map(e => e[1].ativas),
            backgroundColor: (c) => criarDegradeNeonVertical(c),
            borderColor: "rgba(56, 189, 248, 0.42)",
            borderWidth: 0.8,
            borderRadius: 6,
            borderSkipped: false
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        layout: { padding: { top: 18, right: 10, left: 4, bottom: 2 } },
        plugins: {
          legend: { labels: { color: legendColor, font: { size: 9.5 }, padding: 10 } },
          datalabels: { display: (c) => rotulosAtivos.supComp && c.datasetIndex === 1, anchor: "end", align: "top", offset: 3, color: labelColor, font: { size: 8.5, weight: "700" }, formatter: v => v > 0 ? v : "" },
          tooltip: { enabled: false, external: externalModernTooltip }
        },
        scales: {
          x: { border: { display: false }, ticks: { color: tickColor, font: { size: 9.5 }, padding: 5 }, grid: { display: false } },
          y: { border: { display: false }, beginAtZero: true, suggestedMax: maxVal * 1.24 || 5, ticks: { color: tickColor, font: { size: 9.5 }, padding: 6, precision: 0 }, grid: { display: false } }
        }
      }
    });
  }

  function renderizarListaSupervisores(filtrados) {
    const porSup = {};
    filtrados.forEach(r => {
      const sup = r.sup || "NÃO INFORMADO";
      if (!porSup[sup]) porSup[sup] = { total: 0, ativas: 0, processos: new Set() };
      porSup[sup].total += 1;
      porSup[sup].ativas += r.ativo;
      if (r.proc) porSup[sup].processos.add(r.proc);
    });

    const stSup = multiFiltros.supervisor;
    const isUnicoSup = stSup.selecionados.size === 1;
    const supUnico = isUnicoSup ? [...stSup.selecionados][0] : null;
    const linhas = Object.entries(porSup).sort((a, b) => b[1].total - a[1].total);
    const destaqueEntry = supUnico && porSup[supUnico] ? [supUnico, porSup[supUnico]] : linhas[0];

    const imgEl = document.getElementById("supPhotoImg");
    const initEl = document.getElementById("supPhotoInitials");

    if (destaqueEntry) {
      const [nomeDestaque, dadosDest] = destaqueEntry;
      const iniciais = nomeDestaque.split(" ").slice(0, 2).map(p => p[0]).join("") || "SP";
      const pctDest = dadosDest.total > 0 ? ((dadosDest.ativas / dadosDest.total) * 100).toFixed(0) : "0";
      const procsTxt = [...dadosDest.processos].join(" · ") || "Operação Ellca";

      document.getElementById("supSpotlightName").textContent = nomeDestaque;
      document.getElementById("supSpotlightRole").textContent = supUnico ? `Supervisor Selecionado · ${procsTxt}` : `Maior Carteira · ${procsTxt}`;
      document.getElementById("supSpotlightMeta").textContent = `${dadosDest.ativas} ativas de ${dadosDest.total} equipes`;
      document.getElementById("supSpotlightVal").textContent = `${dadosDest.total} equipes.`;
      document.getElementById("supSpotlightBadge").textContent = `${pctDest}% ativas`;

      initEl.textContent = iniciais;
      initEl.style.background = gerarGradienteAvatar(nomeDestaque);
      initEl.style.display = "inline-flex";
      imgEl.style.display = "none";
      imgEl.onload = () => { imgEl.style.display = "block"; initEl.style.display = "none"; };
      imgEl.onerror = () => { imgEl.style.display = "none"; initEl.style.display = "inline-flex"; };
      imgEl.src = obterCaminhoFotoSupervisor(nomeDestaque);
    }

    const wrap = document.getElementById("listaSupervisoresRight");
    wrap.innerHTML = linhas.map(([sup, v]) => {
      const iniciais = sup.split(" ").slice(0, 2).map(p => p[0]).join("") || "SP";
      const pct = v.total > 0 ? ((v.ativas / v.total) * 100).toFixed(0) : "0";
      const fotoSrc = obterCaminhoFotoSupervisor(sup);
      const gradBg = gerarGradienteAvatar(sup);
      const isAtivo = stSup.selecionados.size < stSup.disponiveis.length && stSup.selecionados.has(sup);
      return `
        <div class="sup-item ${isAtivo ? "active" : ""}" data-sup="${sup}">
          <div style="display:flex; align-items:center; gap:9px; min-width:0;">
            <div class="sup-avatar" style="background:${gradBg};">
              <img src="${fotoSrc}" alt="${sup}" onerror="this.style.display='none'; this.nextElementSibling.style.display='inline';" />
              <span style="display:none;">${iniciais}</span>
            </div>
            <div style="min-width:0;">
              <div style="font-size:11.5px; font-weight:600; color:var(--text-primary); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${sup}</div>
              <div style="font-size:9.5px; color:var(--text-muted);">${v.ativas} ativas · Total: ${v.total} equipes</div>
            </div>
          </div>
          <div style="text-align:right; flex-shrink:0;">
            <div style="font-size:11.5px; font-weight:700; color:var(--text-primary);">${v.total} equipes</div>
            <div style="font-size:9.5px; color:var(--accent-primary); font-weight:600;">${pct}% ativas</div>
          </div>
        </div>
      `;
    }).join("");

    wrap.querySelectorAll(".sup-item").forEach(row => {
      row.addEventListener("click", () => alternarFiltroCross("supervisor", row.getAttribute("data-sup")));
    });
  }

  function renderizarTabela(filtrados) {
    let lista = quickStatusFiltro === "ALL" ? [...filtrados] : filtrados.filter(r => r.statusKey === quickStatusFiltro);
    lista.sort((a, b) => {
      const va = String(a[sortColuna.campo] || "");
      const vb = String(b[sortColuna.campo] || "");
      return sortColuna.asc ? va.localeCompare(vb) : vb.localeCompare(va);
    });

    document.getElementById("lblQtdLinhas").textContent = `${lista.length} registros · Clique p/ inspecionar`;
    const tbody = document.getElementById("corpoTabela");
    if (!lista.length) {
      tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:16px; color:var(--text-muted);">Nenhum registro encontrado para os filtros selecionados.</td></tr>`;
      return;
    }

    tbody.innerHTML = lista.map((r, idx) => {
      let st = `<span class="pill-up">ATIVO</span>`;
      if (r.statusKey === "OFICINA") st = `<span class="pill-warn">OFICINA</span>`;
      else if (r.statusKey === "FERIAS") st = `<span class="pill-info">FÉRIAS</span>`;
      else if (r.statusKey === "MOBILIZAR") st = `<span class="pill-down">MOBILIZAR</span>`;

      return `
        <tr data-row-idx="${idx}" title="Clique para ver o raio-x e histórico desta equipe">
          <td>${r.dt}</td>
          <td><strong style="color:var(--text-primary);">${r.proc}</strong></td>
          <td>${r.sup}</td>
          <td class="c-blue" style="font-weight:800;">${r.eq}</td>
          <td>${r.veic}</td>
          <td>${r.equip}</td>
          <td>${r.estEq}</td>
          <td>${st}</td>
        </tr>
      `;
    }).join("");

    tbody.querySelectorAll("tr[data-row-idx]").forEach(tr => {
      tr.addEventListener("click", () => {
        const i = Number(tr.getAttribute("data-row-idx"));
        if (lista[i]) abrirDrawerEquipe(lista[i]);
      });
    });
  }

  document.querySelectorAll("[data-chart-label]").forEach(btn => {
    const chave = btn.getAttribute("data-chart-label");
    btn.classList.toggle("off", !rotulosAtivos[chave]);
    btn.addEventListener("click", () => {
      rotulosAtivos[chave] = !rotulosAtivos[chave];
      btn.classList.toggle("off", !rotulosAtivos[chave]);
      if (charts[chave]) charts[chave].update();
      salvarPreferencias();
    });
  });

  document.getElementById("btnToggleMenu").addEventListener("click", () => {
    const oculto = document.body.classList.toggle("menu-hidden");
    atualizarIconeMenu(oculto);
    salvarPreferencias({ menuHidden: oculto });
  });

  document.getElementById("btnGerarInsightIA").addEventListener("click", () => {
    variacaoIA += 1;
    atualizarTextoIA();
  });

  document.getElementById("btnAtualizarDados").addEventListener("click", carregarDados);

  carregarPreferencias();
  configurarAcoesGlobais();
  tentarCarregarCacheInicial();
  carregarDados();
</script>
</body>
</html>
