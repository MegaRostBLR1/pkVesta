function initCalculator() {
    const setAccordionItem = (btn, expanded) => {
    btn.setAttribute("aria-expanded", String(expanded));
    document.getElementById(btn.getAttribute("aria-controls"))?.classList.toggle("is-open", expanded);
  };

  document.querySelectorAll(".accordion__btn").forEach((btn) => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    const body = document.getElementById(btn.getAttribute("aria-controls"));
    if (!body) return;

    const group = btn.closest(".cards-accordion");

    setAccordionItem(btn, btn.getAttribute("aria-expanded") === "true");

    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") !== "true";

      if (expanded && group) {
        group.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((openBtn) => {
          if (openBtn !== btn) setAccordionItem(openBtn, false);
        });
      }

      setAccordionItem(btn, expanded);
    });
  });

  document.querySelectorAll(".cards-accordion").forEach((accordion) => {
    if (accordion.dataset.visualInitialized === "true") return;
    accordion.dataset.visualInitialized = "true";

    const deskVisual = accordion.querySelector(".cards-accordion__visual");
    const entries = Array.from(accordion.querySelectorAll(".cards-accordion__accordion-item"))
      .map((item) => ({
        item,
        btn: item.querySelector(".accordion__btn"),
        visual: item.querySelector(".accordion--tablet-visual"),
      }))
      .filter((entry) => entry.btn);

    entries.forEach((entry) => {
      if (!entry.visual) return;

      entry.placeholder = document.createComment("cards-accordion-visual");
      entry.visual.after(entry.placeholder);
    });

    const isOpen = (entry) => entry.btn.getAttribute("aria-expanded") === "true";
    const hasDeskLayout = () => Boolean(deskVisual) && getComputedStyle(deskVisual).display !== "none";

    entries.filter(isOpen).slice(1).forEach((entry) => setAccordionItem(entry.btn, false));

    let lastOpened = entries.find(isOpen) || entries[0] || null;
    let shown = null;

    const placeVisuals = () => {
      const target = hasDeskLayout() && lastOpened?.visual ? lastOpened : null;

      if (target === shown) return;

      if (shown) shown.placeholder.before(shown.visual);
      if (target) deskVisual.append(target.visual);
      shown = target;
    };

    const getTransitionTime = (element) => {
      const styles = getComputedStyle(element);
      const toMs = (value) => (parseFloat(value) || 0) * (value.trim().endsWith("ms") ? 1 : 1000);
      const durations = styles.transitionDuration.split(",").map(toMs);
      const delays = styles.transitionDelay.split(",").map(toMs);

      return Math.max(0, ...durations.map((duration, index) => duration + (delays[index % delays.length] || 0)));
    };

    let scrollTimer = 0;

    const scrollToItem = (entry) => {
      clearTimeout(scrollTimer);

      const animated = accordion.querySelectorAll(".accordion__body, .accordion__inner");
      const delay = Math.max(0, ...Array.from(animated, getTransitionTime));

      scrollTimer = setTimeout(() => {
        if (!entry.item.isConnected || !isOpen(entry)) return;

        entry.item.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        });
      }, delay + 50);
    };

    accordion.addEventListener("click", (event) => {
      const button = event.target.closest(".accordion__btn");
      const entry = entries.find(({ btn }) => btn === button);

      if (!entry || !isOpen(entry)) return;

      lastOpened = entry;

      if (hasDeskLayout()) {
        placeVisuals();
      } else if (deskVisual) {
        scrollToItem(entry);
      }
    });

    let resizeFrame = 0;

    const handleResize = () => {
      if (!accordion.isConnected) {
        window.removeEventListener("resize", handleResize);
        return;
      }

      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(placeVisuals);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    placeVisuals();
  });
  
    document.querySelectorAll(".calculator-features").forEach((features) => {
    if (features.dataset.tabsInitialized === "true") return;
    features.dataset.tabsInitialized = "true";

    const tabs = Array.from(features.querySelectorAll('.calculator-features__tabs [role="tab"]'));

    const activateTab = (selectedTab) => {
      tabs.forEach((tab) => {
        const active = tab === selectedTab;
        const panel = document.getElementById(tab.getAttribute("aria-controls"));

        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
        tab.classList.toggle("calculator-features__tabs--active", active);

        if (panel) panel.hidden = !active;
      });
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));

      tab.addEventListener("keydown", (event) => {
        const lastIndex = tabs.length - 1;
        const nextIndex = {
          ArrowRight: index === lastIndex ? 0 : index + 1,
          ArrowLeft: index === 0 ? lastIndex : index - 1,
          Home: 0,
          End: lastIndex,
        }[event.key];

        if (typeof nextIndex !== "number") return;

        event.preventDefault();
        activateTab(tabs[nextIndex]);
        tabs[nextIndex].focus();
      });
    });

    activateTab(tabs.find((tab) => tab.getAttribute("aria-selected") === "true") || tabs[0]);
  });
  
  // Крестик закрывает подсказку «Что включает демонстрация?»
  const tooltipDemo = document.querySelector('.tooltip-demo');
  const tooltipDemoClose = tooltipDemo?.querySelector('.tooltip-demo__close');

  if (tooltipDemoClose && tooltipDemo.dataset.initialized !== 'true') {
    tooltipDemo.dataset.initialized = 'true';

    tooltipDemoClose.addEventListener('click', () => {
      tooltipDemo.open = false;
    });
  }

  const comparison = document.querySelector('.comparison');
  const comparisonTable = comparison?.querySelector('.comparison__table');
  const comparisonHeader = comparisonTable?.querySelector('.comparison__nav .comparison__slider-wrapper');

  // Сравнение: слайдер колонок. Стрелки листают по одной колонке и ходят по кругу,
  // точки на телефоне показывают положение, на тач-экранах листается свайпом.
  // Колонки шапки и всех строк сдвигает одна переменная --comparison-shift у таблицы
  if (comparisonHeader && comparisonHeader.children.length && comparison.dataset.sliderInitialized !== 'true') {
    comparison.dataset.sliderInitialized = 'true';

    const columns = comparisonHeader.children;
    const arrows = comparison.querySelectorAll('.comparison__nav-arr');
    const prevArrows = comparison.querySelectorAll('.comparison__nav-arr--prev');
    const nextArrows = comparison.querySelectorAll('.comparison__nav-arr--next');
    const dotsWrapper = comparison.querySelector('.slider-controls__dots');
    let index = 0;

    // До какой колонки можно долистать: всего колонок минус те, что помещаются
    const getMaxIndex = () => {
      const visible = Math.round(comparisonHeader.getBoundingClientRect().width / columns[0].getBoundingClientRect().width);

      return Math.max(0, columns.length - Math.max(visible, 1));
    };

    const goTo = (newIndex) => {
      const maxIndex = getMaxIndex();
      const firstLeft = columns[0].getBoundingClientRect().left;
      // На последнем положении последняя колонка прижимается к правому краю
      const maxShift =
        columns[columns.length - 1].getBoundingClientRect().right - firstLeft - comparisonHeader.getBoundingClientRect().width;

      index = Math.min(Math.max(newIndex, 0), maxIndex);

      const shift = index === maxIndex ? Math.max(maxShift, 0) : columns[index].getBoundingClientRect().left - firstLeft;

      comparisonTable.style.setProperty('--comparison-shift', `${-shift}px`);
      arrows.forEach((arrow) => {
        arrow.disabled = maxIndex === 0;
      });

      // Точек столько, сколько положений у слайдера
      if (dotsWrapper && dotsWrapper.children.length !== maxIndex + 1) {
        dotsWrapper.innerHTML = '';

        for (let i = 0; i <= maxIndex; i++) {
          const dot = document.createElement('button');

          dot.className = 'slider-controls__dot';
          dot.type = 'button';
          dot.setAttribute('aria-label', `Слайд ${i + 1}`);
          dot.addEventListener('click', () => goTo(i));
          dotsWrapper.append(dot);
        }
      }

      Array.from(dotsWrapper?.children || []).forEach((dot, i) => {
        dot.classList.toggle('slider-controls__dot--active', i === index);

        if (i === index) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    };

    prevArrows.forEach((arrow) => {
      arrow.addEventListener('click', () => goTo(index > 0 ? index - 1 : getMaxIndex()));
    });

    nextArrows.forEach((arrow) => {
      arrow.addEventListener('click', () => goTo(index < getMaxIndex() ? index + 1 : 0));
    });

    // Свайп: листает, только если палец сдвинулся по горизонтали сильнее, чем по вертикали
    let touchStartX = 0;
    let touchStartY = 0;

    comparisonTable.addEventListener('touchstart', (event) => {
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    }, { passive: true });

    comparisonTable.addEventListener('touchend', (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;

      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
        goTo(deltaX < 0 ? index + 1 : index - 1);
      }
    }, { passive: true });

    window.addEventListener('resize', () => goTo(index));
    goTo(0);
  }

  // Сравнение: строка открывается и закрывается по клику на свой заголовок
  if (comparisonTable && comparisonTable.dataset.rowsInitialized !== 'true') {
    comparisonTable.dataset.rowsInitialized = 'true';

    comparisonTable.addEventListener('click', (event) => {
      const header = event.target.closest('.comparison__row-header');

      if (!header) {
        return;
      }

      const isOpen = header.closest('.comparison__row').classList.toggle('comparison__row--open');

      header.querySelector('.comparison__row-btn')?.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Сравнение: «Показать еще» показывает скрытые строки, повторное нажатие снова их прячет
  const comparisonMore = comparison?.querySelector('.comparison__btn');

  if (comparisonTable && comparisonMore && comparisonMore.dataset.initialized !== 'true') {
    comparisonMore.dataset.initialized = 'true';

    comparisonMore.addEventListener('click', () => {
      const isExpanded = comparisonTable.classList.toggle('is-expanded');

      comparisonMore.setAttribute('aria-expanded', String(isExpanded));
      comparisonMore.textContent = isExpanded ? 'Свернуть' : 'Показать еще';
    });
  }
}
