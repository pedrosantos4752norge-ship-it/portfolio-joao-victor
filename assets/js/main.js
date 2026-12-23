(() => {
  "use strict";

  const data = window.SITE_DATA || {};
  const byId = (id) => document.getElementById(id);
  const list = (value) => Array.isArray(value) ? value : [];
  const text = (value) => String(value ?? "");
  const money = (value) => Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

  const services = [...list(data.services), ...list(data.extraServices)];
  const grid = byId("service-grid");
  const search = byId("service-search");
  const count = byId("service-count");
  const pager = byId("service-pagination");
  const catalogToggle = byId("service-catalog-toggle");
  const pageSize = 10;
  let showingAll = false;
  let currentPage = 0;

  const groups = [
    { name: "Sites e páginas", icon: "⌘", description: "Sites profissionais, lojas e páginas para apresentar seu negócio.", match: /site|página|blog|portfólio|loja|landing|captura|evento|lançamento|link na bio|currículo|restaurante|barbearia|salão|imobiliária|fotógrafo|artista|comunidade/ },
    { name: "Sistemas e aplicações", icon: "◫", description: "Painéis, ferramentas e sistemas para organizar seu dia a dia.", match: /sistema|painel|dashboard|agenda|controle|gestão|inventário|biblioteca|chamados|reserva|calculadora|lista de tarefas|conversor/ },
    { name: "Jogos", icon: "🎮", description: "Protótipos, mecânicas e interfaces para jogos digitais.", match: /jogo|godot|game|fase|hud|mecânica/ },
    { name: "IA e automação", icon: "✧", description: "Bots, integrações e automações para ganhar tempo.", match: /ia|inteligência artificial|bot|automação|script|api|assistente|chatbot/ },
    { name: "Design e modelagem 3D", icon: "◇", description: "Artes digitais, interfaces e modelos 3D para suas ideias.", match: /design|3d|modelagem|arte|identidade visual|banner|capa|logo|ilustração/ },
    { name: "Aulas e mentoria", icon: "▣", description: "Aprendizado prático em programação e ferramentas digitais.", match: /aula|curso|mentoria|acompanhamento|revisão de código/ },
    { name: "Suporte e informática", icon: "⚙", description: "Ajustes, manutenção e orientação para projetos digitais.", match: /suporte|manutenção|informática|configuração|correção|backup|publicação/ },
    { name: "Planejamento", icon: "◎", description: "Organização de ideias, requisitos e próximos passos.", match: /planejamento|consultoria|requisitos|mvp|documentação|mapa de telas|organização de projeto/ }
  ];

  function node(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = text(value);
    return element;
  }

  function actionButton(label, className, attributes = {}) {
    const button = node("button", className, label);
    button.type = "button";
    Object.entries(attributes).forEach(([key, value]) => {
      button.dataset[key] = text(value);
    });
    return button;
  }

  function priceNumber(service) {
    const raw = text(service && service.price).replace(/[^\d,.-]/g, "");
    const normalized = raw.includes(",")
      ? raw.replace(/\./g, "").replace(",", ".")
      : raw;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 250;
  }

  function tiersFor(service) {
    const base = priceNumber(service);
    return [base, Math.ceil(base * 1.8 / 5) * 5, Math.ceil(base * 3.2 / 5) * 5];
  }

  function descriptionFor(service) {
    const description = text(service && service.desc).trim();
    if (description) return description;
    return list(service && service.items).slice(0, 2).join(" • ") ||
      "Serviço digital com escopo combinado antes do início.";
  }

  function createServiceCard(service) {
    const name = text(service.name || "Serviço digital");
    const tiers = tiersFor(service);
    const article = node("article", "service-card");
    article.append(node("span", "service-card-kicker", "SOLUÇÃO PERSONALIZÁVEL"));
    article.append(node("span", "card-icon", service.icon || "✦"));
    article.append(node("h3", "", name));
    article.append(node("p", "", descriptionFor(service)));

    const bottom = node("div", "service-card-bottom");
    bottom.append(node("div", "service-price", "A partir de " + money(tiers[0])));
    bottom.append(actionButton("Ver opções", "mini-link service-options-trigger", {
      serviceName: name,
      servicePrice: text(service.price || "")
    }));
    article.append(bottom);
    article.append(actionButton("Adicionar ao carrinho +", "btn primary cart-add", {
      name,
      price: tiers[0]
    }));
    return article;
  }

  function createCategoryCard(group) {
    const matching = services.filter((service) =>
      group.match.test(text(service.name).toLocaleLowerCase("pt-BR"))
    );
    const cheapest = matching.length
      ? matching.reduce((best, service) =>
          priceNumber(service) < priceNumber(best) ? service : best
        )
      : null;

    const article = node("article", "service-card service-category");
    article.append(node("span", "service-card-kicker", "CATEGORIA DE SERVIÇOS"));
    article.append(node("span", "card-icon", group.icon));
    article.append(node("h3", "", group.name));
    article.append(node("p", "", group.description));

    const bottom = node("div", "service-card-bottom");
    const priceText = cheapest
      ? "A partir de " + text(cheapest.price).replace(/^A partir de /i, "")
      : "Sob consulta";
    bottom.append(node("div", "service-price", priceText));
    bottom.append(actionButton("Solicitar +", "mini-link cart-add", {
      name: group.name,
      price: cheapest ? priceNumber(cheapest) : 0
    }));
    article.append(bottom);
    return article;
  }

  function renderPager(total) {
    if (!pager) return;
    pager.replaceChildren();
    const pages = Math.ceil(total / pageSize);
    if (pages <= 1) return;

    const previous = actionButton("‹", "page-arrow", { page: -1 });
    previous.setAttribute("aria-label", "Página anterior");
    previous.disabled = currentPage === 0;

    const status = node("span", "page-status", (currentPage + 1) + " / " + pages);
    const next = actionButton("›", "page-arrow", { page: 1 });
    next.setAttribute("aria-label", "Próxima página");
    next.disabled = currentPage >= pages - 1;

    pager.append(previous, status, next);
  }

  function render(query = "") {
    if (!grid) return;
    const term = query.trim().toLocaleLowerCase("pt-BR");
    grid.replaceChildren();

    if (term || showingAll) {
      const matching = term
        ? services.filter((service) =>
            [service.name, service.desc, ...list(service.items)]
              .join(" ").toLocaleLowerCase("pt-BR").includes(term)
          )
        : services;
      const pages = Math.max(1, Math.ceil(matching.length / pageSize));
      currentPage = Math.min(currentPage, pages - 1);
      const visible = matching.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

      if (visible.length) {
        visible.forEach((service) => grid.append(createServiceCard(service)));
      } else {
        grid.append(node("p", "service-empty", "Nenhum serviço encontrado. Tente outra palavra."));
      }

      if (count) count.textContent = term
        ? matching.length + " resultados"
        : matching.length + " opções no catálogo";
      renderPager(matching.length);
    } else {
      groups.forEach((group) => grid.append(createCategoryCard(group)));
      if (count) count.textContent = groups.length + " áreas principais • escolha o que precisa";
      if (pager) pager.replaceChildren();
    }

    if (catalogToggle) {
      catalogToggle.textContent = showingAll
        ? "Mostrar categorias ↑"
        : "Ver catálogo completo (" + services.length + ") ↓";
      catalogToggle.classList.toggle("catalog-active", showingAll);
    }
  }

  function openServiceOptions(trigger) {
    const name = trigger.dataset.serviceName || "Serviço digital";
    const rawPrice = trigger.dataset.servicePrice || "";
    const service = { name, price: rawPrice };
    const prices = tiersFor(service);
    const tiers = [
      { label: "Inicial", price: prices[0], description: "Escopo enxuto, com os recursos essenciais e uma entrega objetiva." },
      { label: "Intermediário", price: prices[1], description: "Mais personalização e funcionalidades, com testes e ajustes adicionais." },
      { label: "Avançado", price: prices[2], description: "Entrega ampliada, maior personalização e recursos extras conforme o escopo." }
    ];

    let dialog = byId("service-options-dialog");
    if (!dialog) {
      dialog = node("dialog", "service-options-dialog");
      dialog.id = "service-options-dialog";
      document.body.append(dialog);
    }

    const close = actionButton("×", "service-options-close");
    close.setAttribute("aria-label", "Fechar");
    const heading = node("h2", "", name);
    const kicker = node("span", "service-card-kicker", "ESCOLHA O ESCOPO");
    const note = node("p", "service-options-note",
      "Selecione o nível de entrega. O preço final depende do escopo confirmado antes do início.");
    const options = node("div", "service-options-list");

    tiers.forEach((tier) => {
      const article = node("article", "service-option");
      const details = node("div");
      details.append(node("span", "", tier.label));
      details.append(node("p", "", tier.description));
      article.append(details, node("strong", "", money(tier.price)));
      article.append(actionButton("Adicionar ao carrinho +", "btn primary cart-add", {
        name: name + " - " + tier.label,
        price: tier.price
      }));
      options.append(article);
    });

    const foot = node("small", "service-options-foot",
      "Valores iniciais de referência. Domínio, hospedagem, licenças, APIs, mensalidades e manutenção contínua não estão incluídos. Projetos maiores recebem orçamento próprio.");

    dialog.replaceChildren(close, kicker, heading, note, options, foot);
    close.addEventListener("click", () => dialog.close());
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }

  if (grid) {
    grid.addEventListener("click", (event) => {
      const trigger = event.target.closest(".service-options-trigger");
      if (trigger) openServiceOptions(trigger);
    });
  }

  if (search) {
    search.addEventListener("input", () => {
      currentPage = 0;
      showingAll = Boolean(search.value.trim());
      render(search.value);
      if (catalogToggle) catalogToggle.hidden = Boolean(search.value.trim());
    });
  }

  if (catalogToggle) {
    catalogToggle.addEventListener("click", () => {
      showingAll = !showingAll;
      currentPage = 0;
      if (search) search.value = "";
      if (catalogToggle) catalogToggle.hidden = false;
      render();
    });
  }

  if (pager) {
    pager.addEventListener("click", (event) => {
      const button = event.target.closest("[data-page]");
      if (!button || button.disabled) return;
      currentPage = Math.max(0, currentPage + Number(button.dataset.page));
      render(search ? search.value : "");
      if (grid) requestAnimationFrame(() =>
        grid.scrollIntoView({ block: "start", behavior: "smooth" })
      );
    });
  }

  function renderPrices() {
    const container = byId("price-grid");
    if (!container) return;
    const fragment = document.createDocumentFragment();
    list(data.prices).forEach((price) => {
      const article = node("article", "price-card");
      article.append(node("h3", "", price[0]));
      const amount = node("div", "new");
      amount.append(document.createTextNode(money(price[1]) + " "));
      amount.append(node("small", "", "a partir de"));
      article.append(amount, node("p", "", price[2]));
      article.append(actionButton("Solicitar +", "cart-add btn primary", {
        name: price[0],
        price: Number(price[1] || 0)
      }));
      fragment.append(article);
    });
    container.replaceChildren(fragment);
  }

  function renderCourses() {
    const container = byId("course-list");
    if (!container) return;
    const fragment = document.createDocumentFragment();
    list(data.courses).forEach((course, index) => {
      const article = node("article", "course-item");
      article.append(node("span", "course-no", String(index + 1).padStart(2, "0")));
      const details = node("div");
      details.append(node("h3", "", course[0]));
      details.append(node("p", "", course[1]));
      details.append(node("small", "", text(course[2]) + " • " + text(course[3])));
      details.append(node("strong", "course-price", course[4]));
      details.append((() => { const link = node("a", "course-select", "Consultar datas disponíveis ↗"); link.href = "solicitar.html?tipo=curso&item=" + encodeURIComponent(course[0]); return link; })());
      article.append(details);
      fragment.append(article);
    });
    container.replaceChildren(fragment);
  }

  function parsePriceValue(value) {
    const raw = text(value).replace(/[^\d,.-]/g, "").replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".");
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function renderPlans() {
    const container = byId("course-plans");
    if (!container) return;
    const fragment = document.createDocumentFragment();
    list(data.plans).forEach((plan, index) => {
      const article = node("article", "plan-card" + (index === 1 ? " plan-featured" : ""));
      article.append(node("span", "plan-label", index === 1 ? "MAIS AULAS" : "PLANO DE AULAS"));
      article.append(node("h3", "", plan[0]));
      article.append(node("strong", "", plan[2]));
      article.append(node("p", "", plan[1]));
      article.append(node("small", "", plan[3]));
      article.append(actionButton("Consultar este plano +", "btn ghost plan-select cart-add", {
        name: plan[0],
        price: parsePriceValue(plan[2])
      }));
      fragment.append(article);
    });
    container.replaceChildren(fragment);
  }

  function setupNavigation() {
    const year = byId("year");
    if (year) year.textContent = String(new Date().getFullYear());

    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".nav");
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      const icon = toggle.querySelector("[aria-hidden='true']");
      if (icon) icon.textContent = open ? "×" : "☰";
    };

    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    nav.querySelectorAll("a").forEach((link) =>
      link.addEventListener("click", () => setOpen(false))
    );
  }

  render();
  renderPrices();
  renderCourses();
  renderPlans();
  setupNavigation();
})();
