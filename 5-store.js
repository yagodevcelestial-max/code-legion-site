/* Code Legion — conteúdo do site + camada de persistência.
   Ordem de carregamento: padrões embutidos <- content.json (quando hospedado)
   <- alterações do ADM (localStorage). O ADM exporta/importa JSON. */
(function () {
  "use strict";

  const DEFAULT_CONTENT = {
    whatsapp: "5521966179200",
    hero: {
      kicker: "> code legion ativo_",
      title: 'Seu projeto, <em>do jeito que você quer.</em>',
      sub: "Sites, sistemas, software, programas de computador, bots, painéis, apps e ferramentas de IA. Uma porrada de coisa, tudo sob medida pela Code Legion.",
      cta1: "Ver os planos",
      cta2: "Área de membros VIP",
      phrases: [
        "sites do jeito que você quer",
        "sistemas e software sob medida",
        "programas de computador",
        "bots que trabalham por você",
        "painéis completos",
        "apps para o seu negócio",
        "ferramentas de IA"
      ]
    },
    stats: [
      { value: "7", label: "tipos de projeto" },
      { value: "100%", label: "sob medida" },
      { value: "VIP", label: "área de membros" }
    ],
    services: [
      { icon: "site", name: "Sites", desc: "Sites profissionais do jeito que você quer: landing pages, portfólios, lojas e páginas de venda que convertem." },
      { icon: "system", name: "Sistemas e software", desc: "Sistemas completos para o seu negócio: gestão, automação, integrações e tudo mais que a sua operação precisar." },
      { icon: "program", name: "Programas de computador", desc: "Programas sob medida para Windows: ferramentas, utilitários e soluções que rodam direto na sua máquina." },
      { icon: "bot", name: "Bots", desc: "Bots para WhatsApp, Discord e Telegram que atendem, vendem e trabalham por você 24 horas por dia." },
      { icon: "panel", name: "Painéis", desc: "Painéis de controle com login, métricas e gerenciamento total do seu projeto em tempo real." },
      { icon: "app", name: "Apps", desc: "Aplicativos para celular com a cara da sua marca, do protótipo à publicação." },
      { icon: "ai", name: "Ferramentas de IA", desc: "Ferramentas com inteligência artificial: assistentes, automações inteligentes e IA rodando local no seu PC." }
    ],
    tool: {
      tag: "A ferramenta da casa",
      name: "MEDUSA",
      desc: "O assistente de IA da Code Legion que roda no seu computador: conversa, cria sites e sistemas, edita código com IA e entende comandos de voz em português. Sem mensalidade de nuvem, sem seus dados saírem da máquina.",
      bullets: [
        "Editor de código estilo VS Code com IA",
        "Prévia ao vivo do que a IA cria",
        "Voz em português no chat e no editor",
        "API local no padrão OpenAI para bots e automações"
      ],
      terminal: [
        { p: "legion@medusa:~$", c: " medusa criar site para minha loja" },
        { p: "medusa>", c: " analisando pedido... ok" },
        { p: "medusa>", c: " gerando estrutura do site... ok" },
        { p: "medusa>", c: " aplicando identidade visual... ok" },
        { p: "medusa>", c: " site pronto em 42s. prévia ao vivo aberta." }
      ]
    },
    plans: [
      {
        name: "Pré-venda", price: "R$ 59,90", period: "", hot: false, badge: "lote limitado",
        features: [
          "Garante o MEDUSA antes do lançamento",
          "Preço fechado de pré-venda",
          "Área de membros VIP liberada",
          "Atualizações da versão 1.x inclusas"
        ],
        cta: "Garantir na pré-venda",
        msg: "Salve! Quero garantir o MEDUSA na pré-venda (R$ 59,90)."
      },
      {
        name: "Básica", price: "R$ 99,90", period: "", hot: false, badge: "",
        features: [
          "MEDUSA completo no seu PC",
          "Editor de código com IA",
          "Prévia ao vivo dos projetos",
          "Área de membros com videoaulas",
          "Comunidade da Legião"
        ],
        cta: "Começar com a Básica",
        msg: "Salve! Quero o plano Básica do MEDUSA (R$ 99,90)."
      },
      {
        name: "Pro", price: "R$ 159,90", period: "", hot: true, badge: "mais pedido",
        features: [
          "Tudo do plano Básica",
          "Medusa LLM App (API local padrão OpenAI)",
          "Suporte direto com o Code",
          "Aulas novas toda semana",
          "Acesso antecipado às novidades"
        ],
        cta: "Quero o Pro",
        msg: "Salve! Quero o plano Pro do MEDUSA (R$ 159,90)."
      },
      {
        name: "VIP", price: "R$ 259,90", period: "", hot: false, badge: "a porradona",
        features: [
          "Tudo do plano Pro, no modo VIP",
          "Pacote completo: ferramenta + API + aulas",
          "Prioridade total no suporte",
          "Grupo VIP da Legião",
          "Novidades antes de todo mundo"
        ],
        cta: "Entrar no modo VIP",
        msg: "Salve! Quero o plano VIP do MEDUSA (R$ 259,90)."
      }
    ],
    downloads: [],
    lessons: [],
    chat: {
      welcome: "Salve! Eu sou o Legion, o robô da Code Legion. Pergunta aí sobre planos, serviços ou a área VIP. Se preferir, chama o Code direto no WhatsApp no botão abaixo."
    }
  };

  const LS_KEY = "codelegion.content.v1";

  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  function merge(base, over) {
    if (Array.isArray(base) || Array.isArray(over)) return over === undefined ? base : over;
    if (base && typeof base === "object" && over && typeof over === "object") {
      const out = Object.assign({}, base);
      for (const k of Object.keys(over)) out[k] = merge(base[k], over[k]);
      return out;
    }
    return over === undefined ? base : over;
  }

  const Store = {
    _cache: null,
    async load() {
      if (this._cache) return clone(this._cache);
      let content = clone(DEFAULT_CONTENT);
      if (/^https?:$/.test(location.protocol)) {
        try {
          const resp = await fetch("content.json", { cache: "no-store" });
          if (resp.ok) content = merge(content, await resp.json());
        } catch (e) { /* sem content.json, segue com o embutido */ }
      }
      try {
        const saved = localStorage.getItem(LS_KEY);
        if (saved) content = merge(content, JSON.parse(saved));
      } catch (e) { /* ignora */ }
      this._cache = content;
      return clone(content);
    },
    defaults() { return clone(DEFAULT_CONTENT); },
    save(content) {
      this._cache = clone(content);
      localStorage.setItem(LS_KEY, JSON.stringify(this._cache));
    },
    reset() {
      this._cache = null;
      localStorage.removeItem(LS_KEY);
    }
  };

  function waLink(msg) {
    const num = (Store._cache && Store._cache.whatsapp) || DEFAULT_CONTENT.whatsapp;
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg || "Salve! Vim pelo site da Code Legion.");
  }

  function posterSvg(n) {
    const label = "Aula " + n + " — em breve";
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">'
      + '<defs><linearGradient id="v" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0" stop-color="#0c2410"/><stop offset="1" stop-color="#050a06"/></linearGradient></defs>'
      + '<rect width="640" height="360" fill="url(#v)"/>'
      + '<g stroke="#1d4a24" fill="none" opacity=".6"><circle cx="320" cy="180" r="130"/><circle cx="320" cy="180" r="95"/></g>'
      + '<circle cx="320" cy="180" r="52" fill="#39ff14"/>'
      + '<path d="M304 156l44 24-44 24z" fill="#041004"/>'
      + '<text x="320" y="322" font-family="monospace" font-size="17" fill="#6fbf7a" text-anchor="middle">' + label + '</text></svg>';
    return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
  }

  window.LegionStore = Store;
  window.LegionWA = waLink;
  window.LegionPoster = posterSvg;
})();
