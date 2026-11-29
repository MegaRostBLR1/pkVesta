const HOME_HERO_SLIDES = [
  "./static/images/home/featured.png",
  "./static/images/home/home-about.png",
  "./static/images/home/home-lstk.png",
  "./static/images/home/home-advantages-factory.png"
];

function initHomeHeroSlider(hero) {
  const background = hero.querySelector(".home-hero__background");
  const controls = hero.querySelector(".slider-controls");
  const pagination = controls?.querySelector(".slider-controls__pagination");
  const previousButton = controls?.querySelector(".slider-controls__arrow--prev");
  const nextButton = controls?.querySelector(".slider-controls__arrow--next");

  if (
    !background ||
    !pagination ||
    !previousButton ||
    !nextButton ||
    controls.dataset.initialized === "true"
  ) {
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
      const forwardDistance =
        (index - activeIndex + HOME_HERO_SLIDES.length) % HOME_HERO_SLIDES.length;
      const backwardDistance =
        (activeIndex - index + HOME_HERO_SLIDES.length) % HOME_HERO_SLIDES.length;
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

    pagination.setAttribute(
      "aria-label",
      `Слайд ${activeIndex + 1} из ${HOME_HERO_SLIDES.length}`
    );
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

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        activeSlide.remove();
        activeSlide = nextSlide;
      } else {
        const slideDirection = direction ?? (nextIndex > activeIndex ? 1 : -1);
        const outgoingAnimation = activeSlide.animate(
          [
            { transform: "translateX(0)" },
            { transform: `translateX(${slideDirection * -100}%)` },
          ],
          { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
        const incomingAnimation = nextSlide.animate(
          [
            { transform: `translateX(${slideDirection * 100}%)` },
            { transform: "translateX(0)" },
          ],
          { duration: 500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );

        try {
          await Promise.all([
            outgoingAnimation.finished,
            incomingAnimation.finished,
          ]);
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

function initHomeProcessCards(signal) {
  const processGrid = document.querySelector(".home-process__grid");

  if (!processGrid || processGrid.dataset.headersEqualized === "true") {
    return;
  }

  processGrid.dataset.headersEqualized = "true";

  const cardHeaders = Array.from(
    processGrid.querySelectorAll(".home-process__card-header")
  );
  const cardTitles = cardHeaders
    .map((header) => header.querySelector(".home-process__card-title"))
    .filter(Boolean);

  if (cardHeaders.length < 2) {
    return;
  }

  const equalizeCardHeaders = () => {
    if (!processGrid.isConnected) {
      return;
    }

    cardHeaders.forEach((header) => header.style.removeProperty("height"));

    const maxHeight = Math.max(
      0,
      ...cardHeaders.map((header) => header.getBoundingClientRect().height)
    );

    cardHeaders.forEach((header) => {
      header.style.height = `${maxHeight}px`;
    });
  };

  equalizeCardHeaders();

  if ("ResizeObserver" in window) {
    const headerResizeObserver = new ResizeObserver(equalizeCardHeaders);
    cardTitles.forEach((title) => headerResizeObserver.observe(title));
    signal?.addEventListener("abort", () => headerResizeObserver.disconnect(), { once: true });
  } else {
    window.addEventListener("resize", equalizeCardHeaders, { passive: true, signal });
  }

  document.fonts?.ready.then(equalizeCardHeaders);
}


function initHomeNewsSlider(signal) {
  const section = document.querySelector(".home-news");
  const viewport = section?.querySelector(".home-news__viewport");
  const track = viewport?.querySelector(".home-news__grid");
  const controls = section?.querySelector(".slider-controls");
  const pagination = controls?.querySelector(".slider-controls__pagination");
  const previousButton = controls?.querySelector(".slider-controls__arrow--prev");
  const nextButton = controls?.querySelector(".slider-controls__arrow--next");

  if (
    !viewport ||
    !track ||
    !pagination ||
    !previousButton ||
    !nextButton ||
    track.dataset.initialized === "true"
  ) {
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
    const value = window
      .getComputedStyle(viewport)
      .getPropertyValue("--home-news-visible-cards")
      .trim();
    const parsedValue = Number.parseInt(value, 10);

    return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : 1;
  };

  const renderPagination = (dotCount) => {
    paginationDots = Array.from({ length: dotCount }, (_, index) => {
      const dot = document.createElement("button");

      dot.className = "slider-controls__dot";
      dot.type = "button";
      dot.setAttribute("aria-label", "Показать новости начиная с карточки " + (index + 1));
      dot.setAttribute("aria-controls", viewport.id);
      dot.addEventListener("click", () => setActiveIndex(index));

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

    pagination.setAttribute(
      "aria-label",
      "Новости. Активная карточка " + (activeIndex + 1) + " из " + cards.length
    );
  };

  const setActiveIndex = (index) => {
    activeIndex = index;
    updateSlider();
  };

  previousButton.setAttribute("aria-controls", viewport.id);
  nextButton.setAttribute("aria-controls", viewport.id);

  previousButton.addEventListener("click", () => setActiveIndex(activeIndex - 1));
  nextButton.addEventListener("click", () => setActiveIndex(activeIndex + 1));

  viewport.addEventListener("keydown", (event) => {
    if (event.target !== viewport) {
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setActiveIndex(activeIndex + (event.key === "ArrowRight" ? 1 : -1));
    }
  });

  if ("ResizeObserver" in window) {
    const newsResizeObserver = new ResizeObserver(updateSlider);
    newsResizeObserver.observe(viewport);
    signal?.addEventListener("abort", () => newsResizeObserver.disconnect(), { once: true });
  } else {
    window.addEventListener("resize", updateSlider, { passive: true, signal });
  }

  document.fonts?.ready.then(updateSlider);

  updateSlider();
}
function initHomeAgro(signal) {
  const section = document.querySelector(".home-agro");

  if (!section || section.dataset.initialized === "true") {
    return;
  }

  const desktopVisual = section.querySelector(".home-agro__visual");
  const items = Array.from(section.querySelectorAll(".home-agro__item"));
  const entries = items
    .map((item) => {
      const visual = item.querySelector(".home-agro__item-visual");
      const toggle = item.querySelector(".home-agro__toggle");

      if (!visual || !toggle) {
        return null;
      }

      return { visual, toggle };
    })
    .filter(Boolean);

  if (
    !desktopVisual ||
    entries.length !== items.length ||
    entries.some(({ visual }) => !visual.parentNode)
  ) {
    return;
  }

  entries.forEach(({ visual }, index) => {
    const placeholder = document.createComment("home-agro-item-visual");
    visual.parentNode.insertBefore(placeholder, visual);
    entries[index].placeholder = placeholder;
  });

  section.dataset.initialized = "true";

  let selectedEntry = entries.find(
    ({ toggle }) => toggle.getAttribute("aria-expanded") === "true"
  ) || entries[0];

  const desktopMedia = window.matchMedia("(min-width: 1101px)");

  const restoreItemVisual = ({ visual, placeholder }) => {
    if (placeholder.parentNode) {
      placeholder.parentNode.insertBefore(visual, placeholder);
    }
  };

  const showSelectedVisual = () => {
    const currentVisual = desktopVisual.querySelector(".home-agro__item-visual");

    if (currentVisual === selectedEntry.visual) {
      return;
    }

    const currentEntry = entries.find(({ visual }) => visual === currentVisual);

    if (currentEntry) {
      restoreItemVisual(currentEntry);
    }

    desktopVisual.replaceChildren(selectedEntry.visual);
  };

  const restoreAllItemVisuals = () => {
    entries.forEach(restoreItemVisual);
    desktopVisual.replaceChildren();
  };

  const syncVisualPlacement = () => {
    if (desktopMedia.matches) {
      showSelectedVisual();
      return;
    }

    restoreAllItemVisuals();
  };

  entries.forEach((entry) => {
    entry.toggle.addEventListener("click", () => {
      selectedEntry = entry;

      if (desktopMedia.matches) {
        showSelectedVisual();
      }
    });
  });

  const handleVisualBreakpointChange = () => {
    if (!section.isConnected) {
      if (typeof desktopMedia.removeEventListener === "function") {
        desktopMedia.removeEventListener("change", handleVisualBreakpointChange);
      } else {
        desktopMedia.removeListener(handleVisualBreakpointChange);
      }

      return;
    }

    syncVisualPlacement();
  };

  if (typeof desktopMedia.addEventListener === "function") {
    desktopMedia.addEventListener("change", handleVisualBreakpointChange);
    signal?.addEventListener("abort", () => {
      desktopMedia.removeEventListener("change", handleVisualBreakpointChange);
    }, { once: true });
  } else {
    desktopMedia.addListener(handleVisualBreakpointChange);
    signal?.addEventListener("abort", () => {
      desktopMedia.removeListener(handleVisualBreakpointChange);
    }, { once: true });
  }

  syncVisualPlacement();

  const zoomButtons = section.querySelectorAll(".home-agro__zoom");
  const lightbox = section.querySelector(".home-agro__lightbox");
  const lightboxImage = lightbox?.querySelector(".home-agro__lightbox-image");
  const lightboxCloseButton = lightbox?.querySelector(".home-agro__lightbox-close");

  if (
    !lightbox ||
    !lightboxImage ||
    !lightboxCloseButton ||
    typeof lightbox.showModal !== "function"
  ) {
    return;
  }

  let activeZoomButton = null;

  const resetZoomButtons = () => {
    zoomButtons.forEach((button) => {
      button.setAttribute("aria-expanded", "false");
    });
  };

  const closeLightbox = () => {
    if (lightbox.open) {
      lightbox.close();
    }
  };

  zoomButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const visual = button.closest(".home-agro__item-visual");
      const image = visual?.querySelector(".home-agro__image");

      if (!image) {
        return;
      }

      activeZoomButton = button;
      lightboxImage.src = image.currentSrc || image.src;
      lightboxImage.alt = image.alt;
      resetZoomButtons();
      button.setAttribute("aria-expanded", "true");

      if (!lightbox.open) {
        lightbox.showModal();
      }
    });
  });

  lightboxCloseButton.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  lightbox.addEventListener("close", () => {
    resetZoomButtons();
    lightboxImage.removeAttribute("src");
    lightboxImage.alt = "";

    const trigger = activeZoomButton;
    activeZoomButton = null;
    trigger?.focus();
  });
}


function initHomeAdvantages(section) {
  if (!section || section.dataset.tabsInitialized === "true") {
    return;
  }

  const tabs = Array.from(section.querySelectorAll(".home-advantages__tab"));
  const cards = Array.from(section.querySelectorAll(".home-advantages__card"));

  if (tabs.length === 0 || tabs.length !== cards.length) {
    return;
  }

  section.dataset.tabsInitialized = "true";

  const setActiveTab = (nextIndex, shouldFocus = false) => {
    const activeIndex = (nextIndex + tabs.length) % tabs.length;

    tabs.forEach((tab, index) => {
      const isActive = index === activeIndex;

      tab.classList.toggle("home-advantages__tab--active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      cards[index].hidden = !isActive;
    });

    if (shouldFocus) {
      tabs[activeIndex].focus();
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => setActiveTab(index));

    tab.addEventListener("keydown", (event) => {
      let nextIndex;

      switch (event.key) {
        case "ArrowRight":
          nextIndex = index + 1;
          break;
        case "ArrowLeft":
          nextIndex = index - 1;
          break;
        case "Home":
          nextIndex = 0;
          break;
        case "End":
          nextIndex = tabs.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      setActiveTab(nextIndex, true);
    });
  });

  const initialIndex = tabs.findIndex(
    (tab) => tab.getAttribute("aria-selected") === "true"
  );

  setActiveTab(initialIndex >= 0 ? initialIndex : 0);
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
  initHomeNewsSlider(signal);
  initHomeProcessCards(signal);
  initHomeAgro(signal);
  initHomeAdvantages(document.querySelector(".home-advantages"));

  const page = pageRoot || document;

  page.querySelectorAll(".accordion__btn").forEach((btn) => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    const body = document.getElementById(btn.getAttribute("aria-controls"));
    if (!body) return;

    const sync = (expanded) => {
      btn.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    const exclusiveSection = btn.closest(".home-agro, .home-faq");
    const isInitiallyExpanded = btn.getAttribute("aria-expanded") === "true";

    const closeOtherItems = () => {
      if (!exclusiveSection) {
        return;
      }

      exclusiveSection.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((openBtn) => {
        if (openBtn === btn) {
          return;
        }

        openBtn.setAttribute("aria-expanded", "false");
        document.getElementById(openBtn.getAttribute("aria-controls"))?.classList.remove("is-open");
      });
    };

    if (isInitiallyExpanded) {
      closeOtherItems();
    }

    sync(isInitiallyExpanded);

    btn.addEventListener("click", () => {
      const shouldExpand = btn.getAttribute("aria-expanded") !== "true";

      if (shouldExpand) {
        closeOtherItems();
      }

      sync(shouldExpand);

      if (
        !shouldExpand ||
        !exclusiveSection?.matches(".home-agro") ||
        !window.matchMedia("(max-width: 1100px)").matches
      ) {
        return;
      }

      const item = btn.closest(".home-agro__item");

      if (!item) {
        return;
      }

      const scrollToItem = () => {
        if (
          !item.isConnected ||
          !body.classList.contains("is-open") ||
          !window.matchMedia("(max-width: 1100px)").matches
        ) {
          return;
        }

        window.scrollTo({
          top: window.scrollY + item.getBoundingClientRect().top,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
        });
      };

      const hasTransition = window
        .getComputedStyle(body)
        .transitionDuration.split(",")
        .some((duration) => Number.parseFloat(duration) > 0);

      if (!hasTransition) {
        window.requestAnimationFrame(scrollToItem);
        return;
      }

      const handleTransitionEnd = (event) => {
        if (event.target !== body || event.propertyName !== "grid-template-rows") {
          return;
        }

        body.removeEventListener("transitionend", handleTransitionEnd);
        body.removeEventListener("transitioncancel", handleTransitionCancel);
        scrollToItem();
      };

      const handleTransitionCancel = () => {
        body.removeEventListener("transitionend", handleTransitionEnd);
        body.removeEventListener("transitioncancel", handleTransitionCancel);
      };

      body.addEventListener("transitionend", handleTransitionEnd);
      body.addEventListener("transitioncancel", handleTransitionCancel);
    });
  });
}
