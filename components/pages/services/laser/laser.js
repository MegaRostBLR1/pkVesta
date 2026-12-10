function initLaserAccordions() {
  const layouts = document.querySelectorAll(".laser-accordion__layout");

  const lightboxOverlay = document.querySelector(".photo-lightbox-overlay");
  const lightboxImage = lightboxOverlay?.querySelector(".photo-lightbox__image");
  const lightboxCaption = lightboxOverlay?.querySelector(".photo-lightbox__caption");

  let activeZoomButton = null;
  let previousBodyOverflow = "";

  const openLightbox = (image, button) => {
    if (!lightboxOverlay || !lightboxImage || !lightboxCaption) return;

    lightboxImage.src = image.dataset.fullSrc || image.getAttribute("src");
    lightboxImage.alt = image.alt;

    lightboxCaption.textContent = image.dataset.caption || "";
    lightboxCaption.hidden = !image.dataset.caption;

    activeZoomButton = button;
    previousBodyOverflow = document.body.style.overflow;

    lightboxOverlay.classList.add("active");
    document.body.style.overflow = "hidden";

    lightboxOverlay.querySelector("[data-popup-close]")?.focus();
  };

  const closeLightbox = () => {
    if (!lightboxOverlay?.classList.contains("active")) return;

    lightboxOverlay.classList.remove("active");
    document.body.style.overflow = previousBodyOverflow;

    const trigger = activeZoomButton;
    activeZoomButton = null;

    trigger?.focus();
  };

  if (lightboxOverlay && lightboxImage && lightboxCaption && lightboxOverlay.dataset.initialized !== "true") {
    lightboxOverlay.dataset.initialized = "true";

    lightboxOverlay.addEventListener("click", (event) => {
      const target = event.target;

      if (target === lightboxOverlay || (target instanceof Element && target.closest(".photo-lightbox__close"))) {
        closeLightbox();
      }
    });

    lightboxOverlay.addEventListener("keydown", (event) => {
      if (!lightboxOverlay.classList.contains("active")) return;

      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(lightboxOverlay.querySelectorAll("a[href], button:not([disabled])")).filter(
        (element) => element.getClientRects().length
      );

      if (!focusable.length) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  layouts.forEach((layout) => {
    if (layout.dataset.initialized === "true") return;

    const desktopImage = layout.querySelector(".laser-accordion__visual--desktop .laser-accordion__image");

    const entries = Array.from(layout.querySelectorAll(".laser-accordion__item")).map((item) => ({
      item,
      toggle: item.querySelector(".laser-accordion__toggle"),
      body: item.querySelector(".accordion__body"),
      visual: item.querySelector(".laser-accordion__visual--tablet .laser-accordion__image"),
    }));

    if (!desktopImage || !entries.length || entries.some(({ toggle, body, visual }) => !toggle || !body || !visual)) {
      return;
    }

    layout.dataset.initialized = "true";

    const updateDesktopImage = (entry) => {
      const sourceImage = entry.visual;

      desktopImage.src = sourceImage.getAttribute("src");
      desktopImage.alt = sourceImage.alt;

      if (sourceImage.dataset.fullSrc) {
        desktopImage.dataset.fullSrc = sourceImage.dataset.fullSrc;
      } else {
        delete desktopImage.dataset.fullSrc;
      }

      if (sourceImage.dataset.caption) {
        desktopImage.dataset.caption = sourceImage.dataset.caption;
      } else {
        delete desktopImage.dataset.caption;
      }
    };

    const initiallyExpanded = entries.find(({ toggle }) => toggle.getAttribute("aria-expanded") === "true");

    const selectedEntry = initiallyExpanded || entries[0];

    entries.forEach((entry) => {
      const expanded = entry === initiallyExpanded;

      entry.toggle.setAttribute("aria-expanded", String(expanded));
      entry.body.classList.toggle("is-open", expanded);
    });

    updateDesktopImage(selectedEntry);

    entries.forEach((entry) => {
      entry.toggle.addEventListener("click", () => {
        const shouldExpand = entry.toggle.getAttribute("aria-expanded") !== "true";

        entries.forEach((otherEntry) => {
          const expanded = shouldExpand && otherEntry === entry;

          otherEntry.toggle.setAttribute("aria-expanded", String(expanded));

          otherEntry.body.classList.toggle("is-open", expanded);
        });

        updateDesktopImage(entry);
      });
    });

    layout.addEventListener("click", (event) => {
      const target = event.target;

      const button = target instanceof Element ? target.closest(".zoom-button") : null;

      if (!button || !layout.contains(button)) return;

      const visual = button.closest(".laser-accordion__visual");
      const image = visual?.querySelector(".laser-accordion__image");

      if (!image) return;

      openLightbox(image, button);
    });
  });
}

function initLaserTabs() {
  document.querySelectorAll(".laser__tabs[role='tablist']").forEach((tablist) => {
    if (tablist.dataset.tabsInitialized === "true") return;

    const section = tablist.closest("section");

    if (!section) return;

    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    const panels = Array.from(section.querySelectorAll('[role="tabpanel"]'));

    if (!tabs.length || !panels.length) return;

    const getPanel = (tab) => {
      const panelId = tab.getAttribute("aria-controls");

      return panels.find((panel) => panel.id === panelId);
    };

    if (tabs.some((tab) => !getPanel(tab))) return;

    const activateTab = (selectedTab) => {
      const selectedPanel = getPanel(selectedTab);

      if (!selectedPanel) return;

      panels.forEach((panel) => {
        const active = panel === selectedPanel;

        panel.hidden = !active;
        panel.setAttribute("aria-hidden", String(!active));
      });

      tabs.forEach((tab) => {
        const active = tab === selectedTab;

        tab.classList.toggle("laser__tab--active", active);
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
      });
    };

    const initiallySelected =
      tabs.find((tab) => tab.getAttribute("aria-selected") === "true" && getPanel(tab)) || tabs[0];

    activateTab(initiallySelected);

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activateTab(tab);
      });

      tab.addEventListener("keydown", (event) => {
        const currentIndex = tabs.indexOf(tab);
        let nextIndex = currentIndex;

        if (event.key === "ArrowRight") {
          nextIndex = (currentIndex + 1) % tabs.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = tabs.length - 1;
        } else {
          return;
        }

        event.preventDefault();

        const nextTab = tabs[nextIndex];

        nextTab.focus();
        activateTab(nextTab);
      });
    });

    tablist.dataset.tabsInitialized = "true";
  });
}

function initLaser() {
  initLaserAccordions();
  initLaserTabs();

  document.querySelectorAll(".laser-work-with-us").forEach((root) => {
    const cards = root.querySelector(".laser-work-with-us__cards");
    const previous = root.querySelector(".slider-controls__arrow--prev");
    const next = root.querySelector(".slider-controls__arrow--next");
    const paginationContainer = root.querySelector(".slider-controls__pagination");

    if (!cards || !previous || !next || !paginationContainer || cards.dataset.initialized === "true") {
      return;
    }

    const items = Array.from(cards.querySelectorAll(".laser-work-with-us__card"));

    if (!items.length) return;

    cards.dataset.initialized = "true";

    let pagination = [];
    let paginationCount = 0;
    let visibleCount = 1;
    let maxStartIndex = 0;

    const updatePagination = (count) => {
      if (paginationCount === count) return;

      paginationCount = count;

      pagination = Array.from({ length: count }, (_, index) => {
        const dot = document.createElement("span");

        dot.className = "slider-controls__dot";

        if (index === 0) {
          dot.classList.add("slider-controls__dot--active");
        }

        dot.setAttribute("aria-hidden", "true");

        return dot;
      });

      paginationContainer.replaceChildren(...pagination);
    };

    const updateVisibleCount = () => {
      const firstItem = items[0];
      const secondItem = items[1];

      const itemWidth = firstItem.getBoundingClientRect().width;

      if (!itemWidth || !cards.clientWidth) return;

      const gap = secondItem ? secondItem.getBoundingClientRect().left - firstItem.getBoundingClientRect().right : 0;

      visibleCount = Math.max(1, Math.min(items.length, Math.floor((cards.clientWidth + gap + 1) / (itemWidth + gap))));

      maxStartIndex = Math.max(0, items.length - visibleCount);

      updatePagination(maxStartIndex + 1);
    };

    const getActiveIndex = () => {
      const cardsLeft = cards.getBoundingClientRect().left;

      return items.slice(0, maxStartIndex + 1).reduce((activeIndex, item, index) => {
        const currentDistance = Math.abs(items[activeIndex].getBoundingClientRect().left - cardsLeft);
        const nextDistance = Math.abs(item.getBoundingClientRect().left - cardsLeft);

        return nextDistance < currentDistance ? index : activeIndex;
      }, 0);
    };

    const scrollToItem = (index) => {
      const target = items[Math.max(0, Math.min(maxStartIndex, index))];

      if (!target) return;

      const cardsLeft = cards.getBoundingClientRect().left;
      const targetLeft = target.getBoundingClientRect().left;

      cards.scrollTo({
        left: cards.scrollLeft + targetLeft - cardsLeft,
        behavior: "smooth",
      });
    };

    const updateNavigation = () => {
      updateVisibleCount();

      const activeIndex = getActiveIndex();
      const canScroll = maxStartIndex > 0;

      previous.disabled = !canScroll || activeIndex === 0;
      next.disabled = !canScroll || activeIndex === maxStartIndex;

      pagination.forEach((dot, index) => {
        dot.classList.toggle("slider-controls__dot--active", index === activeIndex);
      });

      paginationContainer.setAttribute("aria-label", `Позиция ${activeIndex + 1} из ${maxStartIndex + 1}`);
    };

    previous.addEventListener("click", () => {
      scrollToItem(getActiveIndex() - 1);
    });

    next.addEventListener("click", () => {
      scrollToItem(getActiveIndex() + 1);
    });

    cards.addEventListener("scroll", updateNavigation, { passive: true });
    window.addEventListener("resize", updateNavigation);

    updateNavigation();
  });

  const calculator = document.querySelector(".laser-calculator");

  if (calculator && calculator.dataset.filtersInitialized !== "true") {
    calculator.dataset.filtersInitialized = "true";

    const summary = calculator.querySelector(".laser-calculator__mobile-summary");
    const dialog = calculator.querySelector(".laser-calculator__mobile-dialog");

    const tableBody = calculator.querySelector(".laser-calculator__table tbody");
    const totalCell = calculator.querySelector(".laser-calculator__table tfoot td");
    const tableCaption = calculator.querySelector(".laser-calculator__table caption");

    const filters = [
      {
        key: "region",
        label: "Регион",
        desktop: calculator.querySelector('.laser-calculator__options[aria-label="Регион"]'),
        mobile: dialog?.querySelector('.laser-calculator__mobile-options[aria-label="Регион"]'),
      },
      {
        key: "metal",
        label: "Металл",
        desktop: calculator.querySelector('.laser-calculator__options[aria-label="Металл"]'),
        mobile: dialog?.querySelector('.laser-calculator__mobile-options[aria-label="Металл"]'),
      },
      {
        key: "volume",
        label: "Объём резки",
        desktop: calculator.querySelector('.laser-calculator__options[aria-label="Объём резки"]'),
        mobile: dialog?.querySelector('.laser-calculator__mobile-options[aria-label="Объём резки"]'),
      },
    ];

    const normalize = (value) =>
      String(value ?? "")
        .trim()
        .replace(/\s+/g, " ")
        .replace(/[–—−]/g, "-")
        .toLocaleLowerCase("ru-RU");

    const getOptionLabel = (option) => option.textContent.trim().replace(/\s+/g, " ");

    const state = {};

    // Демонстрационные данные для таблицы.
    const demoRows = [
      { thickness: "0,8", basePrice: 90 },
      { thickness: "1", basePrice: 100 },
      { thickness: "1,5", basePrice: 125 },
      { thickness: "2", basePrice: 150 },
      { thickness: "3", basePrice: 190 },
      { thickness: "4", basePrice: 240 },
      { thickness: "5", basePrice: 300 },
      { thickness: "6", basePrice: 380 },
      { thickness: "8", basePrice: 520 },
    ];

    const priceFactors = {
      region: {
        россия: 1,
        "за рубеж": 1.12,
      },
      metal: {
        "черная сталь": 1,
        нержавейка: 1.35,
        алюминий: 1.2,
        медь: 1.55,
      },
      volume: {
        "выше 3000": 0.85,
        "до 100": 1.25,
        "100-1000": 1.1,
        "1000-3000": 0.95,
      },
    };

    const formatPrice = (value) => new Intl.NumberFormat("ru-RU").format(value);

    // Синхронизация выбранного значения между двумя интерфейсами.
    const setFilter = (key, value) => {
      const filter = filters.find((item) => item.key === key);

      if (!filter) return;

      state[key] = value;

      filter.desktop?.querySelectorAll(".laser-calculator__option").forEach((option) => {
        const selected = normalize(getOptionLabel(option)) === normalize(value);

        option.classList.toggle("laser-calculator__option--active", selected);
        option.setAttribute("role", "button");
        option.setAttribute("tabindex", "0");
        option.setAttribute("aria-pressed", String(selected));

        if (selected) {
          option.setAttribute("aria-current", "true");
        } else {
          option.removeAttribute("aria-current");
        }
      });

      filter.mobile?.querySelectorAll(".laser-calculator__mobile-option").forEach((option) => {
        const selected = normalize(getOptionLabel(option)) === normalize(value);

        option.classList.toggle("is-selected", selected);
        option.setAttribute("aria-pressed", String(selected));
      });

      updateCalculator();
    };

    // Пересчёт демонстрационных цен.
    const updateCalculator = () => {
      if (!tableBody || !totalCell) return;

      const regionFactor = priceFactors.region[normalize(state.region)] || 1;
      const metalFactor = priceFactors.metal[normalize(state.metal)] || 1;
      const volumeFactor = priceFactors.volume[normalize(state.volume)] || 1;

      const multiplier = regionFactor * metalFactor * volumeFactor;

      const calculatedRows = demoRows.map((row) => ({
        thickness: row.thickness,
        price: Math.round((row.basePrice * multiplier) / 10) * 10,
      }));

      tableBody.replaceChildren();

      calculatedRows.forEach((row) => {
        const tr = document.createElement("tr");
        const thicknessCell = document.createElement("td");
        const priceCell = document.createElement("td");

        thicknessCell.textContent = row.thickness;
        priceCell.textContent = formatPrice(row.price);

        tr.append(thicknessCell, priceCell);
        tableBody.append(tr);
      });

      const minimumPrice = Math.min(...calculatedRows.map((row) => row.price));

      totalCell.textContent = `${formatPrice(minimumPrice)} ₽`;

      if (tableCaption) {
        tableCaption.textContent = "Демонстрационные значения стоимости лазерной резки по толщине";
      }

      const summaryValue = summary?.querySelector("strong");

      if (summaryValue) {
        summaryValue.textContent = `(${state.region}; ${state.metal}; ${state.volume})`;
      }
    };

    // Определение группы параметров по aria-label.
    const getFilterByGroup = (group) => {
      const label = group?.getAttribute("aria-label");

      return filters.find((filter) => filter.label === label);
    };

    filters.forEach((filter) => {
      const activeOption =
        filter.desktop?.querySelector(".laser-calculator__option--active") ||
        filter.mobile?.querySelector(".laser-calculator__mobile-option.is-selected") ||
        filter.desktop?.querySelector(".laser-calculator__option") ||
        filter.mobile?.querySelector(".laser-calculator__mobile-option");

      if (activeOption) {
        state[filter.key] = getOptionLabel(activeOption);
      }
    });

    // Синхронизируем интерфейсы после заполнения всех параметров.
    filters.forEach((filter) => {
      if (state[filter.key] !== undefined) {
        setFilter(filter.key, state[filter.key]);
      }
    });

    // Обработка кликов по параметрам и кнопкам «Показать еще».
    calculator.addEventListener("click", (event) => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const option = target.closest(".laser-calculator__option, .laser-calculator__mobile-option");

      if (option) {
        if (option.hidden) return;

        const group = option.closest(".laser-calculator__options, .laser-calculator__mobile-options");

        const filter = getFilterByGroup(group);

        if (filter) {
          setFilter(filter.key, getOptionLabel(option));
        }

        return;
      }

      const moreButton = target.closest(".laser-calculator__mobile-more");

      if (moreButton) {
        const options = moreButton.previousElementSibling;
        const expanded = moreButton.getAttribute("aria-expanded") === "true";

        options?.querySelectorAll("[data-extra-option]").forEach((option) => {
          option.hidden = expanded;
        });

        moreButton.setAttribute("aria-expanded", String(!expanded));

        const textNode = moreButton.firstChild;

        if (textNode?.nodeType === Node.TEXT_NODE) {
          textNode.textContent = expanded ? "Показать еще" : "Скрыть";
        }
      }
    });

    // Поддержка клавиатуры для десктопных параметров.
    calculator.addEventListener("keydown", (event) => {
      const target = event.target;

      if (!(target instanceof Element)) return;

      const option = target.closest(".laser-calculator__option");

      if (!option || (event.key !== "Enter" && event.key !== " ")) return;

      event.preventDefault();
      option.click();
    });

    // Мобильное окно параметров.
    if (summary && dialog) {
      const closeButtons = dialog.querySelectorAll(".laser-calculator__mobile-close, .laser-calculator__mobile-back");

      let previousFocus = null;

      const closeDialog = () => {
        if (dialog.hidden) return;

        dialog.hidden = true;
        document.body.classList.remove("laser-calculator-dialog-open");

        summary.setAttribute("aria-expanded", "false");

        previousFocus?.focus();
      };

      const openDialog = () => {
        if (window.matchMedia("(min-width: 681px)").matches) return;

        previousFocus = document.activeElement;

        // Разворачиваем список, если выбран скрытый пункт.
        dialog.querySelectorAll(".laser-calculator__mobile-options").forEach((options) => {
          const selectedExtraOption = options.querySelector("[data-extra-option].is-selected");

          if (!selectedExtraOption) return;

          const moreButton = options.nextElementSibling;

          if (
            moreButton?.matches(".laser-calculator__mobile-more") &&
            moreButton.getAttribute("aria-expanded") !== "true"
          ) {
            moreButton.click();
          }
        });

        dialog.hidden = false;
        document.body.classList.add("laser-calculator-dialog-open");

        summary.setAttribute("aria-expanded", "true");

        dialog.querySelector(".laser-calculator__mobile-close")?.focus();
      };

      summary.setAttribute("aria-expanded", "false");

      summary.addEventListener("click", openDialog);

      closeButtons.forEach((button) => {
        button.addEventListener("click", closeDialog);
      });

      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
          closeDialog();
        }
      });

      document.addEventListener("keydown", (event) => {
        if (dialog.hidden) return;

        if (event.key === "Escape") {
          event.preventDefault();
          closeDialog();
          return;
        }

        if (event.key !== "Tab") return;

        const focusable = Array.from(
          dialog.querySelectorAll("button:not([disabled]):not([hidden]), a[href], input:not([disabled])")
        ).filter((element) => element.getClientRects().length);

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      });
    }
  }
}
