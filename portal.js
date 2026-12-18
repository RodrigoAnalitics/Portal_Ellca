/* ==========================================================================
   PORTAL ELLCA - portal.js
   Tema Dark/Light + Carrossel 3D/Normal Horizontal + Borda Azul 360°
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. CONFIGURAÇÕES GERAIS
     ------------------------------------------------------------------------ */
  const CONFIG = {
    themeStorageKey: 'ellca_theme',
    defaultTheme: 'dark',
    viewStorageKey: 'ellca_view_mode',
    defaultView: '3d',           // '3d' | 'normal' | 'grid'
    autoPlayInterval: 4200,      // Tempo entre avanços automáticos (ms)
    borderSpinDuration: 3200,    // Duração de 1 volta completa da borda azul (ms)
    spinPulseDuration: 560,      // Duração do efeito de giro na transição (ms)
    cardGap3D: 310,              // Espaçamento horizontal no modo 3D (px)
    cardGapNormal: 345,          // Espaçamento horizontal no modo Normal (px)
    wrapAfterIndex: 4            // Ao passar do 4º card (índice 3) -> 5º (índice 4), gira e volta ao 1º
  };

  /* ------------------------------------------------------------------------
     2. ESTADO DA APLICAÇÃO
     ------------------------------------------------------------------------ */
  const state = {
    activeIndex: 0,
    isAutoPlaying: true,
    autoTimer: null,
    isTransitioning: false,
    viewMode: localStorage.getItem(CONFIG.viewStorageKey) || CONFIG.defaultView,
    theme: localStorage.getItem(CONFIG.themeStorageKey) || CONFIG.defaultTheme,
    touchStartX: 0,
    touchEndX: 0
  };

  /* ------------------------------------------------------------------------
     3. REFERÊNCIAS DO DOM
     ------------------------------------------------------------------------ */
  const getElements = () => ({
    html: document.documentElement,
    body: document.body,
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    btnViewToggle: document.getElementById('btnViewToggle'),
    wrapper: document.querySelector('.carousel-wrapper'),
    track: document.querySelector('.carousel-track, .cards-stage'),
    cards: Array.from(document.querySelectorAll('.portal-card, .carousel-card')),
    btnPrev: document.querySelector('.carousel-arrow.prev'),
    btnNext: document.querySelector('.carousel-arrow.next'),
    dotsContainer: document.querySelector('.carousel-dots'),
    searchInput: document.querySelector('.search-input'),
    modalOverlay: document.querySelector('.modal-overlay')
  });

  /* ------------------------------------------------------------------------
     4. TEMA LIGHT / DARK (PERSISTENTE)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const { html, body, btnThemeToggle } = getElements();
    const safeTheme = theme === 'light' ? 'light' : 'dark';
    state.theme = safeTheme;

    html.setAttribute('data-theme', safeTheme);
    body.setAttribute('data-theme', safeTheme);
    html.classList.toggle('light-theme', safeTheme === 'light');
    body.classList.toggle('light-theme', safeTheme === 'light');

    localStorage.setItem(CONFIG.themeStorageKey, safeTheme);

    if (btnThemeToggle) {
      btnThemeToggle.setAttribute(
        'aria-label',
        safeTheme === 'light' ? 'Ativar tema escuro' : 'Ativar tema claro'
      );
      btnThemeToggle.setAttribute(
        'title',
        safeTheme === 'light' ? 'Mudar para Dark' : 'Mudar para Light'
      );
      // Atualiza ícone se não houver SVG customizado fixo
      if (!btnThemeToggle.querySelector('svg')) {
        btnThemeToggle.textContent = safeTheme === 'light' ? '🌙' : '☀️';
      }
    }
  }

  function toggleTheme() {
    applyTheme(state.theme === 'light' ? 'dark' : 'light');
  }

  /* ------------------------------------------------------------------------
     5. MODO DE VISUALIZAÇÃO (3D / NORMAL / GRID)
     ------------------------------------------------------------------------ */
  function applyViewMode(mode) {
    const { wrapper, btnViewToggle } = getElements();
    if (!wrapper) return;

    const validModes = ['3d', 'normal', 'grid'];
    const safeMode = validModes.includes(mode) ? mode : '3d';
    state.viewMode = safeMode;

    wrapper.classList.remove('mode-3d', 'mode-normal', 'mode-grid');
    wrapper.classList.add(`mode-${safeMode}`);
    localStorage.setItem(CONFIG.viewStorageKey, safeMode);

    if (btnViewToggle) {
      const labels = {
        '3d': 'Modo 3D ativo (clique para Normal)',
        normal: 'Modo Normal ativo (clique para Grade)',
        grid: 'Modo Grade ativo (clique para 3D)'
      };
      btnViewToggle.setAttribute('title', labels[safeMode]);
      btnViewToggle.setAttribute('aria-label', labels[safeMode]);
    }

    updateCarouselLayout(false);
  }

  function cycleViewMode() {
    const order = ['3d', 'normal', 'grid'];
    const nextIdx = (order.indexOf(state.viewMode) + 1) % order.length;
    applyViewMode(order[nextIdx]);
  }

  /* ------------------------------------------------------------------------
     6. CÁLCULO DE DISTÂNCIA CIRCULAR (LOOP CONTÍNUO NA HORIZONTAL)
     ------------------------------------------------------------------------ */
  function getCircularDelta(index, activeIndex, total) {
    let delta = index - activeIndex;
    const half = Math.floor(total / 2);

    if (delta > half) delta -= total;
    if (delta < -half) delta += total;
    return delta;
  }

  /* ------------------------------------------------------------------------
     7. ATUALIZAÇÃO DO LAYOUT DO CARROSSEL (3D & NORMAL)
        - Cards nunca somem; apenas deslizam na horizontal com giro suave
     ------------------------------------------------------------------------ */
  function updateCarouselLayout(triggerSpin = false) {
    const { cards, dotsContainer, wrapper } = getElements();
    const visibleCards = cards.filter((c) => c.dataset.hidden !== 'true');
    const total = visibleCards.length;
    if (total === 0) return;

    if (state.activeIndex >= total) state.activeIndex = 0;
    if (state.activeIndex < 0) state.activeIndex = total - 1;

    const isMobile = window.innerWidth <= 768;
    const is3D = state.viewMode === '3d';
    const gap = isMobile
      ? Math.min(window.innerWidth * 0.88, 330)
      : is3D
        ? CONFIG.cardGap3D
        : CONFIG.cardGapNormal;

    visibleCards.forEach((card, idx) => {
      const delta = getCircularDelta(idx, state.activeIndex, total);
      const absDelta = Math.abs(delta);
      const isActive = delta === 0;

      // Posição horizontal contínua (nenhum card desaparece)
      const offsetX = delta * gap;
      const offsetZ = is3D ? -absDelta * 110 : 0;
      const rotateY = is3D ? Math.max(-28, Math.min(28, -delta * 14)) : 0;
      const scale = isActive ? 1 : is3D ? Math.max(0.84, 1 - absDelta * 0.08) : 0.94;

      card.style.setProperty('--offset-x', `${offsetX}px`);
      card.style.setProperty('--offset-z', `${offsetZ}px`);
      card.style.setProperty('--rotate-y', `${rotateY}deg`);
      card.style.setProperty('--card-scale', scale.toFixed(3));
      card.style.setProperty('--border-duration', `${CONFIG.borderSpinDuration}ms`);

      card.classList.toggle('active', isActive);
      card.classList.toggle('has-blue-border', isActive);
      card.classList.toggle('is-side', absDelta === 1);
      card.classList.toggle('is-far', absDelta >= 2);
      card.style.zIndex = String(30 - absDelta * 5);

      // Mantém sempre visível na fila horizontal
      card.style.opacity = isActive ? '1' : absDelta === 1 ? '0.94' : '0.85';
      card.style.visibility = 'visible';

      if (triggerSpin && isActive) {
        card.classList.remove('is-spinning');
        void card.offsetWidth; // Reinicia animação CSS
        card.classList.add('is-spinning');
        setTimeout(() => card.classList.remove('is-spinning'), CONFIG.spinPulseDuration);
      }
    });

    // Atualiza bolinhas de paginação
    if (dotsContainer) {
      Array.from(dotsContainer.querySelectorAll('.carousel-dot')).forEach((dot, idx) => {
        dot.classList.toggle('active', idx === state.activeIndex);
      });
    }

    if (wrapper) {
      wrapper.dataset.activeIndex = String(state.activeIndex);
    }
  }

  /* ------------------------------------------------------------------------
     8. NAVEGAÇÃO COM REGRA DO 4º -> 5º -> GIRO PARA O 1º DA FILA
     ------------------------------------------------------------------------ */
  function goToCard(targetIndex, triggerSpin = true) {
    const { cards } = getElements();
    const visibleCards = cards.filter((c) => c.dataset.hidden !== 'true');
    const total = visibleCards.length;
    if (total === 0) return;

    state.activeIndex = ((targetIndex % total) + total) % total;
    updateCarouselLayout(triggerSpin);
  }

  function nextCard() {
    const { cards } = getElements();
    const visibleCards = cards.filter((c) => c.dataset.hidden !== 'true');
    const total = visibleCards.length;
    if (total === 0) return;

    // Regra solicitada: ao passar do 4º card (índice 3) para o 5º (índice 4),
    // faz o giro suave e retorna para o 1º da fila (índice 0).
    if (state.activeIndex >= CONFIG.wrapAfterIndex && total > CONFIG.wrapAfterIndex) {
      goToCard(0, true);
      return;
    }

    if (state.activeIndex === CONFIG.wrapAfterIndex - 1 && total === CONFIG.wrapAfterIndex + 1) {
      // Exibe rapidamente o 5º card com o giro e em seguida retorna para o 1º
      goToCard(CONFIG.wrapAfterIndex, true);
      setTimeout(() => {
        goToCard(0, true);
      }, CONFIG.spinPulseDuration + 450);
      return;
    }

    goToCard(state.activeIndex + 1, true);
  }

  function prevCard() {
    goToCard(state.activeIndex - 1, true);
  }

  /* ------------------------------------------------------------------------
     9. AUTO-AVANÇO SINCRONIZADO COM A BORDA AZUL 360°
     ------------------------------------------------------------------------ */
  function startAutoPlay() {
    stopAutoPlay();
    if (!state.isAutoPlaying) return;

    state.autoTimer = setInterval(() => {
      if (state.viewMode !== 'grid') {
        nextCard();
      }
    }, CONFIG.autoPlayInterval);
  }

  function stopAutoPlay() {
    if (state.autoTimer) {
      clearInterval(state.autoTimer);
      state.autoTimer = null;
    }
  }

  function toggleAutoPlay() {
    state.isAutoPlaying = !state.isAutoPlaying;
    if (state.isAutoPlaying) startAutoPlay();
    else stopAutoPlay();
  }

  /* ------------------------------------------------------------------------
     10. GERAÇÃO DAS BOLINHAS DE PAGINAÇÃO
     ------------------------------------------------------------------------ */
  function buildDots() {
    const { cards, dotsContainer } = getElements();
    if (!dotsContainer) return;

    const visibleCards = cards.filter((c) => c.dataset.hidden !== 'true');
    dotsContainer.innerHTML = '';

    visibleCards.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `carousel-dot${idx === state.activeIndex ? ' active' : ''}`;
      dot.setAttribute('aria-label', `Ir para o card ${idx + 1}`);
      dot.addEventListener('click', () => {
        goToCard(idx, true);
        startAutoPlay();
      });
      dotsContainer.appendChild(dot);
    });
  }

  /* ------------------------------------------------------------------------
     11. FILTRO DE BUSCA RÁPIDA
     ------------------------------------------------------------------------ */
  function bindSearch() {
    const { searchInput, cards } = getElements();
    if (!searchInput) return;

    searchInput.addEventListener('input', (e) => {
      const term = e.target.value.trim().toLowerCase();

      cards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        const match = !term || text.includes(term);
        card.dataset.hidden = match ? 'false' : 'true';
        card.style.display = match ? '' : 'none';
      });

      state.activeIndex = 0;
      buildDots();
      updateCarouselLayout(false);
    });
  }

  /* ------------------------------------------------------------------------
     12. EVENTOS (BOTÕES, CLIQUE NOS CARDS, TECLADO E SWIPE MOBILE)
     ------------------------------------------------------------------------ */
  function bindEvents() {
    const { btnThemeToggle, btnViewToggle, btnPrev, btnNext, wrapper, cards, modalOverlay } =
      getElements();

    if (btnThemeToggle) {
      btnThemeToggle.addEventListener('click', toggleTheme);
    }

    if (btnViewToggle) {
      btnViewToggle.addEventListener('click', cycleViewMode);
    }

    if (btnPrev) {
      btnPrev.addEventListener('click', () => {
        prevCard();
        startAutoPlay();
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', () => {
        nextCard();
        startAutoPlay();
      });
    }

    // Clique em card lateral traz ele para o foco horizontalmente
    cards.forEach((card, idx) => {
      card.addEventListener('click', (e) => {
        if (state.viewMode === 'grid') return;
        const isAction = e.target.closest('a, button');
        if (!isAction && idx !== state.activeIndex) {
          e.preventDefault();
          goToCard(idx, true);
          startAutoPlay();
        }
      });
    });

    // Atalhos de teclado
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      if (e.code === 'ArrowRight') {
        nextCard();
        startAutoPlay();
      } else if (e.code === 'ArrowLeft') {
        prevCard();
        startAutoPlay();
      } else if (e.code === 'Space') {
        e.preventDefault();
        toggleAutoPlay();
      }
    });

    // Pausa suave ao passar o mouse no carrossel
    if (wrapper) {
      wrapper.addEventListener('mouseenter', stopAutoPlay);
      wrapper.addEventListener('mouseleave', () => {
        if (state.isAutoPlaying) startAutoPlay();
      });

      // Swipe no mobile
      wrapper.addEventListener(
        'touchstart',
        (e) => {
          state.touchStartX = e.changedTouches[0].screenX;
        },
        { passive: true }
      );

      wrapper.addEventListener(
        'touchend',
        (e) => {
          state.touchEndX = e.changedTouches[0].screenX;
          const diff = state.touchStartX - state.touchEndX;
          if (Math.abs(diff) > 45) {
            if (diff > 0) nextCard();
            else prevCard();
            startAutoPlay();
          }
        },
        { passive: true }
      );
    }

    // Fecha modal ao clicar fora
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) {
          modalOverlay.classList.remove('open', 'active');
        }
      });
    }

    // Recalcula espaçamento ao redimensionar a tela
    window.addEventListener('resize', () => updateCarouselLayout(false));
  }

  /* ------------------------------------------------------------------------
     13. INICIALIZAÇÃO
     ------------------------------------------------------------------------ */
  function init() {
    applyTheme(state.theme);
    applyViewMode(state.viewMode);
    buildDots();
    bindSearch();
    bindEvents();
    updateCarouselLayout(false);
    startAutoPlay();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
