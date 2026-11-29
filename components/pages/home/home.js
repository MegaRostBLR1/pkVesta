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


function initHomeProjectsSlider(signal) {
  const section = document.querySelector(".home-projects");
  const viewport = section?.querySelector(".home-projects__cards-viewport");
  const track = viewport?.querySelector(".home-projects__cards");
  const controls = section?.querySelector(".slider-controls--dark");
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

  const cards = Array.from(track.querySelectorAll(":scope > .project-card--compact"));

  if (cards.length === 0) {
    return;
  }

  track.dataset.initialized = "true";

  let cardsPerPage = 0;
  let activePage = 0;
  let paginationDots = [];

  const getCardsPerPage = () => {
    const value = window
      .getComputedStyle(track)
      .getPropertyValue("--projects-visible-cards")
      .trim();
    const parsedValue = Number.parseInt(value, 10);

    return Number.isInteger(parsedValue) && parsedValue > 0 ? parsedValue : 1;
  };

  const renderPagination = (pageCount) => {
    paginationDots = Array.from({ length: pageCount }, (_, index) => {
      const dot = document.createElement("button");

      dot.className = "slider-controls__dot";
      dot.type = "button";
      dot.setAttribute("aria-label", `Показать группу проектов ${index + 1} из ${pageCount}`);
      dot.setAttribute("aria-controls", viewport.id);
      dot.addEventListener("click", () => setActivePage(index));

      return dot;
    });

    pagination.replaceChildren(...paginationDots);
  };

  const updateSlider = () => {
    if (!section.isConnected) {
      return;
    }

    const nextCardsPerPage = getCardsPerPage();
    const currentFirstCardIndex = activePage * cardsPerPage;

    if (nextCardsPerPage !== cardsPerPage) {
      cardsPerPage = nextCardsPerPage;
      activePage = Math.floor(currentFirstCardIndex / cardsPerPage);
    }

    const pageCount = Math.ceil(cards.length / cardsPerPage);
    activePage = Math.min(Math.max(activePage, 0), pageCount - 1);

    if (paginationDots.length !== pageCount) {
      renderPagination(pageCount);
    }

    const firstVisibleCard = cards[activePage * cardsPerPage];
    const trackOffset = firstVisibleCard.getBoundingClientRect().left -
      track.getBoundingClientRect().left;

    track.style.transform = `translate3d(${-trackOffset}px, 0, 0)`;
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

    pagination.setAttribute("aria-label", `Группа ${activePage + 1} из ${pageCount}`);
  };

  const setActivePage = (page) => {
    activePage = page;
    updateSlider();
  };

  previousButton.setAttribute("aria-controls", viewport.id);
  nextButton.setAttribute("aria-controls", viewport.id);

  previousButton.addEventListener("click", () => setActivePage(activePage - 1));
  nextButton.addEventListener("click", () => setActivePage(activePage + 1));

  let touchStartX = null;

  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") {
      return;
    }

    touchStartX = event.clientX;
  });

  viewport.addEventListener("pointerup", (event) => {
    if (touchStartX === null) {
      return;
    }

    const swipeDistance = touchStartX - event.clientX;
    touchStartX = null;

    if (Math.abs(swipeDistance) >= 50) {
      setActivePage(activePage + (swipeDistance > 0 ? 1 : -1));
    }
  });

  viewport.addEventListener("pointercancel", () => {
    touchStartX = null;
  });

  viewport.addEventListener("keydown", (event) => {
    if (event.target !== viewport) {
      return;
    }

    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      setActivePage(activePage + (event.key === "ArrowRight" ? 1 : -1));
    }
  });

  if ("ResizeObserver" in window) {
    const sliderResizeObserver = new ResizeObserver(updateSlider);
    sliderResizeObserver.observe(viewport);
    signal?.addEventListener("abort", () => sliderResizeObserver.disconnect(), { once: true });
  } else {
    window.addEventListener("resize", updateSlider, { passive: true, signal });
  }

  document.fonts?.ready.then(updateSlider);

  updateSlider();
}

function initServicesContact(signal) {
  const section = document.querySelector(".services-contact");

  if (!section || section.dataset.initialized === "true") {
    return;
  }

  section.dataset.initialized = "true";

  initServicesContactValidation(section);
  initServicesContactCountrySelector(section, signal);
}

function initServicesContactValidation(section) {
  const form = section.querySelector(".services-contact__form");

  if (!form || form.dataset.validationInitialized === "true") {
    return;
  }

  form.dataset.validationInitialized = "true";

  const requiredFields = Array.from(form.querySelectorAll(":required"));

  const updateFieldValidity = (field) => {
    const isInvalid = !field.checkValidity();

    field.classList.toggle("is-invalid", isInvalid);
    field.setAttribute("aria-invalid", String(isInvalid));

    return isInvalid;
  };

  const handleFieldInput = (event) => {
    const field = event.target;

    if (requiredFields.includes(field) && field.checkValidity()) {
      field.classList.remove("is-invalid");
      field.setAttribute("aria-invalid", "false");
    }
  };

  const handleFieldChange = (event) => {
    if (requiredFields.includes(event.target)) {
      updateFieldValidity(event.target);
    }
  };

  form.addEventListener("input", handleFieldInput);
  form.addEventListener("change", handleFieldChange);

  form.addEventListener("submit", (event) => {
    const invalidFields = requiredFields.filter(updateFieldValidity);

    if (invalidFields.length === 0) {
      return;
    }

    event.preventDefault();
    invalidFields[0].focus();
  });
}

function initServicesContactCountrySelector(section, signal) {
  const countrySelector = section.querySelector(".services-contact__field--phone");

  if (!countrySelector || countrySelector.dataset.countrySelectorInitialized === "true") {
    return;
  }

  const countryTrigger = countrySelector.querySelector(".services-contact__phone-country");
  const countryPopup = countrySelector.querySelector(".services-contact__country-popup");
  const countryCode = countrySelector.querySelector(".services-contact__phone-code");
  const countryFlag = countrySelector.querySelector(".services-contact__phone-flag");
  const phoneInput = countrySelector.querySelector(".services-contact__phone-input");
  const countryOptions = Array.from(
    countrySelector.querySelectorAll(".services-contact__country-option")
  );
  const countryPopupClose = countrySelector.querySelector(".services-contact__country-popup-close");
  const countryPopupBackButton = countrySelector.querySelector(".back-btn");

  if (
    !countryTrigger ||
    !countryPopup ||
    !countryCode ||
    !countryFlag ||
    !phoneInput ||
    countryOptions.length === 0
  ) {
    return;
  }

  countrySelector.dataset.countrySelectorInitialized = "true";

  const selectedOption = countryOptions.find((option) => option.getAttribute("aria-selected") === "true")
    || countryOptions[0];

  const updatePhoneInputPadding = () => {
    const triggerRect = countryTrigger.getBoundingClientRect();
    const inputRect = phoneInput.getBoundingClientRect();
    const gap = 12;
    const paddingLeft = Math.ceil(triggerRect.right - inputRect.left + gap);

    phoneInput.style.setProperty("--phone-country-padding-left", `${paddingLeft}px`);
  };

  const setCountryPopupOpen = (isOpen) => {
    countryPopup.hidden = !isOpen;
    countryTrigger.setAttribute("aria-expanded", String(isOpen));
    countrySelector.classList.toggle("is-country-popup-open", isOpen);
    document.documentElement.classList.toggle("is-country-popup-open", isOpen);
  };

  const closeCountryPopup = ({ restoreFocus = true } = {}) => {
    setCountryPopupOpen(false);

    if (restoreFocus) {
      countryTrigger.focus();
    }
  };

  const renderCountrySelection = (option) => {
    const selectedCode = option.dataset.code;
    const selectedName = option.dataset.name;
    const selectedFlag = option.querySelector("svg");

    if (!selectedCode || !selectedName || !selectedFlag) {
      return false;
    }

    countryCode.textContent = selectedCode;
    countryFlag.setAttribute("viewBox", selectedFlag.getAttribute("viewBox") || "0 0 22 15");
    countryFlag.replaceChildren(
      ...Array.from(selectedFlag.childNodes, (node) => node.cloneNode(true))
    );
    countryTrigger.setAttribute("aria-label", `Код страны ${selectedName}, ${selectedCode}`);
    phoneInput.dataset.countryCode = selectedCode;

    countryOptions.forEach((countryOption) => {
      const isSelected = countryOption === option;

      countryOption.classList.toggle("is-selected", isSelected);
      countryOption.setAttribute("aria-selected", String(isSelected));
    });

    return true;
  };

  const selectCountry = (option) => {
    if (renderCountrySelection(option)) {
      closeCountryPopup();
    }
  };

  countryTrigger.addEventListener("click", () => {
    setCountryPopupOpen(countryPopup.hidden);
  });

  countryPopupClose?.addEventListener("click", () => closeCountryPopup());
  countryPopupBackButton?.addEventListener("click", () => closeCountryPopup());

  countryOptions.forEach((option) => {
    option.addEventListener("click", () => selectCountry(option));
  });

  document.addEventListener("click", (event) => {
    if (!countrySelector.contains(event.target) && !countryPopup.hidden) {
      closeCountryPopup({ restoreFocus: false });
    }
  }, { signal });

  countrySelector.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !countryPopup.hidden) {
      event.preventDefault();
      closeCountryPopup();
      return;
    }

    if (event.target === countryTrigger && event.key === "ArrowDown") {
      event.preventDefault();
      setCountryPopupOpen(true);
      countryOptions[0].focus();
      return;
    }

    const currentIndex = countryOptions.indexOf(event.target);

    if (currentIndex === -1) {
      return;
    }

    let nextIndex = currentIndex;

    if (event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % countryOptions.length;
    } else if (event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + countryOptions.length) % countryOptions.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = countryOptions.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    countryOptions[nextIndex].focus();
  });

  if ("ResizeObserver" in window) {
    const countrySelectorResizeObserver = new ResizeObserver(updatePhoneInputPadding);
    countrySelectorResizeObserver.observe(countryTrigger);
    countrySelectorResizeObserver.observe(phoneInput);
    signal?.addEventListener("abort", () => countrySelectorResizeObserver.disconnect(), { once: true });
  } else {
    window.addEventListener("resize", updatePhoneInputPadding, { passive: true, signal });
  }

  signal?.addEventListener("abort", () => setCountryPopupOpen(false), { once: true });

  if (selectedOption) {
    renderCountrySelection(selectedOption);
  }

  updatePhoneInputPadding();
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
  initHomeProjectsSlider(signal);
  initServicesContact(signal);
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
