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

    pagination.setAttribute("aria-label", "Новости. Активная карточка " + (activeIndex + 1) + " из " + cards.length);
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

  // const desktopVisual = section.querySelector(".home-agro__visual");
  // const items = Array.from(section.querySelectorAll(".home-agro__item"));
  // const entries = items
  //   .map((item) => {
  //     const visual = item.querySelector(".home-agro__item-visual");
  //     const toggle = item.querySelector(".home-agro__toggle");

  //     if (!visual || !toggle) {
  //       return null;
  //     }

  //     return { visual, toggle };
  //   })
  //   .filter(Boolean);

  // if (!desktopVisual || entries.length !== items.length || entries.some(({ visual }) => !visual.parentNode)) {
  //   return;
  // }

  // entries.forEach(({ visual }, index) => {
  //   const placeholder = document.createComment("home-agro-item-visual");
  //   visual.parentNode.insertBefore(placeholder, visual);
  //   entries[index].placeholder = placeholder;
  // });

  // section.dataset.initialized = "true";

  // let selectedEntry = entries.find(({ toggle }) => toggle.getAttribute("aria-expanded") === "true") || entries[0];

  // const desktopMedia = window.matchMedia("(min-width: 1101px)");

  // const restoreItemVisual = ({ visual, placeholder }) => {
  //   if (placeholder.parentNode) {
  //     placeholder.parentNode.insertBefore(visual, placeholder);
  //   }
  // };

  // const showSelectedVisual = () => {
  //   entries.forEach(({ visual }) => {
  //     if (visual.parentNode !== desktopVisual) {
  //       desktopVisual.append(visual);
  //     }

  //     visual.hidden = visual !== selectedEntry.visual;
  //   });
  // };

  // const restoreAllItemVisuals = () => {
  //   entries.forEach((entry) => {
  //     entry.visual.hidden = false;
  //     restoreItemVisual(entry);
  //   });

  //   desktopVisual.replaceChildren();
  // };

  // const syncVisualPlacement = () => {
  //   if (desktopMedia.matches) {
  //     showSelectedVisual();
  //     return;
  //   }

  //   restoreAllItemVisuals();
  // };

  // entries.forEach((entry) => {
  //   entry.toggle.addEventListener("click", () => {
  //     selectedEntry = entry;

  //     if (desktopMedia.matches) {
  //       showSelectedVisual();
  //     }
  //   });
  // });

  // const handleVisualBreakpointChange = () => {
  //   if (!section.isConnected) {
  //     if (typeof desktopMedia.removeEventListener === "function") {
  //       desktopMedia.removeEventListener("change", handleVisualBreakpointChange);
  //     } else {
  //       desktopMedia.removeListener(handleVisualBreakpointChange);
  //     }

  //     return;
  //   }

  //   syncVisualPlacement();
  // };

  // if (typeof desktopMedia.addEventListener === "function") {
  //   desktopMedia.addEventListener("change", handleVisualBreakpointChange);
  //   signal?.addEventListener(
  //     "abort",
  //     () => {
  //       desktopMedia.removeEventListener("change", handleVisualBreakpointChange);
  //     },
  //     { once: true }
  //   );
  // } else {
  //   desktopMedia.addListener(handleVisualBreakpointChange);
  //   signal?.addEventListener(
  //     "abort",
  //     () => {
  //       desktopMedia.removeListener(handleVisualBreakpointChange);
  //     },
  //     { once: true }
  //   );
  // }

  // syncVisualPlacement();

  const zoomButtons = section?.querySelectorAll(".zoom-button");
  const lightboxOverlay = document.querySelector(".photo-lightbox-overlay");
  const lightboxImage = lightboxOverlay?.querySelector(".photo-lightbox__image");
  const lightboxCaption = lightboxOverlay?.querySelector(".photo-lightbox__caption");

  if (
    zoomButtons?.length &&
    lightboxOverlay &&
    lightboxImage &&
    lightboxCaption &&
    section.dataset.lightboxInitialized !== "true"
  ) {
    section.dataset.lightboxInitialized = "true";

    const lightboxController = new AbortController();
    const { signal } = lightboxController;

    let activeZoomButton = null;

    // Открытие увеличенного фото
    const openLightbox = (image, button) => {
      lightboxImage.src = image.dataset.fullSrc || image.getAttribute("src");
      lightboxImage.alt = image.alt;

      lightboxCaption.textContent = image.dataset.caption || "";
      lightboxCaption.hidden = !image.dataset.caption;

      activeZoomButton = button;

      lightboxOverlay.classList.add("active");
      document.body.style.overflow = "hidden";

      lightboxOverlay.querySelector("[data-popup-close]")?.focus();
    };

    // Закрытие увеличенного фото
    const closeLightbox = () => {
      if (!lightboxOverlay.classList.contains("active")) {
        return;
      }

      lightboxOverlay.classList.remove("active");
      document.body.style.overflow = "";

      const trigger = activeZoomButton;
      activeZoomButton = null;

      trigger?.focus();
    };

    // Обработка кнопок увеличения
    zoomButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const visual = button.closest(".home-agro__item-visual");
        const image = visual?.querySelector(".home-agro__image");

        if (!image) {
          return;
        }

        openLightbox(image, button);
      });
    });

    // Закрытие по кнопке или клику на затемнение
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target;

        if (target === lightboxOverlay || (target instanceof Element && target.closest(".photo-lightbox__close"))) {
          closeLightbox();
        }
      },
      { signal }
    );

    // Закрытие по Escape и управление фокусом через Tab
    document.addEventListener(
      "keydown",
      (event) => {
        if (!lightboxOverlay.classList.contains("active")) {
          return;
        }

        if (event.key === "Escape") {
          event.preventDefault();
          closeLightbox();
          return;
        }

        if (event.key !== "Tab") {
          return;
        }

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
      },
      { signal }
    );
  }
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
  initHomeAgro(signal);

  const page = pageRoot || document;
  let homeAgroScrollTimeout = null;

  const getTransitionDuration = (element) => {
    const styles = window.getComputedStyle(element);
    const durations = styles.transitionDuration.split(",").map((value) => {
      const duration = Number.parseFloat(value) || 0;
      return value.trim().endsWith("ms") ? duration : duration * 1000;
    });
    const delays = styles.transitionDelay.split(",").map((value) => {
      const delay = Number.parseFloat(value) || 0;
      return value.trim().endsWith("ms") ? delay : delay * 1000;
    });

    return Math.max(0, ...durations.map((duration, index) => duration + (delays[index % delays.length] || 0)));
  };

  const scrollHomeAgroItem = (item, body) => {
    if (!window.matchMedia("(max-width: 1100px)").matches) {
      return;
    }

    window.clearTimeout(homeAgroScrollTimeout);

    homeAgroScrollTimeout = window.setTimeout(() => {
      if (!item.isConnected || !body.classList.contains("is-open")) {
        return;
      }

      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      item.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }, getTransitionDuration(body) + 50);
  };

  signal?.addEventListener(
    "abort",
    () => {
      window.clearTimeout(homeAgroScrollTimeout);
    },
    { once: true }
  );

  // page.querySelectorAll(".home-agro .accordion__btn").forEach((btn) => {
  //   if (btn.dataset.initialized === "true") return;
  //   btn.dataset.initialized = "true";

  //   const body = document.getElementById(btn.getAttribute("aria-controls"));
  //   if (!body) return;

  //   const sync = (expanded) => {
  //     btn.setAttribute("aria-expanded", String(expanded));
  //     body.classList.toggle("is-open", expanded);
  //   };

  //   const exclusiveSection = btn.closest(".home-agro");
  //   const isInitiallyExpanded = btn.getAttribute("aria-expanded") === "true";

  //   const closeOtherItems = () => {
  //     if (!exclusiveSection) {
  //       return;
  //     }

  //     exclusiveSection.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((openBtn) => {
  //       if (openBtn === btn) {
  //         return;
  //       }

  //       openBtn.setAttribute("aria-expanded", "false");
  //       document.getElementById(openBtn.getAttribute("aria-controls"))?.classList.remove("is-open");
  //     });
  //   };

  //   if (isInitiallyExpanded) {
  //     closeOtherItems();
  //   }

  //   sync(isInitiallyExpanded);

  //   btn.addEventListener("click", () => {
  //     const shouldExpand = btn.getAttribute("aria-expanded") !== "true";

  //     if (shouldExpand) {
  //       closeOtherItems();
  //     }

  //     sync(shouldExpand);

  //     const item = btn.closest(".home-agro__item");

  //     if (shouldExpand && item && exclusiveSection) {
  //       scrollHomeAgroItem(item, body);
  //     }
  //   });
  // });
}
