(() => {
  "use strict";

  const ROOT_SELECTOR = ".js-comparison";
  const DIFFERENCES_SELECTOR = ".js-comparison-differences";
  const SWIPE_DISTANCE = 40;
  const initializedRoots = new WeakSet();

  function collectRoots(scope) {
    const roots = new Set();

    if (scope.matches?.(ROOT_SELECTOR)) {
      roots.add(scope);
    }

    scope.querySelectorAll(ROOT_SELECTOR).forEach((root) => roots.add(root));

    return roots;
  }

  function initSlider(root, table) {
    const header = table.querySelector(".comparison__nav .comparison__slider-wrapper");
    const columns = header ? Array.from(header.children) : [];

    if (!columns.length) {
      return;
    }

    const arrows = root.querySelectorAll(".comparison__nav-arr");
    const dotsWrapper = root.querySelector(".slider-controls__dots");
    let index = 0;

    const getMaxIndex = () => {
      const columnWidth = columns[0].getBoundingClientRect().width;
      const visible = columnWidth ? Math.round(header.getBoundingClientRect().width / columnWidth) : columns.length;

      return Math.max(0, columns.length - Math.max(visible, 1));
    };

    const renderDots = (count) => {
      if (!dotsWrapper || dotsWrapper.children.length === count) {
        return;
      }

      dotsWrapper.replaceChildren(
        ...Array.from({ length: count }, (_, dotIndex) => {
          const dot = document.createElement("button");

          dot.className = "slider-controls__dot";
          dot.type = "button";
          dot.setAttribute("aria-label", `Слайд ${dotIndex + 1}`);
          dot.addEventListener("click", () => goTo(dotIndex));

          return dot;
        })
      );
    };

    const goTo = (newIndex) => {
      const headerWidth = header.getBoundingClientRect().width;

      if (!headerWidth || !columns[0].getBoundingClientRect().width) {
        return;
      }

      const maxIndex = getMaxIndex();
      const firstLeft = columns[0].getBoundingClientRect().left;
      const maxShift = columns[columns.length - 1].getBoundingClientRect().right - firstLeft - headerWidth;

      index = Math.min(Math.max(newIndex, 0), maxIndex);

      const shift = index === maxIndex ? Math.max(maxShift, 0) : columns[index].getBoundingClientRect().left - firstLeft;

      table.style.setProperty("--comparison-shift", `${-shift}px`);

      arrows.forEach((arrow) => {
        arrow.disabled = maxIndex === 0;
      });

      renderDots(maxIndex + 1);

      Array.from(dotsWrapper?.children || []).forEach((dot, dotIndex) => {
        const isActive = dotIndex === index;

        dot.classList.toggle("slider-controls__dot--active", isActive);

        if (isActive) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    };

    root.querySelectorAll(".comparison__nav-arr--prev").forEach((arrow) => {
      arrow.addEventListener("click", () => goTo(index > 0 ? index - 1 : getMaxIndex()));
    });

    root.querySelectorAll(".comparison__nav-arr--next").forEach((arrow) => {
      arrow.addEventListener("click", () => goTo(index < getMaxIndex() ? index + 1 : 0));
    });

    let touchStartX = 0;
    let touchStartY = 0;

    table.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      },
      { passive: true }
    );

    table.addEventListener(
      "touchend",
      (event) => {
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        const deltaY = event.changedTouches[0].clientY - touchStartY;

        if (Math.abs(deltaX) > SWIPE_DISTANCE && Math.abs(deltaX) > Math.abs(deltaY)) {
          goTo(deltaX < 0 ? index + 1 : index - 1);
        }
      },
      { passive: true }
    );

    const resizeObserver = new ResizeObserver(() => {
      if (!table.isConnected) {
        resizeObserver.disconnect();
        return;
      }

      goTo(index);
    });

    resizeObserver.observe(header);
    goTo(0);
  }

  function initRows(table) {
    table.addEventListener("click", (event) => {
      const header = event.target.closest(".comparison__row-header");

      if (!header || !table.contains(header)) {
        return;
      }

      const isOpen = header.closest(".comparison__row").classList.toggle("comparison__row--open");

      header.querySelector(".comparison__row-btn")?.setAttribute("aria-expanded", String(isOpen));
    });
  }

  function initMore(root, table) {
    const button = root.querySelector(".comparison__btn");

    if (!button) {
      return;
    }

    button.addEventListener("click", () => {
      const isExpanded = table.classList.toggle("is-expanded");

      button.setAttribute("aria-expanded", String(isExpanded));
      button.textContent = isExpanded ? "Свернуть" : "Показать еще";
    });
  }

  function getValueKey(value) {
    const dots = Array.from(value.querySelectorAll(".dot"), (dot) => dot.className).join(" ");

    return `${dots}|${value.textContent.replace(/\s+/g, " ").trim()}`;
  }

  function initDifferences(root, table) {
    const toggle = root.querySelector(DIFFERENCES_SELECTOR);

    if (!toggle) {
      return;
    }

    table.querySelectorAll(".comparison__row").forEach((row) => {
      const lines = Array.from(row.querySelectorAll(".comparison__row-content"));
      const sameLines = lines.filter((line) => {
        const keys = Array.from(line.querySelectorAll(".row-content__value"), getValueKey);
        const isSame = keys.length > 1 && keys.every((key) => key === keys[0]);

        line.classList.toggle("comparison__row-content--same", isSame);

        return isSame;
      });

      row.classList.toggle("comparison__row--same", lines.length > 0 && sameLines.length === lines.length);
    });

    const update = () => {
      table.classList.toggle("comparison__table--differences", toggle.checked);
    };

    toggle.addEventListener("change", update);
    update();
  }

  function initializeInstance(root) {
    const table = root.querySelector(".comparison__table");

    if (!table || initializedRoots.has(root)) {
      return;
    }

    initializedRoots.add(root);
    initSlider(root, table);
    initRows(table);
    initMore(root, table);
    initDifferences(root, table);
  }

  function initComparison(scope = document) {
    if (!scope?.querySelectorAll) {
      return;
    }

    collectRoots(scope).forEach(initializeInstance);
  }

  window.initComparison = initComparison;
})();
