(function () {
  let activeController = null;

  window.initMobilePriceFilter = function (container, options = {}) {
    if (!container) return;
    activeController?.abort();

    const controller = new AbortController();
    const { signal } = controller;
    activeController = controller;

    const button = container.querySelector(".mob-filter-button");
    const overlay = container.querySelector(".mob-filter-overlay");
    const dialog = overlay?.querySelector(".mob-filter-dialog");
    if (!button || !overlay || !dialog) return;

    const closeButton = overlay.querySelector(".mob-filter-dialog__close");
    const backButton = overlay.querySelector(".mob-filter-overlay__back");
    const showMoreButtons = [...overlay.querySelectorAll("[data-expand-list]")];
    const dropdownButtons = [...container.querySelectorAll(".prices-table__dropdown-button[data-filter-type]")];
    const prefixes = new Map();
    const selected = new Map();
    let previousFocus = null;
    const body = document.body;

    // Fixed overlay is portalled to body to escape transformed/overflowing page containers.
    body.append(overlay);

    const getMenu = (dropdownButton) => {
      const id = dropdownButton.getAttribute("aria-controls");
      return id ? container.querySelector("#" + CSS.escape(id)) : null;
    };

    const closeMenus = (except = null) => {
      dropdownButtons.forEach((item) => {
        if (item === except) return;
        item.setAttribute("aria-expanded", "false");
        const menu = getMenu(item);
        if (menu) menu.hidden = true;
      });
    };

    const updateSummary = () => {
      const summary = button.querySelector(".mob-filter-button__values");
      if (!summary) return;
      summary.hidden = !options.showDimensions;
      if (!options.showDimensions) return;
      const compact = (type) => (selected.get(type) || "").replace(/\s+/g, "");
      summary.textContent = "(Ш: " + compact("width") + ", В: " + compact("height") + ")";
    };

    const setFilter = (type, value) => {
      selected.set(type, value);

      container.querySelectorAll('[data-segmented="' + type + '"] .prices-table__option').forEach((item) => {
        const active = item.dataset.filterValue === value;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      const dropdownButton = dropdownButtons.find((item) => item.dataset.filterType === type);
      const menu = dropdownButton && getMenu(dropdownButton);
      menu?.querySelectorAll(".prices-table__dropdown-option").forEach((item) => {
        const active = item.dataset.filterValue === value;
        item.classList.toggle("is-selected", active);
        item.setAttribute("aria-selected", String(active));
      });

      if (dropdownButton) {
        const label = dropdownButton.querySelector("span");
        const prefix = prefixes.get(type) || "";
        const suffix = value && value !== "Все" ? value : "";
        if (label) label.textContent = prefix && suffix ? prefix + " " + suffix : prefix || suffix;
      }

      overlay.querySelectorAll('[data-filter-list="' + type + '"] .mob-filter-dialog__option').forEach((item) => {
        const active = item.dataset.filterValue === value;
        item.classList.toggle("is-selected", active);
        item.setAttribute("aria-pressed", String(active));
      });
      updateSummary();

      container.dispatchEvent(new CustomEvent("prices-table:filter-change", {
        bubbles: true,
        detail: { type, value }
      }));
    };

    dropdownButtons.forEach((item) => {
      const type = item.dataset.filterType;
      const menu = getMenu(item);
      prefixes.set(type, item.dataset.label ?? item.querySelector("span")?.textContent.trim() ?? "");

      const selectedOption = menu?.querySelector(".prices-table__dropdown-option.is-selected");
      if (selectedOption) selected.set(type, selectedOption.dataset.filterValue || "");

      item.addEventListener("click", () => {
        const shouldOpen = item.getAttribute("aria-expanded") !== "true";
        closeMenus(item);
        item.setAttribute("aria-expanded", String(shouldOpen));
        if (menu) menu.hidden = !shouldOpen;
      }, { signal });

      menu?.querySelectorAll(".prices-table__dropdown-option").forEach((option) => {
        option.addEventListener("click", () => {
          setFilter(type, option.dataset.filterValue || "");
          closeMenus();
        }, { signal });
      });
    });

    container.querySelectorAll(".prices-table__segmented[data-segmented]").forEach((group) => {
      const type = group.dataset.segmented;
      const active = group.querySelector(".prices-table__option.is-active");
      if (active && !selected.has(type)) selected.set(type, active.dataset.filterValue || "");
      group.querySelectorAll(".prices-table__option").forEach((option) => {
        option.addEventListener("click", () => setFilter(type, option.dataset.filterValue || ""), { signal });
      });
    });

    overlay.querySelectorAll("[data-filter-list]").forEach((list) => {
      const type = list.dataset.filterList;
      const active = list.querySelector(".mob-filter-dialog__option.is-selected");
      if (active && !selected.has(type)) selected.set(type, active.dataset.filterValue || "");
      list.querySelectorAll(".mob-filter-dialog__option").forEach((option) => {
        option.addEventListener("click", () => setFilter(type, option.dataset.filterValue || ""), { signal });
      });
    });

    const updateShowMore = () => {
      showMoreButtons.forEach((item) => {
        const list = overlay.querySelector('[data-filter-list="' + item.dataset.expandList + '"]');
        if (!list) return;
        const values = [...list.querySelectorAll(".mob-filter-dialog__option")];
        const expanded = item.getAttribute("aria-expanded") === "true";
        item.hidden = values.length <= 3;
        values.forEach((value, index) => { value.hidden = !expanded && index >= 3; });
      });
    };

    const openDialog = () => {
      if (!overlay.hidden) return;
      previousFocus = document.activeElement;
      overlay.hidden = false;
      button.setAttribute("aria-expanded", "true");
      body.classList.add("mob-filter-open");
      updateShowMore();
      closeButton?.focus();
    };

    const closeDialog = (restoreFocus = true) => {
      if (overlay.hidden) return;
      overlay.hidden = true;
      button.setAttribute("aria-expanded", "false");
      body.classList.remove("mob-filter-open");
      if (restoreFocus && previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };

    button.addEventListener("click", openDialog, { signal });
    closeButton?.addEventListener("click", () => closeDialog(), { signal });
    backButton?.addEventListener("click", () => closeDialog(), { signal });
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeDialog();
    }, { signal });

    showMoreButtons.forEach((item) => {
      item.addEventListener("click", () => {
        const list = overlay.querySelector('[data-filter-list="' + item.dataset.expandList + '"]');
        const expanded = item.getAttribute("aria-expanded") !== "true";
        item.setAttribute("aria-expanded", String(expanded));
        list?.classList.toggle("is-expanded", expanded);
        const label = item.querySelector("span");
        if (label) label.textContent = expanded ? "Скрыть" : "Показать еще";
        updateShowMore();
      }, { signal });
    });

    document.addEventListener("click", (event) => {
      if (!container.contains(event.target)) closeMenus();
      else if (!event.target.closest(".prices-table__dropdown")) closeMenus();
    }, { signal });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenus();
        closeDialog();
      }
      if (event.key !== "Tab" || overlay.hidden) return;
      const focusable = [...overlay.querySelectorAll('button:not([disabled]):not([hidden]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')]
        .filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }, { signal });

    const media = window.matchMedia("(min-width: 1201px)");
    media.addEventListener?.("change", (event) => {
      if (event.matches) closeDialog();
    }, { signal });

    updateShowMore();
    updateSummary();

    // The page can be replaced during SPA navigation; abort listeners and remove the portalled DOM.
    controller.signal.addEventListener("abort", () => {
      closeDialog(false);
      overlay.remove();
      activeController = null;
    }, { once: true });
  };

  window.destroyMobilePriceFilter = () => activeController?.abort();
})();

(function () {
  const initializedTables = new WeakSet();
  const initializedNotices = new WeakSet();

  function getRoots(scope, selector) {
    const roots = [];

    if (scope instanceof Element && scope.matches(selector)) {
      roots.push(scope);
    }

    if (scope?.querySelectorAll) {
      roots.push(...scope.querySelectorAll(selector));
    }

    return roots;
  }

  function initTable(table) {
    if (initializedTables.has(table)) {
      return;
    }

    initializedTables.add(table);

    const panels = Array.from(table.querySelectorAll("[data-prices-table-panel]"));

    const updatePanels = () => {
      if (!panels.length) {
        return;
      }

      const region = table.querySelector(
        '.prices-table__segmented[data-segmented="region"] .prices-table__option.is-active'
      )?.dataset.filterValue;
      const roof = table.querySelector(
        '.prices-table__segmented[data-segmented="roof"] .prices-table__option.is-active'
      )?.dataset.filterValue;

      const activePanel = panels.find((panel) => (
        panel.dataset.region === region && panel.dataset.roof === roof
      ));

      if (!activePanel) {
        return;
      }

      panels.forEach((panel) => {
        const active = panel === activePanel;
        panel.hidden = !active;
        panel.setAttribute("aria-hidden", String(!active));
      });

      const summaryTitle = table.querySelector(".prices-table__mobile-summary-title");
      const summaryRoofNote = table.querySelector("[data-prices-table-mobile-roof-note]");

      if (summaryTitle) {
        summaryTitle.textContent = `${activePanel.dataset.vatLabel}. Поставка — ${activePanel.dataset.delivery}.`;
      }

      if (summaryRoofNote) {
        summaryRoofNote.textContent = `(Этаж-1, кран-балки — нет, тип конструкции — ${activePanel.dataset.roofDescription} с 1 пролётом)`;
      }
    };

    table.addEventListener("prices-table:filter-change", (event) => {
      if (event.detail?.type === "region" || event.detail?.type === "roof") {
        updatePanels();
      }
    });

    window.initMobilePriceFilter?.(table, { showDimensions: true });
    updatePanels();
  }

  function initNotice(section) {
    const notice = section.querySelector(".prices__notice");
    const toggle = notice?.querySelector(".prices__notice-toggle");

    if (!notice || !toggle || initializedNotices.has(notice)) {
      return;
    }

    initializedNotices.add(notice);

    toggle.addEventListener("click", () => {
      const expanded = notice.classList.toggle("is-expanded");
      toggle.setAttribute("aria-expanded", String(expanded));

      const label = toggle.querySelector("span");
      if (label) {
        label.textContent = expanded ? "Скрыть" : "Показать еще";
      }
    });
  }

  window.initPricesSection = function (scope = document) {
    getRoots(scope, ".prices-table").forEach(initTable);
    getRoots(scope, ".prices").forEach(initNotice);
  };
})();
