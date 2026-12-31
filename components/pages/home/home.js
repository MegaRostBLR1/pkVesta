const HOME_HERO_SLIDES = [
  "./static/images/home/featured.png",
  "./static/images/home/home-about.png",
  "./static/images/home/home-lstk.png",
  "./static/images/home/home-advantages-factory.png",
];

function initHomeHeroSlider(hero) {
  const background = hero.querySelector(".home-hero__background");
  const controls = hero.querySelector(".slider-controls");
  const pagination = controls?.querySelector(".slider-controls__pagination");
  const previousButton = controls?.querySelector(".slider-controls__arrow--prev");
  const nextButton = controls?.querySelector(".slider-controls__arrow--next");

  if (!background || !pagination || !previousButton || !nextButton || controls.dataset.initialized === "true") {
    return;
  }

  controls.dataset.initialized = "true";

  let activeIndex = 0;
  let isTransitioning = false;
  let activeSlide = document.createElement("div");

  activeSlide.className = "home-hero__slide";
  activeSlide.style.backgroundImage = `url("${HOME_HERO_SLIDES[0]}")`;
  background.replaceChildren(activeSlide);

  // Изображения загружаются по запросу и кешируются.
  const imageCache = new Map();

  const loadImage = (src) => {
    if (!imageCache.has(src)) {
      const imagePromise = new Promise((resolve) => {
        const image = new Image();

        image.addEventListener("load", () => resolve(true), { once: true });
        image.addEventListener("error", () => resolve(false), { once: true });

        image.src = src;
      });

      imageCache.set(src, imagePromise);
    }

    return imageCache.get(src);
  };

  const dots = HOME_HERO_SLIDES.map((_, index) => {
    const dot = document.createElement("button");

    dot.className = "slider-controls__dot";
    dot.type = "button";
    dot.setAttribute("aria-label", `Показать слайд ${index + 1}`);
    dot.addEventListener("click", () => {
      const forwardDistance = (index - activeIndex + HOME_HERO_SLIDES.length) % HOME_HERO_SLIDES.length;
      const backwardDistance = (activeIndex - index + HOME_HERO_SLIDES.length) % HOME_HERO_SLIDES.length;
      const direction = forwardDistance <= backwardDistance ? 1 : -1;

      setActiveSlide(index, direction);
    });

    return dot;
  });

  pagination.replaceChildren(...dots);

  const updatePagination = () => {
    dots.forEach((dot, index) => {
      const isActive = index === activeIndex;

      dot.classList.toggle("slider-controls__dot--active", isActive);
      dot.disabled = isTransitioning;

      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    pagination.setAttribute("aria-label", `Слайд ${activeIndex + 1} из ${HOME_HERO_SLIDES.length}`);
  };

  const updateControls = () => {
    previousButton.disabled = isTransitioning;
    nextButton.disabled = isTransitioning;
    updatePagination();
  };

  async function setActiveSlide(index, direction) {
    const nextIndex = (index + HOME_HERO_SLIDES.length) % HOME_HERO_SLIDES.length;

    if (nextIndex === activeIndex || isTransitioning) {
      return;
    }

    isTransitioning = true;
    updateControls();

    try {
      const isLoaded = await loadImage(HOME_HERO_SLIDES[nextIndex]);

      if (!isLoaded) {
        return;
      }

      const nextSlide = document.createElement("div");
      nextSlide.className = "home-hero__slide";
      nextSlide.style.backgroundImage = `url("${HOME_HERO_SLIDES[nextIndex]}")`;
      background.append(nextSlide);

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion) {
        activeSlide.remove();
        activeSlide = nextSlide;
      } else {
        const slideDirection = direction ?? (nextIndex > activeIndex ? 1 : -1);
        const outgoingAnimation = activeSlide.animate(
          [{ transform: "translateX(0)" }, { transform: `translateX(${slideDirection * -100}%)` }],
          { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        const incomingAnimation = nextSlide.animate(
          [{ transform: `translateX(${slideDirection * 100}%)` }, { transform: "translateX(0)" }],
          { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );

        try {
          await Promise.all([outgoingAnimation.finished, incomingAnimation.finished]);
        } catch {
          // При прерывании анимации оставляем актуальный слайд видимым.
        }

        activeSlide.remove();
        nextSlide.style.transform = "none";
        activeSlide = nextSlide;
      }

      activeIndex = nextIndex;
    } finally {
      isTransitioning = false;
      updateControls();
    }
  }

  previousButton.addEventListener("click", () => {
    setActiveSlide(activeIndex - 1, -1);
  });

  nextButton.addEventListener("click", () => {
    setActiveSlide(activeIndex + 1, 1);
  });

  updateControls();
}

function initHomeNewsSlider(signal) {
  const section = document.querySelector(".home-news");
  const viewport = section?.querySelector(".home-news__viewport");
  const track = viewport?.querySelector(".home-news__grid");
  const controls = section?.querySelector(".slider-controls");
  const pagination = controls?.querySelector(".slider-controls__pagination");
  const previousButton = controls?.querySelector(".slider-controls__arrow--prev");
  const nextButton = controls?.querySelector(".slider-controls__arrow--next");

  if (!viewport || !track || !pagination || !previousButton || !nextButton || track.dataset.initialized === "true") {
    return;
  }

  const cards = Array.from(track.querySelectorAll(":scope > .home-news__card"));

  if (cards.length < 2) {
    return;
  }

  track.dataset.initialized = "true";

  let activeIndex = 0;
  let paginationDots = [];

  const getVisibleCards = () => {
    const value = window.getComputedStyle(viewport).getPropertyValue("--home-news-visible-cards").trim();
    const parsedValue = Number.parseInt(value, 10);

    return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : 1;
  };

  const updateCardsAccessibility = () => {
    const viewportRect = viewport.getBoundingClientRect();
    const hasViewportSize = viewportRect.width > 0 && viewportRect.height > 0;
    const visibleStates = cards.map((card, index) => {
      if (!hasViewportSize) return index >= activeIndex && index < activeIndex + getVisibleCards();
      const cardRect = card.getBoundingClientRect();
      return cardRect.right > viewportRect.left && cardRect.left < viewportRect.right
        && cardRect.bottom > viewportRect.top && cardRect.top < viewportRect.bottom;
    });
    const focusedHiddenCard = cards.findIndex((card, index) =>
      !visibleStates[index] && card.contains(document.activeElement)
    );
    if (focusedHiddenCard !== -1) {
      const focusTarget = [nextButton, previousButton, ...paginationDots]
        .find((element) => element && !element.disabled && element.getClientRects().length > 0);
      focusTarget?.focus({ preventScroll: true });
    }
    cards.forEach((card, index) => {
      const isHidden = !visibleStates[index];
      card.inert = isHidden;
      card.setAttribute("aria-hidden", String(isHidden));
    });
  };

  const renderPagination = (dotCount) => {
    paginationDots = Array.from({ length: dotCount }, (_, index) => {
      const dot = document.createElement("button");

      dot.className = "slider-controls__dot";
      dot.type = "button";
      dot.setAttribute("aria-label", "Показать новости начиная с карточки " + (index + 1));
      dot.setAttribute("aria-controls", viewport.id);
      dot.addEventListener("click", () => setActiveIndex(index), { signal });

      return dot;
    });

    pagination.replaceChildren(...paginationDots);
  };

  const updateSlider = () => {
    if (!section.isConnected) {
      return;
    }

    const visibleCards = getVisibleCards();
    const lastIndex = Math.max(0, cards.length - visibleCards);
    const dotCount = lastIndex + 1;

    activeIndex = Math.min(Math.max(activeIndex, 0), lastIndex);

    if (paginationDots.length !== dotCount) {
      renderPagination(dotCount);
    }

    const activeCard = cards[activeIndex];
    const trackOffset = activeCard.offsetLeft - cards[0].offsetLeft;

    track.style.transform = "translate3d(-" + trackOffset + "px, 0, 0)";
    previousButton.disabled = activeIndex === 0;
    nextButton.disabled = activeIndex === lastIndex;

    paginationDots.forEach((dot, index) => {
      const isActive = index === activeIndex;

      dot.classList.toggle("slider-controls__dot--active", isActive);

      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    pagination.setAttribute("aria-label", "Новости. Активная карточка " + (activeIndex + 1) + " из " + cards.length);
    updateCardsAccessibility();
  };

  const setActiveIndex = (index) => {
    activeIndex = index;
    updateSlider();
  };

  let activeTouchId = null;
  let touchStartX = 0;
  let touchStartY = 0;
  let touchCurrentX = 0;
  let touchCurrentY = 0;
  let touchStartOffset = 0;
  let touchStartLink = null;
  let gestureAxis = null;
  let suppressClickTarget = null;
  let suppressClickTimeout = null;

  const resetTouch = () => {
    activeTouchId = null;
    touchStartLink = null;
    gestureAxis = null;
  };

  const getTrackedTouch = (touchList) => {
    return Array.from(touchList).find((touch) => touch.identifier === activeTouchId);
  };

  const getMaxIndex = () => Math.max(0, cards.length - getVisibleCards());

  const renderDragPosition = (deltaX) => {
    const maxOffset = cards[getMaxIndex()].offsetLeft - cards[0].offsetLeft;
    let translateX = -touchStartOffset + deltaX;

    if (translateX > 0) {
      translateX *= 0.25;
    } else if (translateX < -maxOffset) {
      translateX = -maxOffset + (translateX + maxOffset) * 0.25;
    }

    track.style.transform = "translate3d(" + translateX + "px, 0, 0)";
  };

  const finishTouch = (event) => {
    if (activeTouchId === null) {
      return;
    }

    const touch = event ? getTrackedTouch(event.changedTouches) : null;

    if (event && !touch) {
      return;
    }

    if (touch) {
      touchCurrentX = touch.clientX;
      touchCurrentY = touch.clientY;
    }

    const deltaX = touchCurrentX - touchStartX;
    const deltaY = touchCurrentY - touchStartY;
    const wasHorizontalDrag = gestureAxis === "horizontal";
    const swipeThreshold = Math.max(48, viewport.clientWidth * 0.18);
    const direction = deltaX < 0 ? 1 : -1;
    const nextIndex = activeIndex + direction;

    track.classList.remove("is-dragging");

    if (wasHorizontalDrag) {
      if (touchStartLink && Math.abs(deltaX) > 8) {
        suppressClickTarget = touchStartLink;
        window.clearTimeout(suppressClickTimeout);
        suppressClickTimeout = window.setTimeout(() => {
          suppressClickTarget = null;
        }, 500);
      }

      if (Math.abs(deltaX) >= swipeThreshold && nextIndex >= 0 && nextIndex <= getMaxIndex()) {
        setActiveIndex(nextIndex);
      } else {
        updateSlider();
      }
    }

    resetTouch();
  };

  viewport.addEventListener("touchstart", (event) => {
    if (activeTouchId !== null || event.touches.length !== 1) {
      track.classList.remove("is-dragging");
      resetTouch();
      updateSlider();
      return;
    }

    const target = event.target instanceof Element ? event.target : event.target.parentElement;

    if (!target || target.closest("button, input, select, textarea, [contenteditable='true'], [role='button']")) {
      return;
    }

    const touch = event.changedTouches[0];

    activeTouchId = touch.identifier;
    touchStartX = touch.clientX;
    touchStartY = touch.clientY;
    touchCurrentX = touch.clientX;
    touchCurrentY = touch.clientY;
    touchStartOffset = cards[activeIndex].offsetLeft - cards[0].offsetLeft;
    touchStartLink = target.closest("a");
    gestureAxis = null;
  }, { passive: true, signal });

  document.addEventListener("touchmove", (event) => {
    if (activeTouchId === null) {
      return;
    }

    const touch = getTrackedTouch(event.changedTouches);

    if (!touch) {
      return;
    }

    touchCurrentX = touch.clientX;
    touchCurrentY = touch.clientY;

    const deltaX = touchCurrentX - touchStartX;
    const deltaY = touchCurrentY - touchStartY;

    if (!gestureAxis && (Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8)) {
      if (Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
        gestureAxis = "horizontal";
        track.classList.add("is-dragging");
      } else if (Math.abs(deltaY) > Math.abs(deltaX) * 1.2) {
        gestureAxis = "vertical";
      }
    }

    if (gestureAxis !== "horizontal") {
      return;
    }

    if (event.cancelable) {
      event.preventDefault();
    }

    renderDragPosition(deltaX);
  }, { passive: false, signal });

  document.addEventListener("touchend", finishTouch, { passive: true, signal });

  document.addEventListener("touchcancel", () => {
    if (gestureAxis === "horizontal") {
      track.classList.remove("is-dragging");
      updateSlider();
    }

    resetTouch();
  }, { passive: true, signal });

  viewport.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;

    if (!suppressClickTarget || target?.closest("a") !== suppressClickTarget) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    suppressClickTarget = null;
    window.clearTimeout(suppressClickTimeout);
  }, { capture: true, signal });

  signal?.addEventListener("abort", () => {
    window.clearTimeout(suppressClickTimeout);
  }, { once: true });

  previousButton.setAttribute("aria-controls", viewport.id);
  nextButton.setAttribute("aria-controls", viewport.id);

  previousButton.addEventListener("click", () => setActiveIndex(activeIndex - 1), { signal });
  nextButton.addEventListener("click", () => setActiveIndex(activeIndex + 1), { signal });

  if ("ResizeObserver" in window) {
    const newsResizeObserver = new ResizeObserver(updateSlider);
    newsResizeObserver.observe(viewport);
    signal?.addEventListener("abort", () => newsResizeObserver.disconnect(), { once: true });
  } else {
    window.addEventListener("resize", updateSlider, { passive: true, signal });
  }

  document.fonts?.ready.then(() => {
    if (!signal?.aborted) updateSlider();
  });

  updateSlider();
}

function initCompletedProjectsSlider(signal) {
  const section = document.querySelector(".completed-projects");
  const featuredCard = section?.querySelector(".completed-projects__featured");
  const background = featuredCard?.querySelector(".project-card__background");
  const backgroundTrack = background?.querySelector(".project-card__background-track");
  const viewport = featuredCard?.querySelector(".project-card__featured-viewport");
  const track = viewport?.querySelector(".project-card__featured-track");
  const controls = featuredCard?.querySelector(".slider-controls");
  const pagination = controls?.querySelector(".slider-controls__pagination");
  const previousButton = controls?.querySelector(".slider-controls__arrow--prev");
  const nextButton = controls?.querySelector(".slider-controls__arrow--next");

  if (!section || !background || !backgroundTrack || !viewport || !track || !pagination || !previousButton || !nextButton || track.dataset.initialized === "true") {
    return;
  }

  const slides = Array.from(track.querySelectorAll(":scope > .project-card__featured-slide"));

  if (slides.length === 0) {
    return;
  }

  const backgroundSlides = slides.map((slide) => {
    const backgroundSlide = document.createElement("div");
    const backgroundImage = slide.dataset.background;

    backgroundSlide.className = "project-card__background-slide";
    backgroundSlide.setAttribute("aria-hidden", "true");

    if (backgroundImage) {
      backgroundSlide.style.backgroundImage = 'url("' + backgroundImage + '")';
    }

    return backgroundSlide;
  });

  backgroundTrack.replaceChildren(...backgroundSlides);
  track.dataset.initialized = "true";

  if (!viewport.id) {
    viewport.id = "completed-projects__featured-viewport";
  }

  let activeIndex = 0;
  const paginationDots = slides.map((slide, index) => {
    const dot = document.createElement("button");

    dot.className = "slider-controls__dot";
    dot.type = "button";
    dot.setAttribute("aria-label", "Показать проект " + (index + 1) + ": " + slide.getAttribute("aria-label"));
    dot.setAttribute("aria-controls", viewport.id);
    dot.addEventListener("click", () => setActiveIndex(index), { signal });

    return dot;
  });

  pagination.replaceChildren(...paginationDots);
  previousButton.setAttribute("aria-controls", viewport.id);
  nextButton.setAttribute("aria-controls", viewport.id);

  const updateSlider = () => {
    if (!section.isConnected) {
      return;
    }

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

      if (isActive) {
        dot.setAttribute("aria-current", "true");
      } else {
        dot.removeAttribute("aria-current");
      }
    });

    pagination.setAttribute("aria-label", "Проекты. Активный слайд " + (activeIndex + 1) + " из " + slides.length);
  };

  const setActiveIndex = (index) => {
    activeIndex = Math.min(Math.max(index, 0), slides.length - 1);
    updateSlider();
  };

  previousButton.addEventListener("click", () => setActiveIndex(activeIndex - 1), { signal });
  nextButton.addEventListener("click", () => setActiveIndex(activeIndex + 1), { signal });

  if ("ResizeObserver" in window) {
    const resizeObserver = new ResizeObserver(updateSlider);
    resizeObserver.observe(viewport);
    resizeObserver.observe(background);
    signal?.addEventListener("abort", () => resizeObserver.disconnect(), { once: true });
  } else {
    window.addEventListener("resize", updateSlider, { passive: true, signal });
  }

  updateSlider();
}

function initHomeIndustries(signal) {
  const section = document.querySelector(".home-industries");
  const tabList = section?.querySelector('[role="tablist"]');
  const tabs = Array.from(tabList?.querySelectorAll('[role="tab"]') ?? []);
  const panels = Array.from(section?.querySelectorAll('[role="tabpanel"]') ?? []);

  if (!section || tabs.length === 0 || tabs.length !== panels.length || tabList.dataset.initialized === "true") {
    return;
  }

  const panelById = new Map(panels.map((panel) => [panel.id, panel]));
  const tabPanels = tabs.map((tab) => panelById.get(tab.getAttribute("aria-controls")));

  if (tabPanels.some((panel) => !panel)) {
    return;
  }

  tabList.dataset.initialized = "true";

  const setActiveTab = (activeTab) => {
    tabs.forEach((tab) => {
      const isActive = tab === activeTab;
      const panel = panelById.get(tab.getAttribute("aria-controls"));

      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      panel.hidden = !isActive;
    });
  };

  const initialTab = tabs.find((tab) => tab.classList.contains("is-active")) ?? tabs[0];
  setActiveTab(initialTab);

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      setActiveTab(tab);
    }, { signal });

    tab.addEventListener("keydown", (event) => {
      let nextIndex;

      if (event.key === "ArrowRight") {
        nextIndex = (index + 1) % tabs.length;
      } else if (event.key === "ArrowLeft") {
        nextIndex = (index - 1 + tabs.length) % tabs.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = tabs.length - 1;
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setActiveTab(tab);
        return;
      } else {
        return;
      }

      event.preventDefault();
      const nextTab = tabs[nextIndex];
      nextTab.focus();
      setActiveTab(nextTab);
    }, { signal });
  });
}

function initHome() {
  const hero = document.querySelector(".home-hero");

  if (!hero) {
    return;
  }

  const pageRoot = hero.closest("#app-main");
  const pageController = new AbortController();
  const { signal } = pageController;

  if (pageRoot && "MutationObserver" in window) {
    const pageObserver = new MutationObserver(() => {
      if (!hero.isConnected) {
        pageController.abort();
        pageObserver.disconnect();
      }
    });

    pageObserver.observe(pageRoot, { childList: true });
    signal.addEventListener("abort", () => pageObserver.disconnect(), { once: true });
  }

  initHomeHeroSlider(hero);
  initHomeIndustries(signal);
  initCompletedProjectsSlider(signal);
  initHomeNewsSlider(signal);
}
