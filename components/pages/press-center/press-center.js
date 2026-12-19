function initPressCenter() {
  const root = document.querySelector(".press-center");

  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const categories = root.querySelectorAll(".press-center__category");
  categories.forEach((category) => {
    category.addEventListener("click", () => {
      categories.forEach((item) => {
        item.classList.remove("is-active");
        item.removeAttribute("aria-current");
      });
      category.classList.add("is-active");
      category.setAttribute("aria-current", "page");
    });
  });

  const loadMoreButton = document.querySelector(".press-center__load-more");
  const cardsContainer = document.querySelector(".press-center__cards");

  if (loadMoreButton && cardsContainer) {
    function checkButtonVisibility() {
      const totalCards = cardsContainer.querySelectorAll(".press-center__card").length;

      let visibleByDefault = 6; // десктоп
      if (window.matchMedia("(max-width: 1300px)").matches) visibleByDefault = 4;
      if (window.matchMedia("(max-width: 680px)").matches) visibleByDefault = 1;

      loadMoreButton.hidden = totalCards <= visibleByDefault;
    }

    loadMoreButton.addEventListener("click", () => {
      const isExpanded = loadMoreButton.getAttribute("aria-expanded") === "true";
      loadMoreButton.setAttribute("aria-expanded", String(!isExpanded));
      loadMoreButton.textContent = isExpanded ? "Показать еще" : "Скрыть";

      cardsContainer.classList.toggle("is-expanded", !isExpanded);
    });

    checkButtonVisibility();
    window.addEventListener("resize", checkButtonVisibility);
  }
}

const PRESS_CENTER_FILTER_OPTIONS = {
  years: ["2026", "2025", "2024", "2023"],
  countries: ["Россия", "Беларусь", "Узбекистан", "Казахстан", "Украина"],
  regions: ["Аксай", "Алупка", "Астана", "Дагестанские огни", "Домодедово", "Егорьевск", "Тульская область"],
  segments: ["Промышленные здания"],
  technology: ["ГИБРИД", "ЛМК", "ЛСТК"]
};
const PRESS_CENTER_FILTER_LABELS = {
  years: "Год:",
  countries: "Страна:",
  regions: "Регион:",
  segments: "Сегменты:",
  technology: "Технология:"
};
const PRESS_NEWS_FILTER_OPTIONS = {
  months: [
    { value: "Январь", label: "Январь (29)" },
    { value: "Февраль", label: "Февраль (29)" },
    { value: "Март", label: "Март (29)" },
    { value: "Апрель", label: "Апрель (29)" },
    { value: "Май", label: "Май (29)" },
    { value: "Июнь", label: "Июнь (29)" },
    { value: "Июль", label: "Июль (29)" },
    { value: "Август", label: "Август (29)" },
    { value: "Сентябрь", label: "Сентябрь (29)" }
  ],
  years: ["2026", "2025", "2024", "2023"]
};
const PRESS_NEWS_MOBILE_FILTER_OPTIONS = {
  months: [
    ...PRESS_NEWS_FILTER_OPTIONS.months,
    { value: "Октябрь", label: "Октябрь (29)" },
    { value: "Ноябрь", label: "Ноябрь (29)" },
    { value: "Декабрь", label: "Декабрь (29)" }
  ],
  years: Array.from({ length: 24 }, (_, index) => String(2003 + index))
};
const PRESS_NEWS_FILTER_LABELS = {
  months: "По месяцам:",
  years: "По годам:"
};

function initPressCenterFilters() {
  const root = document.querySelector("[data-press-center-filters]");
  if (!root || root.dataset.initialized === "true") return;
  root.dataset.initialized = "true";

  const page = root.dataset.page || "press-center";
  const isNewsPage = page === "news";
  const filterOptions = isNewsPage ? PRESS_NEWS_FILTER_OPTIONS : PRESS_CENTER_FILTER_OPTIONS;
  const mobileFilterOptions = isNewsPage ? PRESS_NEWS_MOBILE_FILTER_OPTIONS : filterOptions;
  const filterLabels = isNewsPage ? PRESS_NEWS_FILTER_LABELS : PRESS_CENTER_FILTER_LABELS;
  const mobileGroupLabels = isNewsPage
    ? { months: "Месяц:", years: "По годам:" }
    : filterLabels;
  const overlayId = page + "-mobile-filter";
  const selected = Object.fromEntries(
    Object.keys(filterOptions).map((type) => [type, ""])
  );
  let previousFocus = null;

  const make = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const makeIcon = () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M23.0577 31.5782C23.3077 31.8483 23.6466 32 24 32C24.3534 32 24.6923 31.8483 24.9423 31.5782L35.61 20.0386C35.8597 19.7682 36 19.4016 36 19.0193C36 18.6371 35.8597 18.2705 35.61 18L12.39 18C12.1403 18.2705 12 18.6371 12 19.0193C12 19.4016 12.1403 19.7682 12.39 20.0386L23.0577 31.5782Z");
    svg.append(path);
    return svg;
  };

  const getOptionValue = (option) => (typeof option === "string" ? option : option.value);
  const getOptionLabel = (option) => (typeof option === "string" ? option : option.label);

  const makeOption = (item, mobile = false, active = false) => {
    const value = getOptionValue(item);
    const option = make("button", mobile ? "mob-filter-dialog__option" : "filter-dropdown__option", getOptionLabel(item));
    option.type = "button";
    option.dataset.filterValue = value;
    if (mobile) option.setAttribute("aria-pressed", String(active));
    else {
      option.setAttribute("role", "option");
      option.tabIndex = -1;
      option.setAttribute("aria-selected", String(active));
      option.classList.toggle("is-selected", active);
    }
    return option;
  };

  const bar = make("div", "press-center-filters__bar");
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Фильтры");
  bar.append(make("span", "press-center-filters__label", "Показывать:"));

  const mobileButton = make("button", "mob-filter-button");
  mobileButton.type = "button";
  mobileButton.setAttribute("aria-haspopup", "dialog");
  mobileButton.setAttribute("aria-expanded", "false");
  mobileButton.setAttribute("aria-controls", overlayId);
  mobileButton.innerHTML = '<span>Фильтр</span><img src="./static/images/news/settings-ic.svg" alt="" aria-hidden="true">';
  bar.append(mobileButton);

  const controls = make("div", "press-center-filters__controls");
  Object.entries(filterOptions).forEach(([type, options]) => {
    const dropdown = make("div", "filter-dropdown");
    const button = make("button", "filter-dropdown__button");
    button.type = "button";
    button.dataset.filterType = type;
    button.dataset.label = filterLabels[type];
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-haspopup", "listbox");
    button.setAttribute("aria-controls", page + "-filter-" + type);
    button.append(make("span", "", filterLabels[type]), makeIcon());

    const menu = make("div", "filter-dropdown__menu");
    menu.id = page + "-filter-" + type;
    menu.setAttribute("role", "listbox");
    menu.tabIndex = 0;
    menu.setAttribute("aria-label", "Выберите " + filterLabels[type].replace(":", "").toLowerCase());
    menu.hidden = true;
    const desktopOptions = isNewsPage ? options : ["Все", ...options];
    desktopOptions.forEach((item) => {
      const value = getOptionValue(item);
      menu.append(makeOption(item, false, value === (selected[type] || "Все")));
    });
    dropdown.append(button, menu);
    controls.append(dropdown);
  });
  bar.append(controls);

  const overlay = make("div", "mob-filter-overlay");
  overlay.id = overlayId;
  overlay.hidden = true;

  const dialog = make("div", "mob-filter-dialog");
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", page + "-mobile-filter-title");
  dialog.tabIndex = -1;

  const header = make("div", "mob-filter-dialog__header");
  const dialogTitle = make("div", "mob-filter-dialog__title", isNewsPage ? "Показывать:" : "Фильтр");
  dialogTitle.id = page + "-mobile-filter-title";
  header.append(dialogTitle);
  const closeButton = make("button", "mob-filter-dialog__close");
  closeButton.type = "button";
  closeButton.setAttribute("aria-label", "Закрыть фильтр");
  closeButton.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M18 6L6 18" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" /><path d="M6 6L18 18" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" /></svg>';
  header.append(closeButton);
  dialog.append(header);

  const content = make("div", "mob-filter-dialog__content");
  Object.entries(mobileFilterOptions).forEach(([type, options]) => {
    const group = make("div", "mob-filter-dialog__group");
    const title = make("div", "mob-filter-dialog__group-title", mobileGroupLabels[type]);
    title.id = page + "-mobile-" + type + "-title";
    group.setAttribute("role", "group");
    group.setAttribute("aria-labelledby", title.id);

    const list = make("div", "mob-filter-dialog__list");
    list.dataset.filterList = type;
    options.forEach((item) => list.append(makeOption(item, true, getOptionValue(item) === selected[type])));

    const more = make("button", "mob-filter-dialog__show-more");
    more.type = "button";
    more.dataset.expandList = type;
    more.setAttribute("aria-expanded", "false");
    more.innerHTML = '<span>Показать еще</span><svg class="mob-filter-dialog__show-more-icon" aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M6 9L12 15L18 9" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" /></svg>';
    group.append(title, list, more);
    content.append(group);
  });
  dialog.append(content);

  const backWrapper = make("div", "mob-filter-overlay__back-wrapper");
  const backButton = make("button", "mob-filter-overlay__back", "Назад");
  backButton.type = "button";
  backWrapper.append(backButton);
  overlay.append(dialog, backWrapper);
  root.replaceChildren(bar, overlay);

  const renderType = (type) => {
    const value = selected[type];
    const button = root.querySelector('.filter-dropdown__button[data-filter-type="' + type + '"]');
    const label = button?.querySelector("span");
    if (label) label.textContent = filterLabels[type] + (value ? " " + value : "");

    button?.nextElementSibling?.querySelectorAll(".filter-dropdown__option").forEach((option) => {
      const active = option.dataset.filterValue === (value || "Все");
      option.classList.toggle("is-selected", active);
      option.setAttribute("aria-selected", String(active));
    });

    root.querySelector('[data-filter-list="' + type + '"]')?.querySelectorAll(".mob-filter-dialog__option").forEach((option) => {
      const active = option.dataset.filterValue === value;
      option.classList.toggle("is-selected", active);
      option.setAttribute("aria-pressed", String(active));
    });
  };

  const cardsContainer = root.parentElement?.querySelector(".press-news__grid, .video-page__grid");
  const loadMoreButton = root.parentElement?.querySelector(".press-center__load-more");
  const emptyState = make("p", "press-center-filters__empty", "По выбранным параметрам ничего не найдено.");
  emptyState.setAttribute("aria-live", "polite");
  emptyState.hidden = true;
  cardsContainer?.after(emptyState);
  const getPageSize = () => {
    if (window.matchMedia("(max-width: 680px)").matches) return 3;
    if (window.matchMedia("(max-width: 1300px)").matches) return 4;
    return 6;
  };

  let currentPageSize = getPageSize();
  let visibleCount = currentPageSize;
  let isExpanded = false;

  const applyFilters = () => {
    if (!cardsContainer) return;

    const cards = [...cardsContainer.children].filter((card) =>
      card.matches(isNewsPage ? ".press-news__card" : ".video-page__card")
    );
    const matchingCards = cards.filter((card) =>
      Object.entries(selected).every(([type, value]) => {
        if (!value) return true;
        const attribute = type === "months" ? "month" : type === "years" ? "year" : type;
        return card.dataset[attribute] === value;
      })
    );
    const pageSize = getPageSize();

    matchingCards.forEach((card, index) => {
      const visible = isExpanded || index < visibleCount;
      card.style.display = visible ? (isNewsPage ? "flex" : "block") : "none";
    });
    cards.forEach((card) => {
      if (!matchingCards.includes(card)) card.style.display = "none";
    });

    emptyState.hidden = matchingCards.length > 0;
    if (loadMoreButton) {
      const isMobile = window.matchMedia("(max-width: 680px)").matches;
      loadMoreButton.hidden = isMobile
        ? matchingCards.length <= visibleCount
        : matchingCards.length <= pageSize;
      loadMoreButton.style.display = loadMoreButton.hidden ? "none" : "flex";
      loadMoreButton.setAttribute("aria-expanded", String(isExpanded));
      loadMoreButton.textContent = isExpanded ? "Скрыть" : "Показать еще";
    }
  };

  loadMoreButton?.addEventListener("click", () => {
    if (window.matchMedia("(max-width: 680px)").matches) {
      visibleCount += 3;
    } else {
      isExpanded = !isExpanded;
      if (!isExpanded) visibleCount = getPageSize();
    }
    applyFilters();
  });

  window.addEventListener("resize", () => {
    const nextPageSize = getPageSize();
    if (nextPageSize !== currentPageSize) {
      currentPageSize = nextPageSize;
      visibleCount = nextPageSize;
      isExpanded = false;
    }
    applyFilters();
  });

  const closeMenus = (except = null) => {
    root.querySelectorAll(".filter-dropdown__button[data-filter-type]").forEach((button) => {
      if (button === except) return;
      button.setAttribute("aria-expanded", "false");
      button.nextElementSibling.hidden = true;
    });
  };

  const updateShowMore = () => {
    root.querySelectorAll("[data-expand-list]").forEach((button) => {
      const list = root.querySelector('[data-filter-list="' + button.dataset.expandList + '"]');
      if (!list) return;
      button.hidden = button.getAttribute("aria-expanded") !== "true" && list.scrollHeight <= list.clientHeight;
    });
  };

  const openDialog = () => {
    previousFocus = document.activeElement;
    overlay.hidden = false;
    mobileButton.setAttribute("aria-expanded", "true");
    document.body.classList.add("mob-filter-open");
    updateShowMore();
    closeButton.focus();
  };

  const closeDialog = () => {
    overlay.hidden = true;
    mobileButton.setAttribute("aria-expanded", "false");
    document.body.classList.remove("mob-filter-open");
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  };

  root.addEventListener("click", (event) => {
    const dropdownButton = event.target.closest(".filter-dropdown__button[data-filter-type]");
    if (dropdownButton && root.contains(dropdownButton)) {
      const open = dropdownButton.getAttribute("aria-expanded") !== "true";
      closeMenus(dropdownButton);
      dropdownButton.setAttribute("aria-expanded", String(open));
      dropdownButton.nextElementSibling.hidden = !open;
      if (open) {
        const selectedOption = dropdownButton.nextElementSibling.querySelector('[role="option"][aria-selected="true"]');
        (selectedOption || dropdownButton.nextElementSibling).focus();
      }
      return;
    }

    const desktopOption = event.target.closest(".filter-dropdown__option");
    if (desktopOption && root.contains(desktopOption)) {
      const dropdownButton = desktopOption.closest(".filter-dropdown")?.querySelector(".filter-dropdown__button");
      const type = dropdownButton?.dataset.filterType;
      if (!type) return;
      const value = desktopOption.dataset.filterValue === "Все" ? "" : desktopOption.dataset.filterValue;
      selected[type] = selected[type] === value ? "" : value;
      isExpanded = false;
      visibleCount = getPageSize();
      renderType(type);
      applyFilters();
      closeMenus();
      dropdownButton.focus();
      return;
    }

    const mobileOption = event.target.closest(".mob-filter-dialog__option");
    if (mobileOption && root.contains(mobileOption)) {
      const type = mobileOption.closest("[data-filter-list]")?.dataset.filterList;
      if (!type) return;
      const value = mobileOption.dataset.filterValue || "";
      selected[type] = selected[type] === value ? "" : value;
      isExpanded = false;
      visibleCount = getPageSize();
      renderType(type);
      applyFilters();
      return;
    }

    const moreButton = event.target.closest("[data-expand-list]");
    if (moreButton && root.contains(moreButton)) {
      const list = root.querySelector('[data-filter-list="' + moreButton.dataset.expandList + '"]');
      const expanded = moreButton.getAttribute("aria-expanded") !== "true";
      moreButton.setAttribute("aria-expanded", String(expanded));
      list?.classList.toggle("is-expanded", expanded);
      const text = moreButton.querySelector("span");
      if (text) text.textContent = expanded ? "Скрыть" : "Показать еще";
      return;
    }

    if (!event.target.closest(".filter-dropdown")) closeMenus();
  });


  root.addEventListener("keydown", (event) => {
    const menu = event.target.closest('.filter-dropdown__menu[role="listbox"]');
    if (!menu || !root.contains(menu)) return;

    const options = [...menu.querySelectorAll('[role="option"]')];
    if (!options.length) return;

    const currentIndex = options.indexOf(event.target.closest('[role="option"]'));
    const selectedIndex = options.findIndex((option) => option.getAttribute("aria-selected") === "true");
    let nextIndex;

    switch (event.key) {
      case "ArrowDown":
        nextIndex = currentIndex < 0 ? Math.max(selectedIndex, 0) : Math.min(currentIndex + 1, options.length - 1);
        break;
      case "ArrowUp":
        nextIndex = currentIndex < 0 ? (selectedIndex < 0 ? options.length - 1 : selectedIndex) : Math.max(currentIndex - 1, 0);
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = options.length - 1;
        break;
      case "Enter":
      case " ":
        if (currentIndex >= 0) {
          event.preventDefault();
          options[currentIndex].click();
        }
        return;
      case "Escape": {
        event.preventDefault();
        const dropdownButton = menu.previousElementSibling;
        closeMenus();
        dropdownButton?.focus();
        return;
      }
      default:
        return;
    }

    event.preventDefault();
    options[nextIndex].focus();
  });

  root.parentElement?.addEventListener("click", (event) => {
    if (!root.contains(event.target)) closeMenus();
  });

  mobileButton.addEventListener("click", openDialog);
  closeButton.addEventListener("click", closeDialog);
  backButton.addEventListener("click", closeDialog);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeDialog();
  });

  window.matchMedia("(min-width: 681px)").addEventListener("change", (event) => {
    if (event.matches && !overlay.hidden) closeDialog();
  });

  overlay.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeDialog();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = [...dialog.querySelectorAll('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
      .filter((element) => element.getClientRects().length > 0);
    if (!focusable.length) return;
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

  Object.keys(selected).forEach(renderType);
  applyFilters();
}
