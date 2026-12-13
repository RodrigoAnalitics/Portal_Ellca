/**
 * ============================================================================
 * ARQUIVO DE CONFIGURAÇÃO DO PORTAL (portal-config.js)
 * ============================================================================
 * COMO EDITAR ESTE ARQUIVO:
 * 1. Cada chave dentro de `PAGINAS_CONFIG` representa uma página do portal:
 *    - home, dashboard, planilha, supervisor, gerencia
 * 2. Cada card pode informar `chaveAcesso` (ex: "almox_epi_epc", "programacao",
 *    "supervisor", "gerencia", "organograma") conforme a aba `Guia_Acessos`.
 * 3. Se deixar sem `url`, ele usa o `urlDestino` padrão da página.
 * ============================================================================
 */
(function (global) {
  "use strict";

  const CATEGORIAS_BASE = ["BI_DADOS", "EXECUTIVO", "SUPERVISAO"];
  const IMAGENS_BASE = [
    "../imagens/Dashboard.jpg",
    "../imagens/base_dados.jpg",
    "../imagens/gerencia.jpg",
    "../imagens/Organograma.jpg",
    "../imagens/supervisor.jpg"
  ];
  const ICONES_BASE = ["chart", "database", "crown", "users", "shieldUser"];

  const PAGINAS_CONFIG = {
    // ========================================================================
    // 1. PÁGINA HOME
    // ========================================================================
    home: {
      ordenarAlfabetico: false,
      badge: "PORTAL",
      urlDestino: "home.html",
      itens: [
        {
          key: "dashboards",
          chaveAcesso: "dashboard",
          acessosPermitidos: [
            "todos",
            "almoxarifado",
            "almox_epi_epc",
            "backoffice",
            "dp",
            "rh",
            "dsc",
            "infraestrutura",
            "projeto",
            "sesmt",
            "ti",
            "frota",
            "programacao",
            "produtividade",
            "estrutura"
          ],
          titulo: "DASHBOARDS",
          desc: "Centralização de dados e indicadores para acompanhamento ágil e visual das informações.",
          classificacao: "BI_DADOS",
          badge: "BI",
          badgeGold: false,
          icone: "chart",
          imagem: "../imagens/dashboards.jpg",
          kpiResumo: "+18% · Mensal",
          url: "../dashboard/dashboard.html",
          recursos: [
            "Painéis interativos Power BI & Looker",
            "Filtro por setor e competência",
            "Exportação rápida de indicadores"
          ]
        },
        {
          key: "banco_dados",
          chaveAcesso: "planilha",
          acessosPermitidos: [
            "todos",
            "almoxarifado",
            "almox_epi_epc",
            "backoffice",
            "dp",
            "rh",
            "infraestrutura",
            "projeto",
            "sesmt",
            "ti",
            "frota"
          ],
          titulo: "BANCO DE DADOS",
          desc: "Controle unificado e planilhas inteligentes para auditoria.",
          classificacao: "BI_DADOS",
          badge: "PLANILHA",
          badgeGold: true,
          icone: "database",
          imagem: "../imagens/banco_dados.jpg",
          kpiResumo: "92% · Período",
          url: "../planilha/planilha.html",
          recursos: [
            "Planilhas padronizadas por área",
            "Base histórica consolidada",
            "Consulta rápida de registros"
          ]
        },
        {
          key: "gerencial",
          chaveAcesso: "gerencia",
          acessosPermitidos: ["todos", "gerencia"],
          titulo: "GERÊNCIA 🏆",
          desc: "Indicadores estratégicos e operacionais para uma visão integrada dos resultados da empresa.",
          classificacao: "EXECUTIVO",
          badge: "EXECUTIVO",
          badgeGold: true,
          icone: "crown",
          imagem: "../imagens/gerencia.jpg",
          kpiResumo: "Restrito · Diretoria",
          url: "../gerencia/gerencia.html",
          recursos: [
            "Resumo executivo consolidado",
            "Aderência às metas mensais",
            "Governança e relatórios da diretoria"
          ]
        },
        {
          key: "organograma",
          chaveAcesso: "organograma",
          acessosPermitidos: ["todos", "organograma", "rh", "dp"],
          titulo: "ORGANOGRAMA",
          desc: "Gestão centralizada de informações, acessos e cadastros dos colaboradores da empresa.",
          classificacao: "EXECUTIVO",
          badge: "EQUIPE",
          badgeGold: false,
          icone: "users",
          imagem: "../imagens/Organograma.jpg",
          kpiResumo: "Ativo · Cadastros",
          url: "../organograma/organograma.html",
          recursos: [
            "Cadastro e status de equipes",
            "Controle de perfis e permissões",
            "Histórico operacional por colaborador"
          ]
        },
        {
          key: "supervisor",
          chaveAcesso: "supervisor",
          acessosPermitidos: ["todos", "supervisor"],
          titulo: "SUPERVISOR",
          desc: "Acompanhamento de equipes, rotinas operacionais e metas da supervisão em campo.",
          classificacao: "SUPERVISAO",
          badge: "CAMPO",
          badgeGold: false,
          icone: "shieldUser",
          imagem: "../imagens/supervisor2.jpg",
          kpiResumo: "93% · Turno",
          url: "../supervisao/supervisao.html",
          recursos: [
            "Monitoramento de produtividade diária",
            "Programação de equipes em campo",
            "Acompanhamento de ocorrências"
          ]
        }
      ]
    },

    // ========================================================================
    // 2. PÁGINA DASHBOARDS
    // ========================================================================
    dashboard: {
      ordenarAlfabetico: true,
      badge: "DASHBOARD",
      urlDestino: "../dashboard/dashboard.html",
      itens: [
        {
          chaveAcesso: "almox_epi_epc",
          titulo: "Almox. EPI/EPC",
          desc: "Controle de entregas, validades, CA e estoque mínimo de equipamentos de proteção.",
          classificacao: "SUPRIMENTOS",
          badge: "SEGURANÇA",
          icone: "shield",
          imagem: "../imagens/epi_epc.jpg",
          kpiResumo: "Ativo · Suprimentos",
          recursos: ["Saldo por item e tamanho", "Alertas de reposição e CA", "Histórico de entregas por colaborador"]
        },
        {
          chaveAcesso: "almoxarifado",
          titulo: "Almoxarifado",
          desc: "Movimentação de materiais, giro de estoque, requisições e saldo físico consolidado.",
          classificacao: "SUPRIMENTOS",
          badge: "ESTOQUE",
          icone: "cube",
          imagem: "../imagens/almoxarifado.jpg",
          kpiResumo: "Ativo · Logística",
          recursos: ["Entradas e saídas por obra/setor", "Curva ABC de insumos", "Acuracidade e inventário"]
        },
        {
          chaveAcesso: "backoffice",
          titulo: "Backoffice",
          desc: "Acompanhamento de demandas internas, fluxos administrativos e SLA de atendimento.",
          classificacao: "ADMINISTRATIVO",
          badge: "APOIO",
          icone: "clipboardCheck",
          imagem: "../imagens/backoffice.jpg",
          kpiResumo: "Ativo · Administrativo",
          recursos: ["Volume de solicitações concluídas", "Tempo médio de atendimento (SLA)", "Pendências por área"]
        },
        {
          chaveAcesso: "dp",
          titulo: "DP",
          desc: "Indicadores de ponto, admissões, desligamentos, férias e conformidade trabalhista.",
          classificacao: "PESSOAS",
          badge: "PESSOAL",
          icone: "idBadge",
          imagem: "../imagens/DP.jpg",
          kpiResumo: "Ativo · Pessoas",
          recursos: ["Controle de absenteísmo e horas extras", "Cronograma de férias", "Movimentação do quadro"]
        },
        {
          chaveAcesso: "dsc",
          titulo: "DSC",
          desc: "Indicadores de participação no Diálogo Semanal do Cliente (DSC).",
          classificacao: "PESSOAS",
          badge: "DSC",
          icone: "idBadge",
          imagem: "../imagens/DSC.jpg",
          kpiResumo: "Formulário · Pessoas",
          recursos: ["Controle do preenchimento do formulário do DSC."]
        },
        {
          chaveAcesso: "rh",
          titulo: "RH",
          desc: "Gestão de recrutamento, treinamentos, turnover, clima e desenvolvimento de equipes.",
          classificacao: "PESSOAS",
          badge: "TALENTOS",
          icone: "users",
          imagem: "../imagens/RH.jpg",
          kpiResumo: "Ativo · Pessoas",
          recursos: ["Funil de vagas e contratações", "Horas de capacitação", "Indicadores de retenção e turnover"]
        },
        {
          chaveAcesso: "infraestrutura",
          titulo: "Infraestrutura",
          desc: "Monitoramento de instalações, manutenção predial, disponibilidade e suporte operacional.",
          classificacao: "OPERACIONAL",
          badge: "ESTRUTURA",
          icone: "sitemap",
          imagem: "../imagens/infraestrutura.jpg",
          kpiResumo: "Ativo · Operacional",
          recursos: ["Chamados de manutenção", "Disponibilidade de unidades", "Cronograma preventivo"]
        },
        {
          chaveAcesso: "projeto",
          titulo: "Projeto",
          desc: "Avanço físico, marcos de entrega, escopo e desempenho de cronograma dos projetos.",
          classificacao: "OPERACIONAL",
          badge: "PROJETOS",
          icone: "layers",
          imagem: "../imagens/Projeto.jpg",
          kpiResumo: "Ativo · Engenharia",
          recursos: ["Curva S de avanço físico", "Marcos críticos e entregas", "Status por frente de trabalho"]
        },
        {
          chaveAcesso: "sesmt",
          titulo: "SESMT",
          desc: "Indicadores de saúde e segurança do trabalho, inspeções, DDS, ASO e prevenção de riscos.",
          classificacao: "SEGURANÇA",
          badge: "SST",
          badgeGold: true,
          icone: "shieldUser",
          imagem: "../imagens/SESMT.jpg",
          kpiResumo: "Ativo · Segurança",
          recursos: ["Taxa de frequência e gravidade", "Controle de ASOs e NRs", "Inspeções de segurança em campo"]
        },
        {
          chaveAcesso: "ti",
          titulo: "T.I",
          desc: "Chamados técnicos, disponibilidade de sistemas, ativos de hardware e suporte ao usuário.",
          classificacao: "TECNOLOGIA",
          badge: "SISTEMAS",
          icone: "sliders",
          imagem: "../imagens/T.I.jpg",
          kpiResumo: "Ativo · Tecnologia",
          recursos: ["SLA de suporte e chamados", "Inventário de equipamentos", "Uptime de sistemas e redes"]
        },
        {
          chaveAcesso: "frota",
          titulo: "Frota",
          desc: "Controle de veículos, abastecimento, manutenção preventiva, quilometragem e custos.",
          classificacao: "LOGÍSTICA",
          badge: "VEÍCULOS",
          icone: "rocket",
          imagem: "../imagens/frota.jpg",
          kpiResumo: "Ativo · Logística",
          recursos: ["Custo por km rodado", "Manutenções preventivas e corretivas", "Disponibilidade da frota"]
        }
      ]
    },

    // ========================================================================
    // 3. PÁGINA PLANILHAS
    // ========================================================================
    planilha: {
      ordenarAlfabetico: true,
      badge: "PLANILHA",
      urlDestino: "../planilha/planilha.html",
      itens: [
        {
          chaveAcesso: "almox_epi_epc",
          titulo: "Almox. EPI/EPC",
          desc: "Base tabular de entregas, fichas de EPI, validades de CA e movimentações de estoque.",
          classificacao: "SUPRIMENTOS",
          badge: "PLANILHA",
          icone: "shield",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "almoxarifado",
          titulo: "Almoxarifado",
          desc: "Registros de entradas, saídas, requisições de materiais e inventário físico.",
          classificacao: "SUPRIMENTOS",
          badge: "PLANILHA",
          icone: "cube",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "backoffice",
          titulo: "Backoffice",
          desc: "Controle de protocolos, solicitações administrativas e prazos de atendimento.",
          classificacao: "ADMINISTRATIVO",
          badge: "PLANILHA",
          icone: "clipboardCheck",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "dp",
          titulo: "DP",
          desc: "Bases consolidadas de folha, ponto, férias, benefícios e movimentação de pessoal.",
          classificacao: "PESSOAS",
          badge: "PLANILHA",
          icone: "idBadge",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "rh",
          titulo: "RH",
          desc: "Planilhas de recrutamento, treinamentos realizados, avaliações e indicadores de equipe.",
          classificacao: "PESSOAS",
          badge: "PLANILHA",
          icone: "users",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "infraestrutura",
          titulo: "Infraestrutura",
          desc: "Controle de ordens prediais, ativos físicos, manutenções e recursos das unidades.",
          classificacao: "OPERACIONAL",
          badge: "PLANILHA",
          icone: "sitemap",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "projeto",
          titulo: "Projeto",
          desc: "Cronogramas, medições de avanço físico, entregas e acompanhamento de marcos.",
          classificacao: "OPERACIONAL",
          badge: "PLANILHA",
          icone: "layers",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "sesmt",
          titulo: "SESMT",
          desc: "Registros de inspeções, controle de ASOs, treinamentos de NR e ocorrências.",
          classificacao: "SEGURANÇA",
          badge: "PLANILHA",
          badgeGold: true,
          icone: "shieldUser",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "ti",
          titulo: "T.I",
          desc: "Inventário de equipamentos, licenças, acessos e registros de suporte técnico.",
          classificacao: "TECNOLOGIA",
          badge: "PLANILHA",
          icone: "sliders",
          imagem: "../imagens/capa_excel.png"
        },
        {
          chaveAcesso: "frota",
          titulo: "Frota",
          desc: "Planilhas de abastecimento, quilometragem, revisões e despesas por veículo.",
          classificacao: "LOGÍSTICA",
          badge: "PLANILHA",
          icone: "rocket",
          imagem: "../imagens/capa_excel.png"
        }
      ]
    },

    // ========================================================================
    // 4. PÁGINA SUPERVISOR
    // ========================================================================
    supervisor: {
      ordenarAlfabetico: true,
      badge: "SUPERVISÃO",
      urlDestino: "../supervisao/supervisao.html",
      itens: [
        {
          chaveAcesso: "programacao",
          acessosPermitidos: ["todos", "supervisor", "programacao"],
          titulo: "Ordem de Serviços (OS)",
          desc: "Acompanhamento em tempo real da abertura, execução, pendências e encerramento das OS.",
          classificacao: "CAMPO",
          badge: "EXECUÇÃO",
          icone: "clipboardCheck",
          imagem: "../imagens/supervisor.jpg",
          kpiResumo: "Ativo · Campo",
          url: "../portal-dashboards/programacao.html",
          recursos: [
            "OS abertas, em andamento e concluídas",
            "Cumprimento de prazo por equipe",
            "Tratativa de pendências em campo"
          ]
        },
        {
          chaveAcesso: "produtividade",
          acessosPermitidos: ["todos", "supervisor", "produtividade"],
          titulo: "Produção",
          desc: "Produtividade diária das equipes, volume executado e atingimento de metas por turno.",
          classificacao: "CAMPO",
          badge: "METAS",
          icone: "chart",
          imagem: "../imagens/supervisor.jpg",
          kpiResumo: "Ativo · Produtividade",
          url: "../portal-dashboards/producao.html",
          recursos: [
            "Produção diária por equipe",
            "Comparativo meta x realizado",
            "Ranking de desempenho operacional"
          ]
        },
        {
          chaveAcesso: "estrutura",
          acessosPermitidos: ["todos", "supervisor", "estrutura"],
          titulo: "Estrutura",
          desc: "Distribuição das equipes em campo, escalas, alocações e recursos por frente de serviço.",
          classificacao: "CAMPO",
          badge: "EQUIPES",
          icone: "sitemap",
          imagem: "../imagens/supervisor.jpg",
          kpiResumo: "Ativo · Alocação",
          url: "../portal-dashboards/estrutura.html",
          recursos: [
            "Composição e escala das equipes",
            "Alocação por frente de trabalho",
            "Disponibilidade operacional"
          ]
        }
      ]
    },

    // ========================================================================
    // 5. PÁGINA GERÊNCIA
    // ========================================================================
    gerencia: {
      ordenarAlfabetico: true,
      badge: "GERÊNCIA",
      urlDestino: "../gerencia/gerencia.html",
      itens: [
        {
          chaveAcesso: "gerencia",
          acessosPermitidos: ["todos", "gerencia"],
          titulo: "Dashboard Gerencial",
          desc: "Visão executiva consolidada com os principais KPIs estratégicos e resultados da operação.",
          classificacao: "EXECUTIVO",
          badge: "DIRETORIA",
          badgeGold: true,
          icone: "crown",
          imagem: "../imagens/gerencia.jpg",
          kpiResumo: "Restrito · Diretoria",
          recursos: [
            "Painel executivo multidimensional",
            "Aderência às metas corporativas",
            "Indicadores críticos de decisão"
          ]
        },
        {
          chaveAcesso: "programacao",
          acessosPermitidos: ["todos", "gerencia"],
          titulo: "Ordem de Serviços (OS)",
          desc: "Consolidado gerencial de volume de OS, eficiência de atendimento e backlog por contrato.",
          classificacao: "OPERACIONAL",
          badge: "OPERAÇÃO",
          icone: "clipboardCheck",
          imagem: "../imagens/ordem_servico.jpeg",
          kpiResumo: "Ativo · Contratos",
          recursos: [
            "Backlog e SLA global de OS",
            "Desempenho por contrato/região",
            "Análise de retrabalho e pendências"
          ]
        },
        {
          chaveAcesso: "produtividade",
          acessosPermitidos: ["todos", "gerencia"],
          titulo: "Produção",
          desc: "Evolução mensal da produção, capacidade instalada e performance comparativa entre unidades.",
          classificacao: "OPERACIONAL",
          badge: "RESULTADOS",
          icone: "trendUp",
          imagem: "../imagens/produtividade_ellca.jpeg",
          kpiResumo: "Ativo · Desempenho",
          recursos: [
            "Evolução histórica de produção",
            "Comparativo entre contratos",
            "Projeção de fechamento mensal"
          ]
        },
        {
          chaveAcesso: "estrutura",
          acessosPermitidos: ["todos", "gerencia"],
          titulo: "Estrutura",
          desc: "Dimensionamento de quadro, hierarquia operacional e distribuição de recursos da empresa.",
          classificacao: "GOVERNANÇA",
          badge: "ORGANIZAÇÃO",
          icone: "sitemap",
          imagem: "../imagens/estrutura.jpg",
          kpiResumo: "Ativo · Governança",
          url: "../portal-dashboards/estrutura.html",
          recursos: [
            "Dimensionamento por contrato",
            "Custo e estrutura de equipes",
            "Indicadores de capacidade"
          ]
        },
        {
          chaveAcesso: "gerencia",
          acessosPermitidos: ["todos", "gerencia"],
          titulo: "Faturamento",
          desc: "Acompanhamento de receita faturada, metas financeiras, previsibilidade e evolução mensal.",
          classificacao: "FINANCEIRO",
          badge: "RECEITA",
          badgeGold: true,
          icone: "pie",
          imagem: "../imagens/gerencia.jpg",
          kpiResumo: "Restrito · Financeiro",
          url: "../portal-dashboards/faturamento.html",
          recursos: [
            "Faturamento realizado x previsto",
            "Receita por contrato e cliente",
            "Análise de margem e crescimento"
          ]
        },
        {
          chaveAcesso: "gerencia",
          acessosPermitidos: ["todos", "gerencia"],
          titulo: "Inspeções",
          desc: "Acompanhamento de inspeções de campo e base, metas, aderência e saldo por supervisor.",
          classificacao: "GERENCIAL",
          badge: "CAMPO / BASE",
          badgeGold: true,
          icone: "clipboardCheck",
          imagem: "../imagens/inspecao_ellca.jpg",
          kpiResumo: "Ativo · Campo & Base",
          url: "../portal-dashboards/inspecoes.html",
          recursos: [
            "Metas e realizados de Campo e Base",
            "Aderência (%) e saldo por supervisor",
            "Filtros por ano, mês, modalidade e status"
          ]
        },
        {
          chaveAcesso: "gerencia",
          acessosPermitidos: ["todos", "gerencia"],
          titulo: "Medição",
          desc: "Controle de boletins de medição, aprovação de serviços executados e status de faturamento.",
          classificacao: "FINANCEIRO",
          badge: "CONTRATOS",
          badgeGold: true,
          icone: "sheet",
          imagem: "../imagens/medicao_ellca.jpeg",
          kpiResumo: "Restrito · Contratos",
          url: "../portal-dashboards/medicao.html",
          recursos: [
            "Boletins medidos x pendentes",
            "Cronograma de aprovação com cliente",
            "Conciliação física e financeira"
          ]
        }
      ]
    }
  };

  function normalizarChave(texto) {
    return String(texto || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function detectarPaginaAtual() {
    const attrBody = (document.body.dataset.clone || document.body.dataset.pagina || "").trim().toLowerCase();
    if (PAGINAS_CONFIG[attrBody]) return attrBody;

    const arq = String(window.location.pathname || "")
      .split("/")
      .pop()
      .split("?")[0]
      .split("#")[0]
      .replace(/\.html$/i, "")
      .trim()
      .toLowerCase();

    if (arq === "supervisao") return "supervisor";
    if (PAGINAS_CONFIG[arq]) return arq;
    return "home";
  }

  function slugKey(paginaKey, texto, idx) {
    const base = String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "");
    return `${paginaKey}_${base || "item"}_${idx + 1}`;
  }

  function montarListaCardsDaPagina(paginaKey = detectarPaginaAtual()) {
    const cfg = PAGINAS_CONFIG[paginaKey] || PAGINAS_CONFIG.home;
    const listaBruta = Array.isArray(cfg.itens) ? [...cfg.itens] : [];

    if (cfg.ordenarAlfabetico) {
      listaBruta.sort((a, b) => {
        const titA = typeof a === "object" && a !== null ? a.titulo : a;
        const titB = typeof b === "object" && b !== null ? b.titulo : b;
        return String(titA || "").localeCompare(String(titB || ""), "pt-BR", { sensitivity: "base" });
      });
    }

    return listaBruta.map((entrada, idx) => {
      const obj = typeof entrada === "object" && entrada !== null
        ? entrada
        : { titulo: String(entrada) };

      const titulo = String(obj.titulo || "Módulo").trim();
      const classificacao = String(obj.classificacao || obj.categoria || CATEGORIAS_BASE[idx % CATEGORIAS_BASE.length]).trim();
      const desc = String(obj.desc || obj.descricao || `${titulo} — item disponível na página ${paginaKey.toUpperCase()}.`).trim();
      const badge = String(obj.badge || cfg.badge).trim();
      const chaveAcesso = normalizarChave(obj.chaveAcesso || titulo);
      const acessosPermitidos = Array.isArray(obj.acessosPermitidos) && obj.acessosPermitidos.length
        ? obj.acessosPermitidos.map(normalizarChave)
        : ["todos", chaveAcesso];

      return {
        key: obj.key || slugKey(paginaKey, titulo, idx),
        chaveAcesso,
        acessosPermitidos,
        pagina: paginaKey,
        categoria: obj.categoria || classificacao,
        classificacao,
        badge,
        badgeGold: typeof obj.badgeGold === "boolean" ? obj.badgeGold : idx % 2 === 1,
        icone: obj.icone || ICONES_BASE[idx % ICONES_BASE.length],
        imagem: obj.imagem || IMAGENS_BASE[idx % IMAGENS_BASE.length],
        titulo,
        desc,
        kpiResumo: obj.kpiResumo || `Ativo · ${classificacao}`,
        url: obj.url || cfg.urlDestino,
        searchTags: obj.searchTags || `${titulo} ${classificacao} ${badge} ${desc} ${paginaKey} ${chaveAcesso}`,
        recursos: Array.isArray(obj.recursos) && obj.recursos.length
          ? obj.recursos
          : [
              `Acesso direto: ${titulo}`,
              `Classificação: ${classificacao}`,
              "Filtros por categoria, favoritos e busca"
            ]
      };
    });
  }

  function cardPermitidoParaUsuario(card, setoresUsuario = [], nivelUsuario = "operacional") {
    if (normalizarChave(nivelUsuario) === "gerencial") return true;
    const setoresNorm = Array.isArray(setoresUsuario) ? setoresUsuario.map(normalizarChave) : [];
    if (setoresNorm.includes("todos")) return true;

    const permitidos = Array.isArray(card?.acessosPermitidos)
      ? card.acessosPermitidos.map(normalizarChave)
      : [normalizarChave(card?.chaveAcesso)];

    return permitidos.some(perm => perm && setoresNorm.includes(perm));
  }

  function buscarTodosOsModulos() {
    return Object.keys(PAGINAS_CONFIG).flatMap(pag => montarListaCardsDaPagina(pag));
  }

  global.ELLCA_PORTAL_CONFIG = {
    PAGINAS_CONFIG,
    detectarPaginaAtual,
    montarListaCardsDaPagina,
    cardPermitidoParaUsuario,
    buscarTodosOsModulos
  };
})(window);
