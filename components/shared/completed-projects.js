(function () {
  const COMPONENT_SELECTOR = ".completed-projects";
  const instances = new Map();
  let removalObserver = null;

  function ensureUniqueId(element, fallbackId) {
    const currentId = element.id.trim();

    if (currentId && document.getElementById(currentId) === element) {
      return currentId;
    }

    const preferredId = currentId || fallbackId;
    let uniqueId = preferredId;
    let suffix = 2;

    while (document.getElementById(uniqueId) && document.getElementById(uniqueId) !== element) {
      uniqueId = preferredId + "-" + suffix;
      suffix += 1;
    }

    element.id = uniqueId;
    return uniqueId;
  }

  function destroyInstance(section) {
    const destroy = instances.get(section);

    if (!destroy) {
      return;
    }

    instances.delete(section);
    destroy();
  }

  function cleanupDisconnectedInstances() {
    for (const section of instances.keys()) {
      if (!section.isConnected) {
        destroyInstance(section);
      }
    }

    if (instances.size === 0 && removalObserver) {
      removalObserver.disconnect();
      removalObserver = null;
    }
  }

  function handleDomChanges(mutations) {
    mutations.forEach((mutation) => {
      mutation.removedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) {
          return;
        }

        if (node.matches(COMPONENT_SELECTOR)) {
          destroyInstance(node);
        }

        node.querySelectorAll(COMPONENT_SELECTOR).forEach(destroyInstance);
      });
    });

    cleanupDisconnectedInstances();
  }

  function observeDomRemovals() {
    if (removalObserver || !document.documentElement || !("MutationObserver" in window)) {
      return;
    }

    removalObserver = new MutationObserver(handleDomChanges);
    removalObserver.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function initFeaturedProjectsSlider(section, signal) {
    const featuredCard = section.querySelector(".completed-projects__featured");
    const background = featuredCard?.querySelector(".project-card__background");
    const backgroundTrack = background?.querySelector(".project-card__background-track");
    const viewport = featuredCard?.querySelector(".project-card__featured-viewport");
    const track = viewport?.querySelector(".project-card__featured-track");
    const controls = featuredCard?.querySelector(".slider-controls");
    const pagination = controls?.querySelector(".slider-controls__pagination");
    const previousButton = controls?.querySelector(".slider-controls__arrow--prev");
    const nextButton = controls?.querySelector(".slider-controls__arrow--next");

    if (!background || !backgroundTrack || !viewport || !track || !pagination || !previousButton || !nextButton) return;

    const slides = Array.from(track.querySelectorAll(":scope > .project-card__featured-slide"));
    if (slides.length === 0) return;

    const viewportId = ensureUniqueId(viewport, "completed-projects__featured-viewport");
    const backgroundSlides = slides.map((slide) => {
      const backgroundSlide = document.createElement("div");
      const backgroundImage = slide.dataset.background;
      backgroundSlide.className = "project-card__background-slide";
      backgroundSlide.setAttribute("aria-hidden", "true");
      if (backgroundImage) backgroundSlide.style.backgroundImage = 'url("' + backgroundImage + '")';
      return backgroundSlide;
    });
    backgroundTrack.replaceChildren(...backgroundSlides);

    let activeIndex = 0;
    const paginationDots = slides.map((slide, index) => {
      const dot = document.createElement("button");
      dot.className = "slider-controls__dot";
      dot.type = "button";
      dot.setAttribute("aria-label", "Показать проект " + (index + 1) + ": " + slide.getAttribute("aria-label"));
      dot.setAttribute("aria-controls", viewportId);
      dot.addEventListener("click", () => setActiveIndex(index), { signal });
      return dot;
    });
    pagination.replaceChildren(...paginationDots);
    previousButton.setAttribute("aria-controls", viewportId);
    nextButton.setAttribute("aria-controls", viewportId);

    const updateSlider = () => {
      if (!section.isConnected || signal.aborted) return;
      const offset = activeIndex * viewport.clientWidth;
      const backgroundOffset = activeIndex * background.clientWidth;
      track.style.transform = "translate3d(-" + offset + "px, 0, 0)";
      backgroundTrack.style.transform = "translate3d(-" + backgroundOffset + "px, 0, 0)";
      previousButton.disabled = activeIndex === 0;
      nextButton.disabled = activeIndex === slides.length - 1;

      const focusedSlideIndex = slides.findIndex((slide) => slide.contains(document.activeElement));
      if (focusedSlideIndex !== -1 && focusedSlideIndex !== activeIndex) {
        const focusTarget = activeIndex > focusedSlideIndex ? nextButton : previousButton;
        (focusTarget.disabled ? (focusTarget === nextButton ? previousButton : nextButton) : focusTarget)
          .focus({ preventScroll: true });
      }
      slides.forEach((slide, index) => {
        const isActive = index === activeIndex;
        slide.setAttribute("aria-hidden", String(!isActive));
        slide.inert = !isActive;
      });
      paginationDots.forEach((dot, index) => {
        const isActive = index === activeIndex;
        dot.classList.toggle("slider-controls__dot--active", isActive);
        if (isActive) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
      pagination.setAttribute("aria-label", "Проекты. Активный слайд " + (activeIndex + 1) + " из " + slides.length);
    };
    const setActiveIndex = (index) => {
      activeIndex = Math.min(Math.max(index, 0), slides.length - 1);
      updateSlider();
    };

    let touchStartX = null;
    previousButton.addEventListener("click", () => setActiveIndex(activeIndex - 1), { signal });
    nextButton.addEventListener("click", () => setActiveIndex(activeIndex + 1), { signal });
    viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" || event.isPrimary === false) return;
      touchStartX = event.clientX;
    }, { signal, passive: true });
    viewport.addEventListener("pointerup", (event) => {
      if (touchStartX === null) return;
      const swipeDistance = touchStartX - event.clientX;
      touchStartX = null;
      if (Math.abs(swipeDistance) >= 50) setActiveIndex(activeIndex + (swipeDistance > 0 ? 1 : -1));
    }, { signal, passive: true });
    viewport.addEventListener("pointercancel", () => { touchStartX = null; }, { signal });
    viewport.addEventListener("keydown", (event) => {
      if (event.target !== viewport) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
      }
    }, { signal });

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(updateSlider);
      resizeObserver.observe(viewport);
      resizeObserver.observe(background);
      signal.addEventListener("abort", () => resizeObserver.disconnect(), { once: true });
    } else {
      window.addEventListener("resize", updateSlider, { passive: true, signal });
    }
    document.fonts?.ready.then(() => { if (!signal.aborted) updateSlider(); });
    updateSlider();
  }

  function initCompletedProjectsInstance(section) {
    if (instances.has(section)) {
      return;
    }

    const viewport = section.querySelector(".completed-projects__cards-viewport");
    const track = viewport?.querySelector(".completed-projects__cards");
    const controls = section.querySelector(".slider-controls--dark");
    const pagination = controls?.querySelector(".slider-controls__pagination");
    const previousButton = controls?.querySelector(".slider-controls__arrow--prev");
    const nextButton = controls?.querySelector(".slider-controls__arrow--next");

    if (!viewport || !track || !pagination || !previousButton || !nextButton) {
      return;
    }

    const cards = Array.from(track.querySelectorAll(":scope > .project-card--compact"));

    if (cards.length === 0) {
      return;
    }

    const title = section.querySelector(".completed-projects__title");

    if (title) {
      section.setAttribute("aria-labelledby", ensureUniqueId(title, "completed-projects__title"));
    }

    const viewportId = ensureUniqueId(viewport, "completed-projects__cards-viewport");
    const controller = new AbortController();
    const signal = controller.signal;

    initFeaturedProjectsSlider(section, signal);

    let cardsPerPage = 0;
    let activePage = 0;
    let paginationDots = [];
    let touchStartX = null;

    const getCardsPerPage = () => {
      const value = window
        .getComputedStyle(track)
        .getPropertyValue("--completed-projects-visible-cards")
        .trim();
      const parsedValue = Number.parseInt(value, 10);

      return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : 1;
    };

    const setActivePage = (page) => {
      activePage = page;
      updateSlider();
    };

    const renderPagination = (pageCount) => {
      paginationDots = Array.from({ length: pageCount }, (_, index) => {
        const dot = document.createElement("button");

        dot.className = "slider-controls__dot";
        dot.type = "button";
        dot.setAttribute("aria-label", "Показать группу проектов " + (index + 1) + " из " + pageCount);
        dot.setAttribute("aria-controls", viewportId);
        dot.addEventListener("click", () => setActivePage(index), { signal });

        return dot;
      });

      pagination.replaceChildren(...paginationDots);
    };

    const updateCardsAccessibility = () => {
      const viewportRect = viewport.getBoundingClientRect();
      const hasViewportSize = viewportRect.width > 0 && viewportRect.height > 0;
      const visibleStates = cards.map((card, index) => {
        if (!hasViewportSize) return index >= activePage * cardsPerPage && index < (activePage + 1) * cardsPerPage;
        const cardRect = card.getBoundingClientRect();
        return cardRect.right > viewportRect.left && cardRect.left < viewportRect.right
          && cardRect.bottom > viewportRect.top && cardRect.top < viewportRect.bottom;
      });
      const focusedHiddenCard = cards.findIndex((card, index) =>
        !visibleStates[index] && card.contains(document.activeElement)
      );
      if (focusedHiddenCard !== -1) {
        const focusTarget = [nextButton, previousButton, ...paginationDots, viewport]
          .find((element) => element && !element.disabled && element.getClientRects().length > 0);
        focusTarget?.focus({ preventScroll: true });
      }
      cards.forEach((card, index) => {
        const isHidden = !visibleStates[index];
        card.inert = isHidden;
        card.setAttribute("aria-hidden", String(isHidden));
      });
    };

    const updateSlider = () => {
      if (!section.isConnected || signal.aborted) {
        return;
      }

      const nextCardsPerPage = getCardsPerPage();
      const currentFirstCardIndex = activePage * cardsPerPage;

      if (nextCardsPerPage !== cardsPerPage) {
        cardsPerPage = nextCardsPerPage;
        activePage = Math.floor(currentFirstCardIndex / cardsPerPage);
      }

      const pageCount = Math.max(1, Math.ceil(cards.length / cardsPerPage));
      activePage = Math.min(Math.max(activePage, 0), pageCount - 1);

      if (paginationDots.length !== pageCount) {
        renderPagination(pageCount);
      }

      const firstVisibleCard = cards[activePage * cardsPerPage];

      if (!firstVisibleCard) {
        return;
      }

      const trackOffset = firstVisibleCard.getBoundingClientRect().left -
        track.getBoundingClientRect().left;

      track.style.transform = "translate3d(" + (-trackOffset) + "px, 0, 0)";
      previousButton.disabled = activePage === 0;
      nextButton.disabled = activePage === pageCount - 1;

      paginationDots.forEach((dot, index) => {
        const isActive = index === activePage;

        dot.classList.toggle("slider-controls__dot--active", isActive);

        if (isActive) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });

      pagination.setAttribute("aria-label", "Группа " + (activePage + 1) + " из " + pageCount);
      updateCardsAccessibility();
    };

    previousButton.setAttribute("aria-controls", viewportId);
    nextButton.setAttribute("aria-controls", viewportId);

    previousButton.addEventListener("click", () => setActivePage(activePage - 1), { signal });
    nextButton.addEventListener("click", () => setActivePage(activePage + 1), { signal });

    viewport.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" || event.isPrimary === false) {
        return;
      }

      touchStartX = event.clientX;
    }, { signal, passive: true });

    viewport.addEventListener("pointerup", (event) => {
      if (touchStartX === null) {
        return;
      }

      const swipeDistance = touchStartX - event.clientX;
      touchStartX = null;

      if (Math.abs(swipeDistance) >= 50) {
        setActivePage(activePage + (swipeDistance > 0 ? 1 : -1));
      }
    }, { signal, passive: true });

    viewport.addEventListener("pointercancel", () => {
      touchStartX = null;
    }, { signal });

    viewport.addEventListener("keydown", (event) => {
      if (event.target !== viewport) {
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        setActivePage(activePage + (event.key === "ArrowRight" ? 1 : -1));
      }
    }, { signal });

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(updateSlider);
      resizeObserver.observe(viewport);
      signal.addEventListener("abort", () => resizeObserver.disconnect(), { once: true });
    } else {
      window.addEventListener("resize", updateSlider, { passive: true, signal });
    }

    document.fonts?.ready.then(() => {
      if (!signal.aborted) {
        updateSlider();
      }
    });

    instances.set(section, () => {
      controller.abort();
      section.removeAttribute("data-completed-projects-initialized");
    });
    section.dataset.completedProjectsInitialized = "true";

    updateSlider();
  }

  function initCompletedProjects(root) {
    const scope = root || document;

    cleanupDisconnectedInstances();
    observeDomRemovals();

    const sections = [];

    if (scope instanceof Element && scope.matches(COMPONENT_SELECTOR)) {
      sections.push(scope);
    }

    if (typeof scope.querySelectorAll === "function") {
      sections.push(...scope.querySelectorAll(COMPONENT_SELECTOR));
    }

    sections.forEach(initCompletedProjectsInstance);
    observeDomRemovals();

    return sections.length;
  }

  window.initCompletedProjects = initCompletedProjects;
})();