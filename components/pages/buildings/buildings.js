function initBuildingsBase() {
  const tabs = document.querySelector(".buildings-agro__tabs");
  const toggle = tabs?.querySelector(".buildings-agro__tabs-toggle");
  if (tabs && toggle && tabs.dataset.initialized !== "true") {
    tabs.dataset.initialized = "true";

    const setExpanded = (isExpanded) => {
      tabs.classList.toggle("is-open", isExpanded);
      toggle.setAttribute("aria-expanded", String(isExpanded));
      toggle.setAttribute("aria-label", isExpanded ? "Закрыть разделы агрокомплекса" : "Открыть разделы агрокомплекса");
    };

    tabs.addEventListener("click", (event) => {
      if (!window.matchMedia("(max-width: 680px)").matches) {
        return;
      }

      const link = event.target.closest(".buildings-agro__tab");
      const isExpanded = tabs.classList.contains("is-open");

      // В закрытом меню видна только текущая вкладка: нажатие на неё открывает список, а не переходит по ссылке.
      // В открытом меню переход по любой вкладке закрывает список
      if (link && !isExpanded) {
        event.preventDefault();
      }

      setExpanded(!isExpanded);
    });

  }

  // Кнопка «Наверх» появляется, когда пролистали больше экрана
  const scrollTopButton = document.querySelector(".scroll-top");

  if (scrollTopButton && scrollTopButton.dataset.initialized !== "true") {
    scrollTopButton.dataset.initialized = "true";

    const updateScrollTop = () => {
      const isScrolled = window.scrollY > window.innerHeight * 2;

      scrollTopButton.classList.toggle("is-visible", isScrolled);
    };

    scrollTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", updateScrollTop, { passive: true });
    updateScrollTop();
  }

  // Попапы страницы: окно «Подробнее» и увеличенное фото.
  // Открытые попапы лежат стопкой: Esc, «Закрыть» и клик по затемнению закрывают верхний
  const lightboxOverlay = document.querySelector(".photo-lightbox-overlay");
  const openedPopups = [];

  // Переносит фото вместе с большой картинкой и подписью
  const copyPhoto = (from, to) => {
    to.src = from.getAttribute("src");
    to.alt = from.alt;
    to.dataset.fullSrc = from.dataset.fullSrc || from.getAttribute("src");
    to.dataset.caption = from.dataset.caption || "";
  };

  const openPopup = (overlay, opener) => {
    overlay.classList.add("active");
    openedPopups.push({ overlay, opener });
    document.body.style.overflow = "hidden";
    overlay.querySelector("[data-popup-close]").focus();
  };

  const closePopup = () => {
    const popup = openedPopups.pop();

    if (!popup) {
      return;
    }

    popup.overlay.classList.remove("active");

    if (!openedPopups.length) {
      document.body.style.overflow = "";
    }

    popup.opener.focus();
  };

  // Увеличенное фото: большая картинка из data-full-src, подпись из data-caption
  const openLightbox = (image, opener) => {
    const lightboxImage = lightboxOverlay.querySelector(".photo-lightbox__image");
    const lightboxCaption = lightboxOverlay.querySelector(".photo-lightbox__caption");

    lightboxImage.src = image.dataset.fullSrc || image.getAttribute("src");
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = image.dataset.caption || "";
    lightboxCaption.hidden = !image.dataset.caption;
    openPopup(lightboxOverlay, opener);
  };

  document.addEventListener("click", (event) => {
    const popup = openedPopups[openedPopups.length - 1];

    if (popup && (event.target === popup.overlay || event.target.closest("[data-popup-close]"))) {
      closePopup();
    }
  });

  document.addEventListener("keydown", (event) => {
    const popup = openedPopups[openedPopups.length - 1];

    if (!popup) {
      return;
    }

    if (event.key === "Escape") {
      closePopup();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    // Tab ходит по кругу внутри открытого окна
    const focusable = Array.from(popup.overlay.querySelectorAll("a[href], button:not([disabled])")).filter(
      (element) => element.getClientRects().length
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const isInside = popup.overlay.contains(document.activeElement);

    if (event.shiftKey && (!isInside || document.activeElement === first)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && (!isInside || document.activeElement === last)) {
      event.preventDefault();
      first.focus();
    }
  });

  const description = document.querySelector(".buildings-description");
  const industries = description?.querySelector(".buildings-description__industries");
  const industriesToggle = description?.querySelector(".buildings-description__industries-toggle");

  if (industries && industriesToggle && industries.dataset.toggleInitialized !== "true") {
    industries.dataset.toggleInitialized = "true";

    const industryItems = industries.querySelectorAll(".buildings-description__industries-list li");

    // Кнопка нужна, только если отрасли не влезли в одну строку:
    // последняя отрасль начинается ниже первой строки, значит в свёрнутом виде она скрыта
    const updateIndustriesToggle = () => {
      const first = industryItems[0];
      const last = industryItems[industryItems.length - 1];

      industriesToggle.hidden = !last || last.offsetTop < first.offsetTop + first.offsetHeight;
    };

    industriesToggle.addEventListener("click", () => {
      const expanded = industriesToggle.getAttribute("aria-expanded") !== "true";
      industries.classList.toggle("is-expanded", expanded);
      industriesToggle.setAttribute("aria-expanded", String(expanded));
      industriesToggle.querySelector("span").textContent = expanded ? "Скрыть" : "Показать еще";
    });

    window.addEventListener("resize", updateIndustriesToggle);
    document.fonts?.ready.then(updateIndustriesToggle);
    updateIndustriesToggle();
  }

  //  аккордеон
  const accordion = description?.querySelector(".buildings-description__accordion");
  const mainImage = description?.querySelector(
    ".buildings-description__accordion-media--main .buildings-description__image"
  );
  const modalOverlay = description?.querySelector(".accordion-item__modal-overlay");

  if (accordion && mainImage && modalOverlay && lightboxOverlay && accordion.dataset.initialized !== "true") {
    accordion.dataset.initialized = "true";

    const modalImage = modalOverlay.querySelector(".accordion-item__modal-image");
    const modalTitle = modalOverlay.querySelector(".accordion-item__modal-title");
    const modalText = modalOverlay.querySelector(".accordion-item__modal-text");
    const modalSlider = modalOverlay.querySelector(".accordion-item__modal-slider");
    const modalPagination = modalSlider.querySelector(".slider-controls__pagination");
    let modalPhotos = [];
    let photoIndex = 0;

    const showModalPhoto = (index) => {
      photoIndex = (index + modalPhotos.length) % modalPhotos.length;
      copyPhoto(modalPhotos[photoIndex], modalImage);
      modalPagination.setAttribute("aria-label", `Фото ${photoIndex + 1} из ${modalPhotos.length}`);
      modalPagination.querySelectorAll(".slider-controls__dot").forEach((dot, dotIndex) => {
        dot.classList.toggle("slider-controls__dot--active", dotIndex === photoIndex);
      });
    };

    const openModal = (item, opener) => {
      const details = item.querySelector(".buildings-description__details");

      modalTitle.textContent = item.querySelector(".buildings-description__item-title").textContent;
      modalText.innerHTML = details.querySelector(".buildings-description__details-content").innerHTML;
      modalPhotos = [
        item.querySelector(".buildings-description__image"),
        ...details.querySelectorAll(".buildings-description__details-photos img"),
      ];
      modalPagination.innerHTML = modalPhotos
        .map(() => '<span class="slider-controls__dot" aria-hidden="true"></span>')
        .join("");
      modalSlider.hidden = modalPhotos.length < 2;
      showModalPhoto(0);
      openPopup(modalOverlay, opener);
    };

    description.addEventListener("click", (event) => {
      const trigger = event.target.closest(".buildings-description__accordion-trigger");
      const more = event.target.closest(".buildings-description__more");
      const zoom = event.target.closest(".zoom-button");
      const arrow = event.target.closest(".accordion-item__modal-slider .slider-controls__arrow");

      // Открыли пункт аккордеона: большое фото слева меняется на фото этого пункта
      if (trigger && trigger.getAttribute("aria-expanded") === "true") {
        const item = trigger.closest(".buildings-description__item");
        copyPhoto(item.querySelector(".buildings-description__image"), mainImage);
      }

      if (more) {
        openModal(more.closest(".buildings-description__item"), more);
      }

      if (zoom) {
        openLightbox(zoom.parentElement.querySelector("img"), zoom);
      }

      if (arrow) {
        showModalPhoto(photoIndex + (arrow.classList.contains("slider-controls__arrow--prev") ? -1 : 1));
      }
    });
  }

   // «Преимущества»: стрелки листают пункты по одному. На десктопе список вертикальный, на ≤1100 — горизонтальный.
  // На тач-экранах стрелки скрыты, пункты листают свайпом
  const advantages = document.querySelector(".buildings-advantages");
  const advantagesList = advantages?.querySelector(".buildings-advantages__list");
  const advantagesPrev = advantages?.querySelector(".slider-controls__arrow--prev");
  const advantagesNext = advantages?.querySelector(".slider-controls__arrow--next");

  if (advantagesList && advantagesPrev && advantagesNext && advantages.dataset.sliderInitialized !== "true") {
    advantages.dataset.sliderInitialized = "true";

    const isVertical = () => getComputedStyle(advantagesList).flexDirection === "column";

    // Стрелки отключаются на соответствующем краю списка.
    const updateAdvantagesArrows = () => {
      const side = isVertical() ? "top" : "left";
      const position = side === "top" ? advantagesList.scrollTop : advantagesList.scrollLeft;
      const max =
        side === "top"
          ? advantagesList.scrollHeight - advantagesList.clientHeight
          : advantagesList.scrollWidth - advantagesList.clientWidth;

      advantagesPrev.disabled = position <= 1;
      advantagesNext.disabled = position >= max - 1;
    };

    // Листает на один пункт без зацикливания: первый и последний пункты — границы списка.
    const scrollAdvantages = (direction) => {
      const side = isVertical() ? "top" : "left";
      const position = side === "top" ? advantagesList.scrollTop : advantagesList.scrollLeft;
      const max =
        side === "top"
          ? advantagesList.scrollHeight - advantagesList.clientHeight
          : advantagesList.scrollWidth - advantagesList.clientWidth;
      const listStart = advantagesList.getBoundingClientRect()[side];
      // Где начинается каждый видимый пункт внутри списка
      const starts = Array.from(advantagesList.children)
        .filter((item) => item.getClientRects().length)
        .map((item) => item.getBoundingClientRect()[side] - listStart + position);
      const nextStart = direction > 0
        ? starts.find((start) => start > position + 1)
        : starts.filter((start) => start < position - 1).pop();
      const target = Math.max(0, Math.min(max, nextStart ?? (direction > 0 ? max : 0)));

      advantagesList.scrollTo({ [side]: target, behavior: "smooth" });
    };

    advantagesPrev.addEventListener("click", () => scrollAdvantages(-1));
    advantagesNext.addEventListener("click", () => scrollAdvantages(1));

    // Раскрытая карточка может быть выше списка (больше 4 пунктов) — тогда список вырастает под неё,
    // чтобы текст не обрезался. Когда такие карточки свёрнуты, список снова высотой в 4 пункта
    const fitOpenItems = () => {
      advantagesList.style.maxHeight = "";

      if (!isVertical()) {
        return;
      }

      // Полная высота раскрытой карточки, даже если анимация ещё не закончилась
      const openHeights = Array.from(advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]'), (button) => {
        const item = button.closest(".buildings-advantages__item");
        const inner = item.querySelector(".accordion__inner");

        return item.offsetHeight + (inner ? inner.scrollHeight - inner.clientHeight : 0);
      });
      const tallest = Math.max(0, ...openHeights);

      if (tallest > advantagesList.clientHeight) {
        advantagesList.style.maxHeight = `${tallest}px`;
      }
    };

    // Пока раскрытая карточка растёт (анимация аккордеона — 0.3s), прокручиваем список вместе с ней:
    // низ карточки не уходит за край списка, а её верх не уезжает выше списка
    const followItem = (item) => {
      const start = performance.now();

      const step = (now) => {
        const listRect = advantagesList.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const shift = Math.min(itemRect.bottom - listRect.bottom, itemRect.top - listRect.top);

        if (shift > 0) {
          advantagesList.scrollTop += shift;
        }

        if (now - start < 350) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    // На десктопе высота списка меняется вместе с карточкой (transition в CSS), а раскрытая карточка не уходит за край
    advantagesList.addEventListener("click", (event) => {
      const button = event.target.closest(".accordion__btn");

      if (!button || !isVertical()) {
        return;
      }

      fitOpenItems();

      if (button.getAttribute("aria-expanded") === "true") {
        followItem(button.closest(".buildings-advantages__item"));
      }
    });

    // На ≤1100 ряд карточек растягивается по высоте самой высокой карточки. Если раскрытая карточка ушла за край ленты,
    // под видимыми карточками остаётся пустое место. Поэтому раскрытые карточки за краем ленты сворачиваем
    const closeHiddenItems = () => {
      if (isVertical()) {
        return;
      }

      const listRect = advantagesList.getBoundingClientRect();

      advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((button) => {
        const itemRect = button.closest(".buildings-advantages__item").getBoundingClientRect();

        if (itemRect.right <= listRect.left || itemRect.left >= listRect.right) {
          button.click();
        }
      });
    };

    advantagesList.addEventListener("scroll", () => {
      updateAdvantagesArrows();
      closeHiddenItems();
    }, { passive: true });
    window.addEventListener("resize", () => {
      fitOpenItems();
      updateAdvantagesArrows();
      closeHiddenItems();
    });
    updateAdvantagesArrows();
  }

  const gallery = document.querySelector(".buildings-gallery");
  const galleryPhotos = gallery ? Array.from(gallery.querySelectorAll(".buildings-gallery__photos img")) : [];
  const galleryPrev = gallery?.querySelector("[data-gallery-prev]");
  const galleryNext = gallery?.querySelector("[data-gallery-next]");

  if (galleryPhotos.length && galleryPrev && galleryNext && gallery.dataset.initialized !== "true") {
    gallery.dataset.initialized = "true";

    // Три места на экране: слева, по центру, справа
    const slideImages = Array.from(gallery.querySelectorAll("[data-gallery-slide] > img"));
    const pagination = gallery.querySelector(".slider-controls__pagination");
    const zoom = gallery.querySelector(".buildings-gallery__zoom");
    let activeIndex = 0;

    // Точек столько же, сколько фото
    pagination.innerHTML = galleryPhotos
      .map(() => '<span class="slider-controls__dot" aria-hidden="true"></span>')
      .join("");

    const renderGallery = () => {
      // Слева предыдущее фото, по центру текущее, справа следующее
      [-1, 0, 1].forEach((shift, slideIndex) => {
        const photo = galleryPhotos[(activeIndex + shift + galleryPhotos.length) % galleryPhotos.length];

        copyPhoto(photo, slideImages[slideIndex]);
      });

      pagination.setAttribute("aria-label", `Слайд ${activeIndex + 1} из ${galleryPhotos.length}`);
      Array.from(pagination.children).forEach((dot, dotIndex) => {
        dot.classList.toggle("slider-controls__dot--active", dotIndex === activeIndex);
      });
    };

    // По кругу: после последнего фото — первое, перед первым — последнее
    const move = (direction) => {
      activeIndex = (activeIndex + direction + galleryPhotos.length) % galleryPhotos.length;
      renderGallery();
    };

    galleryPrev.disabled = galleryPhotos.length < 2;
    galleryNext.disabled = galleryPhotos.length < 2;
    galleryPrev.addEventListener("click", () => move(-1));
    galleryNext.addEventListener("click", () => move(1));

    // Лупа открывает тот же лайтбокс, что и в «Описании», с текущим фото
    if (zoom && lightboxOverlay) {
      zoom.addEventListener("click", () => openLightbox(slideImages[1], zoom));
    }

    renderGallery();
  }

  document.querySelectorAll(".accordion__btn").forEach((btn) => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    const body = document.getElementById(btn.getAttribute("aria-controls"));
    if (!body) return;

    const sync = (expanded) => {
      btn.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    sync(btn.getAttribute("aria-expanded") === "true");

    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") !== "true";
      const descriptionAccordion = btn.closest(".buildings-description__accordion");
      const advantagesList = btn.closest(".buildings-advantages__list");
      const faqList = btn.closest(".home-faq__list");

      // В каждом из этих аккордеонов одновременно может быть открыт только один пункт.
      if (expanded && (descriptionAccordion || advantagesList || faqList)) {
        const accordionGroup = descriptionAccordion || advantagesList || faqList;
        accordionGroup.querySelectorAll(".accordion__btn[aria-expanded='true']").forEach((openBtn) => {
          if (openBtn === btn) return;

          openBtn.setAttribute("aria-expanded", "false");
          const openBody = document.getElementById(openBtn.getAttribute("aria-controls"));
          openBody?.classList.remove("is-open");
        });
      }

      sync(expanded);
    });
  });

  const catalog = document.querySelector(".buildings-catalog");
  const catalogViewport = catalog?.querySelector(".buildings-catalog__cards");
  const catalogTrack = catalog?.querySelector(".buildings-catalog__track");
  const catalogPrev = catalog?.querySelector(".slider-controls__arrow--prev");
  const catalogNext = catalog?.querySelector(".slider-controls__arrow--next");
  const catalogPagination = catalog?.querySelector(".slider-controls__pagination");

  if (
    catalogViewport &&
    catalogTrack &&
    catalogPrev &&
    catalogNext &&
    catalog.dataset.sliderInitialized !== "true"
  ) {
    catalog.dataset.sliderInitialized = "true";

    const catalogCards = Array.from(catalogTrack.children);
    const paginationDots = Array.from(catalogPagination?.children || []);
    let currentIndex = 0;
    let touchStartX = 0;
    let touchStartY = 0;

    const getMetrics = () => {
      const firstCard = catalogCards[0];
      const trackStyles = getComputedStyle(catalogTrack);
      const gap = parseFloat(trackStyles.columnGap) || 0;
      const cardWidth = firstCard?.getBoundingClientRect().width || 0;
      const step = cardWidth + gap;
      const visibleCount = step
        ? Math.max(1, Math.floor((catalogViewport.clientWidth + gap) / step))
        : 1;

      return {
        step,
        maxIndex: Math.max(0, catalogCards.length - visibleCount)
      };
    };

    const updateSlider = () => {
      const { step, maxIndex } = getMetrics();
      currentIndex = Math.min(currentIndex, maxIndex);

      catalogCards.forEach((card) => {
        card.style.transform = `translateX(-${currentIndex * step}px)`;
      });
      catalogPrev.disabled = maxIndex === 0;
      catalogNext.disabled = maxIndex === 0;

      paginationDots.forEach((dot, index) => {
        dot.hidden = index > maxIndex;
        dot.classList.toggle("slider-controls__dot--active", index === currentIndex);
      });

      if (catalogPagination) {
        catalogPagination.setAttribute(
          "aria-label",
          `Слайд ${currentIndex + 1} из ${maxIndex + 1}`
        );
      }
    };

    const moveSlider = (direction) => {
      const { maxIndex } = getMetrics();

      if (maxIndex === 0) return;

      if (direction > 0) {
        currentIndex = currentIndex >= maxIndex ? 0 : currentIndex + 1;
      } else {
        currentIndex = currentIndex <= 0 ? maxIndex : currentIndex - 1;
      }

      updateSlider();
    };

    catalogPrev.addEventListener("click", () => moveSlider(-1));
    catalogNext.addEventListener("click", () => moveSlider(1));

    catalogViewport.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      },
      { passive: true }
    );

    catalogViewport.addEventListener(
      "touchend",
      (event) => {
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        const deltaY = event.changedTouches[0].clientY - touchStartY;

        if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) {
          return;
        }

        moveSlider(deltaX < 0 ? 1 : -1);
      },
      { passive: true }
    );

    window.addEventListener("resize", updateSlider);
    updateSlider();
  }
}


function initBuildingsCharacteristics() {
  // Меню первого экрана: на телефоне — бургер, а когда первый экран ушёл вверх, меню прилипает к низу экрана
  const tabs = document.querySelector(".buildings-agro__tabs");
  const toggle = tabs?.querySelector(".buildings-agro__tabs-toggle");
  if (tabs && toggle && tabs.dataset.initialized !== "true") {
    tabs.dataset.initialized = "true";

    const setExpanded = (isExpanded) => {
      tabs.classList.toggle("is-open", isExpanded);
      toggle.setAttribute("aria-expanded", String(isExpanded));
      toggle.setAttribute("aria-label", isExpanded ? "Закрыть разделы агрокомплекса" : "Открыть разделы агрокомплекса");
    };

    tabs.addEventListener("click", (event) => {
      if (!window.matchMedia("(max-width: 680px)").matches) {
        return;
      }

      const link = event.target.closest(".buildings-agro__tab");
      const isExpanded = tabs.classList.contains("is-open");

      // В закрытом меню видна только текущая вкладка: нажатие на неё открывает список, а не переходит по ссылке.
      // В открытом меню переход по любой вкладке закрывает список
      if (link && !isExpanded) {
        event.preventDefault();
      }

      setExpanded(!isExpanded);
    });

    // Первый экран целиком ушёл вверх — меню прилипает к низу экрана
    const agro = tabs.closest(".buildings-agro");

    if (agro && "IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        tabs.classList.toggle("is-fixed", !entry.isIntersecting && entry.boundingClientRect.top < 0);
      }).observe(agro);
    }
  }

  // Кнопка «Наверх» появляется, когда пролистали больше экрана
  const scrollTopButton = document.querySelector(".scroll-top");

  if (scrollTopButton && scrollTopButton.dataset.initialized !== "true") {
    scrollTopButton.dataset.initialized = "true";

    const updateScrollTop = () => {
      const isScrolled = window.scrollY > window.innerHeight * 2;

      scrollTopButton.classList.toggle("is-visible", isScrolled);
      tabs?.classList.toggle("is-narrow", isScrolled);
    };

    scrollTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", updateScrollTop, { passive: true });
    updateScrollTop();
  }

  // Внутренние вкладки технических характеристик переключают отдельные наборы карточек.
  const characteristics = document.querySelector(".buildings-characteristics__technical");
  const characteristicsTabs = Array.from(characteristics?.querySelectorAll("[data-characteristics-tab]") || []);
  const characteristicsPanels = Array.from(characteristics?.querySelectorAll(".buildings-characteristics__category-panel") || []);

  if (characteristics && characteristicsTabs.length && characteristicsPanels.length && characteristics.dataset.tabsInitialized !== "true") {
    characteristics.dataset.tabsInitialized = "true";

    const activateCharacteristicsTab = (tab, shouldFocus = false) => {
      const panelId = tab.getAttribute("aria-controls");
      const activePanel = characteristicsPanels.find((panel) => panel.id === panelId);

      if (!activePanel) {
        return;
      }

      characteristicsTabs.forEach((item) => {
        const isActive = item === tab;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-selected", String(isActive));
        item.tabIndex = isActive ? 0 : -1;
      });

      characteristicsPanels.forEach((panel) => {
        panel.hidden = panel !== activePanel;
      });

      if (shouldFocus) {
        tab.focus();
      }
    };

    characteristicsTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateCharacteristicsTab(tab));

      tab.addEventListener("keydown", (event) => {
        let nextIndex = index;

        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % characteristicsTabs.length;
        } else if (event.key === "ArrowLeft") {
          nextIndex = (index - 1 + characteristicsTabs.length) % characteristicsTabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = characteristicsTabs.length - 1;
        } else {
          return;
        }

        event.preventDefault();
        activateCharacteristicsTab(characteristicsTabs[nextIndex], true);
      });
    });

    const initialTab = characteristicsTabs.find((tab) => tab.getAttribute("aria-selected") === "true") || characteristicsTabs[0];
    activateCharacteristicsTab(initialTab);

    // Кнопка раскрытия карточек работает отдельно внутри каждой категории.
    characteristicsPanels.forEach((panel) => {
      const cardsPanel = panel.querySelector(".buildings-characteristics__technical-panel");
      const moreButton = panel.querySelector(".buildings-characteristics__show-more");

      if (!cardsPanel || !moreButton || moreButton.dataset.initialized === "true") {
        return;
      }

      moreButton.dataset.initialized = "true";
      const label = moreButton.querySelector(".buildings-characteristics__show-more-label");

      const setExpanded = (expanded) => {
        moreButton.setAttribute("aria-expanded", String(expanded));
        cardsPanel.classList.toggle("is-expanded", expanded);

        if (label) {
          label.textContent = expanded ? "Свернуть" : "Показать еще";
        }
      };

      setExpanded(moreButton.getAttribute("aria-expanded") === "true");
      moreButton.addEventListener("click", () => {
        setExpanded(moreButton.getAttribute("aria-expanded") !== "true");
      });
    });
  }

  // «Преимущества»: стрелки листают пункты по одному. На десктопе список вертикальный, на ≤1100 — горизонтальный.
  // На тач-экранах стрелки скрыты, пункты листают свайпом
  const advantages = document.querySelector(".buildings-advantages");
  const advantagesList = advantages?.querySelector(".buildings-advantages__list");
  const advantagesPrev = advantages?.querySelector(".slider-controls__arrow--prev");
  const advantagesNext = advantages?.querySelector(".slider-controls__arrow--next");

  if (advantagesList && advantagesPrev && advantagesNext && advantages.dataset.sliderInitialized !== "true") {
    advantages.dataset.sliderInitialized = "true";

    const isVertical = () => getComputedStyle(advantagesList).flexDirection === "column";

    // Стрелки активны, только когда часть пунктов не влезла
    const updateAdvantagesArrows = () => {
      const hasHiddenItems = isVertical()
        ? advantagesList.scrollHeight - advantagesList.clientHeight > 1
        : advantagesList.scrollWidth - advantagesList.clientWidth > 1;

      advantagesPrev.disabled = !hasHiddenItems;
      advantagesNext.disabled = !hasHiddenItems;
    };

    // Листает на один пункт. С последнего переходит на первый, с первого — на последний
    const scrollAdvantages = (direction) => {
      const side = isVertical() ? "top" : "left";
      const position = side === "top" ? advantagesList.scrollTop : advantagesList.scrollLeft;
      const max =
        side === "top"
          ? advantagesList.scrollHeight - advantagesList.clientHeight
          : advantagesList.scrollWidth - advantagesList.clientWidth;
      const listStart = advantagesList.getBoundingClientRect()[side];
      // Где начинается каждый видимый пункт внутри списка
      const starts = Array.from(advantagesList.children)
        .filter((item) => item.getClientRects().length)
        .map((item) => item.getBoundingClientRect()[side] - listStart + position);
      let target;

      if (direction > 0) {
        target = position >= max - 1 ? 0 : starts.find((start) => start > position + 1) ?? max;
      } else {
        target = position <= 1 ? max : starts.filter((start) => start < position - 1).pop() ?? 0;
      }

      advantagesList.scrollTo({ [side]: target, behavior: "smooth" });
    };

    advantagesPrev.addEventListener("click", () => scrollAdvantages(-1));
    advantagesNext.addEventListener("click", () => scrollAdvantages(1));

    // Раскрытая карточка может быть выше списка (больше 4 пунктов) — тогда список вырастает под неё,
    // чтобы текст не обрезался. Когда такие карточки свёрнуты, список снова высотой в 4 пункта
    const fitOpenItems = () => {
      advantagesList.style.maxHeight = "";

      if (!isVertical()) {
        return;
      }

      // Полная высота раскрытой карточки, даже если анимация ещё не закончилась
      const openHeights = Array.from(advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]'), (button) => {
        const item = button.closest(".buildings-advantages__item");
        const inner = item.querySelector(".accordion__inner");

        return item.offsetHeight + (inner ? inner.scrollHeight - inner.clientHeight : 0);
      });
      const tallest = Math.max(0, ...openHeights);

      if (tallest > advantagesList.clientHeight) {
        advantagesList.style.maxHeight = `${tallest}px`;
      }
    };

    // Пока раскрытая карточка растёт (анимация аккордеона — 0.3s), прокручиваем список вместе с ней:
    // низ карточки не уходит за край списка, а её верх не уезжает выше списка
    const followItem = (item) => {
      const start = performance.now();

      const step = (now) => {
        const listRect = advantagesList.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const shift = Math.min(itemRect.bottom - listRect.bottom, itemRect.top - listRect.top);

        if (shift > 0) {
          advantagesList.scrollTop += shift;
        }

        if (now - start < 350) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    // На десктопе высота списка меняется вместе с карточкой (transition в CSS), а раскрытая карточка не уходит за край
    advantagesList.addEventListener("click", (event) => {
      const button = event.target.closest(".accordion__btn");

      if (!button || !isVertical()) {
        return;
      }

      fitOpenItems();

      if (button.getAttribute("aria-expanded") === "true") {
        followItem(button.closest(".buildings-advantages__item"));
      }
    });

    // На ≤1100 ряд карточек растягивается по высоте самой высокой карточки. Если раскрытая карточка ушла за край ленты,
    // под видимыми карточками остаётся пустое место. Поэтому раскрытые карточки за краем ленты сворачиваем
    const closeHiddenItems = () => {
      if (isVertical()) {
        return;
      }

      const listRect = advantagesList.getBoundingClientRect();

      advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((button) => {
        const itemRect = button.closest(".buildings-advantages__item").getBoundingClientRect();

        if (itemRect.right <= listRect.left || itemRect.left >= listRect.right) {
          button.click();
        }
      });
    };

    advantagesList.addEventListener("scroll", closeHiddenItems, { passive: true });
    window.addEventListener("resize", () => {
      fitOpenItems();
      updateAdvantagesArrows();
      closeHiddenItems();
    });
    updateAdvantagesArrows();
  }

  // Аккордеоны: кнопка .accordion__btn открывает и закрывает блок из aria-controls. На этой странице это пункты «Преимуществ»
  document.querySelectorAll(".accordion__btn").forEach((btn) => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    const body = document.getElementById(btn.getAttribute("aria-controls"));
    if (!body) return;

    const sync = (expanded) => {
      btn.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    sync(btn.getAttribute("aria-expanded") === "true");

    btn.addEventListener("click", () => {
      sync(btn.getAttribute("aria-expanded") !== "true");
    });
  });

  // Каталог отраслей: стрелки и свайп листают карточки по кругу
  const catalog = document.querySelector(".buildings-catalog");
  const catalogCards = catalog?.querySelector(".buildings-catalog__cards");
  const catalogPrev = catalog?.querySelector(".slider-controls__arrow--prev");
  const catalogNext = catalog?.querySelector(".slider-controls__arrow--next");

  if (catalogCards && catalogPrev && catalogNext && catalog.dataset.sliderInitialized !== "true") {
    catalog.dataset.sliderInitialized = "true";

    // Стрелки активны, только когда часть карточек не влезла
    const updateArrows = () => {
      const hasHiddenCards = catalogCards.scrollWidth - catalogCards.clientWidth > 1;

      catalogPrev.disabled = !hasHiddenCards;
      catalogNext.disabled = !hasHiddenCards;
    };

    // Листает на одну карточку. С последней переходит на первую, с первой — на последнюю
    const scrollCards = (direction) => {
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;
      // Шаг — ширина карточки плюс отступ между карточками
      const step =
        catalogCards.firstElementChild.getBoundingClientRect().width +
        parseFloat(getComputedStyle(catalogCards).columnGap);
      let left = (Math.round(catalogCards.scrollLeft / step) + direction) * step;

      if (direction > 0 && catalogCards.scrollLeft >= maxLeft - 1) {
        left = 0;
      } else if (direction < 0 && catalogCards.scrollLeft <= 1) {
        left = maxLeft;
      }

      catalogCards.scrollTo({ left, behavior: "smooth" });
    };

    catalogPrev.addEventListener("click", () => scrollCards(-1));
    catalogNext.addEventListener("click", () => scrollCards(1));

    // Свайп листает ленту сам, без JS. Здесь только круг:
    // свайп дальше последней карточки ведёт на первую, дальше первой — на последнюю
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartLeft = 0;

    catalogCards.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchStartLeft = catalogCards.scrollLeft;
      },
      { passive: true }
    );

    catalogCards.addEventListener("touchend", (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;

      // Короткое или вертикальное движение пальца — не свайп по ленте
      if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      if (deltaX < 0 && touchStartLeft >= maxLeft - 1) {
        scrollCards(1);
      } else if (deltaX > 0 && touchStartLeft <= 1) {
        scrollCards(-1);
      }
    });

    window.addEventListener("resize", updateArrows);
    updateArrows();
  }
}


function initBuildingsWhyPkVesta() {
  const tabs = document.querySelector(".buildings-agro__tabs");
  const toggle = tabs?.querySelector(".buildings-agro__tabs-toggle");
  if (tabs && toggle && tabs.dataset.initialized !== "true") {
    tabs.dataset.initialized = "true";

    const setExpanded = (isExpanded) => {
      tabs.classList.toggle("is-open", isExpanded);
      toggle.setAttribute("aria-expanded", String(isExpanded));
      toggle.setAttribute("aria-label", isExpanded ? "Закрыть разделы агрокомплекса" : "Открыть разделы агрокомплекса");
    };

    tabs.addEventListener("click", (event) => {
      if (!window.matchMedia("(max-width: 680px)").matches) {
        return;
      }

      const link = event.target.closest(".buildings-agro__tab");
      const isExpanded = tabs.classList.contains("is-open");

      // В закрытом меню видна только текущая вкладка: нажатие на неё открывает список, а не переходит по ссылке.
      // В открытом меню переход по любой вкладке закрывает список
      if (link && !isExpanded) {
        event.preventDefault();
      }

      setExpanded(!isExpanded);
    });

    // Первый экран целиком ушёл вверх — меню прилипает к низу экрана
    const agro = tabs.closest(".buildings-agro");

    if (agro && "IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        tabs.classList.toggle("is-fixed", !entry.isIntersecting && entry.boundingClientRect.top < 0);
      }).observe(agro);
    }
  }

  // Кнопка «Наверх» появляется, когда пролистали больше экрана
  const scrollTopButton = document.querySelector(".scroll-top");

  if (scrollTopButton && scrollTopButton.dataset.initialized !== "true") {
    scrollTopButton.dataset.initialized = "true";

    const updateScrollTop = () => {
      const isScrolled = window.scrollY > window.innerHeight * 2;

      scrollTopButton.classList.toggle("is-visible", isScrolled);
      tabs?.classList.toggle("is-narrow", isScrolled);
    };

    scrollTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", updateScrollTop, { passive: true });
    updateScrollTop();
  }

  const whyVesta = document.querySelector(".why-vesta");
  const descriptionAccordion = whyVesta?.querySelector(".buildings-description__accordion");
  const desktopVisual = descriptionAccordion?.querySelector(".why-vesta__visual");
  const items = Array.from(descriptionAccordion?.querySelectorAll(".buildings-description__item") || []);
  const entries = items
    .map((item) => {
      const visual = item.querySelector(".buildings-description__accordion-media--tablet");
      const toggle = item.querySelector(".buildings-description__accordion-trigger");

      if (!visual || !toggle) {
        return null;
      }

      return { visual, toggle };
    })
    .filter(Boolean);

  if (
    descriptionAccordion &&
    desktopVisual &&
    entries.length &&
    entries.length === items.length &&
    descriptionAccordion.dataset.visualInitialized !== "true"
  ) {
    entries.forEach((entry) => {
      entry.placeholder = document.createComment("buildings-description-item-visual");
      entry.visual.parentNode.insertBefore(entry.placeholder, entry.visual);
    });

    descriptionAccordion.dataset.visualInitialized = "true";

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
      const currentVisual = desktopVisual.querySelector(".buildings-description__accordion-media--tablet");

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

    const pageRoot = whyVesta.closest("#app-main");
    const pageController = new AbortController();
    const { signal } = pageController;

    if (pageRoot && "MutationObserver" in window) {
      const pageObserver = new MutationObserver(() => {
        if (!whyVesta.isConnected) {
          pageController.abort();
          pageObserver.disconnect();
        }
      });

      pageObserver.observe(pageRoot, { childList: true });
      signal.addEventListener("abort", () => pageObserver.disconnect(), { once: true });
    }

    const handleVisualBreakpointChange = () => {
      if (!whyVesta.isConnected) {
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
      signal.addEventListener("abort", () => {
        desktopMedia.removeEventListener("change", handleVisualBreakpointChange);
      }, { once: true });
    } else {
      desktopMedia.addListener(handleVisualBreakpointChange);
      signal.addEventListener("abort", () => {
        desktopMedia.removeListener(handleVisualBreakpointChange);
      }, { once: true });
    }

    syncVisualPlacement();
  }

  const zoomButtons = whyVesta?.querySelectorAll(".zoom-button");
  const lightbox = whyVesta?.querySelector(".why-vesta__lightbox");
  const lightboxImage = lightbox?.querySelector(".why-vesta__lightbox-image");
  const lightboxCloseButton = lightbox?.querySelector(".why-vesta__lightbox-close");

  if (
    zoomButtons?.length &&
    lightbox &&
    lightboxImage &&
    lightboxCloseButton &&
    typeof lightbox.showModal === "function" &&
    lightbox.dataset.initialized !== "true"
  ) {
    lightbox.dataset.initialized = "true";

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
        const visual = button.closest(".buildings-description__accordion-media");
        const image = visual?.querySelector(".buildings-description__image");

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

  const page = whyVesta?.closest("#app-main") || document;

  page.querySelectorAll(".accordion__btn").forEach((btn) => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    const body = document.getElementById(btn.getAttribute("aria-controls"));
    if (!body) return;

    const sync = (expanded) => {
      btn.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    const exclusiveSection = btn.closest(".buildings-description__accordion");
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
    });
  });

  const advantages = document.querySelector(".buildings-advantages");
  const advantagesList = advantages?.querySelector(".buildings-advantages__list");
  const advantagesPrev = advantages?.querySelector(".slider-controls__arrow--prev");
  const advantagesNext = advantages?.querySelector(".slider-controls__arrow--next");

  if (advantagesList && advantagesPrev && advantagesNext && advantages.dataset.sliderInitialized !== "true") {
    advantages.dataset.sliderInitialized = "true";

    const isVertical = () => getComputedStyle(advantagesList).flexDirection === "column";

    // Стрелки активны, только когда часть пунктов не влезла
    const updateAdvantagesArrows = () => {
      const hasHiddenItems = isVertical()
        ? advantagesList.scrollHeight - advantagesList.clientHeight > 1
        : advantagesList.scrollWidth - advantagesList.clientWidth > 1;

      advantagesPrev.disabled = !hasHiddenItems;
      advantagesNext.disabled = !hasHiddenItems;
    };

    // Листает на один пункт. С последнего переходит на первый, с первого — на последний
    const scrollAdvantages = (direction) => {
      const side = isVertical() ? "top" : "left";
      const position = side === "top" ? advantagesList.scrollTop : advantagesList.scrollLeft;
      const max =
        side === "top"
          ? advantagesList.scrollHeight - advantagesList.clientHeight
          : advantagesList.scrollWidth - advantagesList.clientWidth;
      const listStart = advantagesList.getBoundingClientRect()[side];
      // Где начинается каждый видимый пункт внутри списка
      const starts = Array.from(advantagesList.children)
        .filter((item) => item.getClientRects().length)
        .map((item) => item.getBoundingClientRect()[side] - listStart + position);
      let target;

      if (direction > 0) {
        target = position >= max - 1 ? 0 : starts.find((start) => start > position + 1) ?? max;
      } else {
        target = position <= 1 ? max : starts.filter((start) => start < position - 1).pop() ?? 0;
      }

      advantagesList.scrollTo({ [side]: target, behavior: "smooth" });
    };

    advantagesPrev.addEventListener("click", () => scrollAdvantages(-1));
    advantagesNext.addEventListener("click", () => scrollAdvantages(1));

    // Раскрытая карточка может быть выше списка (больше 4 пунктов) — тогда список вырастает под неё,
    // чтобы текст не обрезался. Когда такие карточки свёрнуты, список снова высотой в 4 пункта
    const fitOpenItems = () => {
      advantagesList.style.maxHeight = "";

      if (!isVertical()) {
        return;
      }

      // Полная высота раскрытой карточки, даже если анимация ещё не закончилась
      const openHeights = Array.from(
        advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]'),
        (button) => {
          const item = button.closest(".buildings-advantages__item");
          const inner = item.querySelector(".accordion__inner");

          return item.offsetHeight + (inner ? inner.scrollHeight - inner.clientHeight : 0);
        }
      );
      const tallest = Math.max(0, ...openHeights);

      if (tallest > advantagesList.clientHeight) {
        advantagesList.style.maxHeight = `${tallest}px`;
      }
    };

    // Пока раскрытая карточка растёт (анимация аккордеона — 0.3s), прокручиваем список вместе с ней:
    // низ карточки не уходит за край списка, а её верх не уезжает выше списка
    const followItem = (item) => {
      const start = performance.now();

      const step = (now) => {
        const listRect = advantagesList.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const shift = Math.min(itemRect.bottom - listRect.bottom, itemRect.top - listRect.top);

        if (shift > 0) {
          advantagesList.scrollTop += shift;
        }

        if (now - start < 350) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    // На десктопе высота списка меняется вместе с карточкой (transition в CSS), а раскрытая карточка не уходит за край
    advantagesList.addEventListener("click", (event) => {
      const button = event.target.closest(".accordion__btn");

      if (!button || !isVertical()) {
        return;
      }

      fitOpenItems();

      if (button.getAttribute("aria-expanded") === "true") {
        followItem(button.closest(".buildings-advantages__item"));
      }
    });

    // На ≤1100 ряд карточек растягивается по высоте самой высокой карточки. Если раскрытая карточка ушла за край ленты,
    // под видимыми карточками остаётся пустое место. Поэтому раскрытые карточки за краем ленты сворачиваем
    const closeHiddenItems = () => {
      if (isVertical()) {
        return;
      }

      const listRect = advantagesList.getBoundingClientRect();

      advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((button) => {
        const itemRect = button.closest(".buildings-advantages__item").getBoundingClientRect();

        if (itemRect.right <= listRect.left || itemRect.left >= listRect.right) {
          button.click();
        }
      });
    };

    advantagesList.addEventListener("scroll", closeHiddenItems, { passive: true });
    window.addEventListener("resize", () => {
      fitOpenItems();
      updateAdvantagesArrows();
      closeHiddenItems();
    });
    updateAdvantagesArrows();
  }

  const catalog = document.querySelector(".buildings-catalog");
  const catalogCards = catalog?.querySelector(".buildings-catalog__cards");
  const catalogPrev = catalog?.querySelector(".slider-controls__arrow--prev");
  const catalogNext = catalog?.querySelector(".slider-controls__arrow--next");

  if (catalogCards && catalogPrev && catalogNext && catalog.dataset.sliderInitialized !== "true") {
    catalog.dataset.sliderInitialized = "true";

    // Стрелки активны, только когда часть карточек не влезла
    const updateArrows = () => {
      const hasHiddenCards = catalogCards.scrollWidth - catalogCards.clientWidth > 1;

      catalogPrev.disabled = !hasHiddenCards;
      catalogNext.disabled = !hasHiddenCards;
    };

    // Листает на одну карточку. С последней переходит на первую, с первой — на последнюю
    const scrollCards = (direction) => {
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;
      // Шаг — ширина карточки плюс отступ между карточками
      const step =
        catalogCards.firstElementChild.getBoundingClientRect().width +
        parseFloat(getComputedStyle(catalogCards).columnGap);
      let left = (Math.round(catalogCards.scrollLeft / step) + direction) * step;

      if (direction > 0 && catalogCards.scrollLeft >= maxLeft - 1) {
        left = 0;
      } else if (direction < 0 && catalogCards.scrollLeft <= 1) {
        left = maxLeft;
      }

      catalogCards.scrollTo({ left, behavior: "smooth" });
    };

    catalogPrev.addEventListener("click", () => scrollCards(-1));
    catalogNext.addEventListener("click", () => scrollCards(1));

    // Свайп листает ленту сам, без JS. Здесь только круг:
    // свайп дальше последней карточки ведёт на первую, дальше первой — на последнюю
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartLeft = 0;

    catalogCards.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchStartLeft = catalogCards.scrollLeft;
      },
      { passive: true }
    );

    catalogCards.addEventListener("touchend", (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;

      // Короткое или вертикальное движение пальца — не свайп по ленте
      if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      if (deltaX < 0 && touchStartLeft >= maxLeft - 1) {
        scrollCards(1);
      } else if (deltaX > 0 && touchStartLeft <= 1) {
        scrollCards(-1);
      }
    });

    window.addEventListener("resize", updateArrows);
    updateArrows();
  }
}


function initBuildingsComparison() {
  const tabs = document.querySelector(".buildings-agro__tabs");
  const toggle = tabs?.querySelector(".buildings-agro__tabs-toggle");
  if (tabs && toggle && tabs.dataset.initialized !== "true") {
    tabs.dataset.initialized = "true";

    const setExpanded = (isExpanded) => {
      tabs.classList.toggle("is-open", isExpanded);
      toggle.setAttribute("aria-expanded", String(isExpanded));
      toggle.setAttribute("aria-label", isExpanded ? "Закрыть разделы агрокомплекса" : "Открыть разделы агрокомплекса");
    };

    tabs.addEventListener("click", (event) => {
      if (!window.matchMedia("(max-width: 680px)").matches) {
        return;
      }

      const link = event.target.closest(".buildings-agro__tab");
      const isExpanded = tabs.classList.contains("is-open");

      // В закрытом меню видна только текущая вкладка: нажатие на неё открывает список, а не переходит по ссылке.
      // В открытом меню переход по любой вкладке закрывает список
      if (link && !isExpanded) {
        event.preventDefault();
      }

      setExpanded(!isExpanded);
    });

    // Первый экран целиком ушёл вверх — меню прилипает к низу экрана
    const agro = tabs.closest(".buildings-agro");

    if (agro && "IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        tabs.classList.toggle("is-fixed", !entry.isIntersecting && entry.boundingClientRect.top < 0);
      }).observe(agro);
    }
  }

  // Кнопка «Наверх» появляется, когда пролистали больше экрана
  const scrollTopButton = document.querySelector(".scroll-top");

  if (scrollTopButton && scrollTopButton.dataset.initialized !== "true") {
    scrollTopButton.dataset.initialized = "true";

    const updateScrollTop = () => {
      const isScrolled = window.scrollY > window.innerHeight * 2;

      scrollTopButton.classList.toggle("is-visible", isScrolled);
      tabs?.classList.toggle("is-narrow", isScrolled);
    };

    scrollTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", updateScrollTop, { passive: true });
    updateScrollTop();
  }

  const comparison = document.querySelector(".buildings-comparison");
  const comparisonTable = comparison?.querySelector(".comparison__table");
  const comparisonHeader = comparisonTable?.querySelector(".comparison__nav .comparison__slider-wrapper");

  // Сравнение: слайдер колонок. Стрелки листают по одной колонке и ходят по кругу,
  // точки на телефоне показывают положение, на тач-экранах листается свайпом.
  // Колонки шапки и всех строк сдвигает одна переменная --comparison-shift у таблицы
  if (comparisonHeader && comparisonHeader.children.length && comparison.dataset.sliderInitialized !== "true") {
    comparison.dataset.sliderInitialized = "true";

    const columns = comparisonHeader.children;
    const arrows = comparison.querySelectorAll(".comparison__nav-arr");
    const prevArrows = comparison.querySelectorAll(".comparison__nav-arr--prev");
    const nextArrows = comparison.querySelectorAll(".comparison__nav-arr--next");
    const dotsWrapper = comparison.querySelector(".slider-controls__dots");
    let index = 0;

    // До какой колонки можно долистать: всего колонок минус те, что помещаются
    const getMaxIndex = () => {
      const visible = Math.round(
        comparisonHeader.getBoundingClientRect().width / columns[0].getBoundingClientRect().width
      );

      return Math.max(0, columns.length - Math.max(visible, 1));
    };

    const goTo = (newIndex) => {
      const maxIndex = getMaxIndex();
      const firstLeft = columns[0].getBoundingClientRect().left;
      // На последнем положении последняя колонка прижимается к правому краю
      const maxShift =
        columns[columns.length - 1].getBoundingClientRect().right -
        firstLeft -
        comparisonHeader.getBoundingClientRect().width;

      index = Math.min(Math.max(newIndex, 0), maxIndex);

      const shift =
        index === maxIndex ? Math.max(maxShift, 0) : columns[index].getBoundingClientRect().left - firstLeft;

      comparisonTable.style.setProperty("--comparison-shift", `${-shift}px`);
      arrows.forEach((arrow) => {
        arrow.disabled = maxIndex === 0;
      });

      // Точек столько, сколько положений у слайдера
      if (dotsWrapper && dotsWrapper.children.length !== maxIndex + 1) {
        dotsWrapper.innerHTML = "";

        for (let i = 0; i <= maxIndex; i++) {
          const dot = document.createElement("button");

          dot.className = "slider-controls__dot";
          dot.type = "button";
          dot.setAttribute("aria-label", `Слайд ${i + 1}`);
          dot.addEventListener("click", () => goTo(i));
          dotsWrapper.append(dot);
        }
      }

      Array.from(dotsWrapper?.children || []).forEach((dot, i) => {
        dot.classList.toggle("slider-controls__dot--active", i === index);

        if (i === index) {
          dot.setAttribute("aria-current", "true");
        } else {
          dot.removeAttribute("aria-current");
        }
      });
    };

    prevArrows.forEach((arrow) => {
      arrow.addEventListener("click", () => goTo(index > 0 ? index - 1 : getMaxIndex()));
    });

    nextArrows.forEach((arrow) => {
      arrow.addEventListener("click", () => goTo(index < getMaxIndex() ? index + 1 : 0));
    });

    // Свайп: листает, только если палец сдвинулся по горизонтали сильнее, чем по вертикали
    let touchStartX = 0;
    let touchStartY = 0;

    comparisonTable.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      },
      { passive: true }
    );

    comparisonTable.addEventListener(
      "touchend",
      (event) => {
        const deltaX = event.changedTouches[0].clientX - touchStartX;
        const deltaY = event.changedTouches[0].clientY - touchStartY;

        if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY)) {
          goTo(deltaX < 0 ? index + 1 : index - 1);
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", () => goTo(index));
    goTo(0);
  }

  // Сравнение: строка открывается и закрывается по клику на свой заголовок
  if (comparisonTable && comparisonTable.dataset.rowsInitialized !== "true") {
    comparisonTable.dataset.rowsInitialized = "true";

    comparisonTable.addEventListener("click", (event) => {
      const header = event.target.closest(".comparison__row-header");

      if (!header) {
        return;
      }

      const isOpen = header.closest(".comparison__row").classList.toggle("comparison__row--open");

      header.querySelector(".comparison__row-btn")?.setAttribute("aria-expanded", String(isOpen));
    });
  }

  document.querySelectorAll(".accordion__btn").forEach((btn) => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    const body = document.getElementById(btn.getAttribute("aria-controls"));
    if (!body) return;

    const sync = (expanded) => {
      btn.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    sync(btn.getAttribute("aria-expanded") === "true");

    btn.addEventListener("click", () => {
      sync(btn.getAttribute("aria-expanded") !== "true");
    });
  });

  const advantages = document.querySelector(".buildings-advantages");
  const advantagesList = advantages?.querySelector(".buildings-advantages__list");
  const advantagesPrev = advantages?.querySelector(".slider-controls__arrow--prev");
  const advantagesNext = advantages?.querySelector(".slider-controls__arrow--next");

  if (advantagesList && advantagesPrev && advantagesNext && advantages.dataset.sliderInitialized !== "true") {
    advantages.dataset.sliderInitialized = "true";

    const isVertical = () => getComputedStyle(advantagesList).flexDirection === "column";

    // Стрелки активны, только когда часть пунктов не влезла
    const updateAdvantagesArrows = () => {
      const hasHiddenItems = isVertical()
        ? advantagesList.scrollHeight - advantagesList.clientHeight > 1
        : advantagesList.scrollWidth - advantagesList.clientWidth > 1;

      advantagesPrev.disabled = !hasHiddenItems;
      advantagesNext.disabled = !hasHiddenItems;
    };

    // Листает на один пункт. С последнего переходит на первый, с первого — на последний
    const scrollAdvantages = (direction) => {
      const side = isVertical() ? "top" : "left";
      const position = side === "top" ? advantagesList.scrollTop : advantagesList.scrollLeft;
      const max =
        side === "top"
          ? advantagesList.scrollHeight - advantagesList.clientHeight
          : advantagesList.scrollWidth - advantagesList.clientWidth;
      const listStart = advantagesList.getBoundingClientRect()[side];
      // Где начинается каждый видимый пункт внутри списка
      const starts = Array.from(advantagesList.children)
        .filter((item) => item.getClientRects().length)
        .map((item) => item.getBoundingClientRect()[side] - listStart + position);
      let target;

      if (direction > 0) {
        target = position >= max - 1 ? 0 : starts.find((start) => start > position + 1) ?? max;
      } else {
        target = position <= 1 ? max : starts.filter((start) => start < position - 1).pop() ?? 0;
      }

      advantagesList.scrollTo({ [side]: target, behavior: "smooth" });
    };

    advantagesPrev.addEventListener("click", () => scrollAdvantages(-1));
    advantagesNext.addEventListener("click", () => scrollAdvantages(1));

    // Раскрытая карточка может быть выше списка (больше 4 пунктов) — тогда список вырастает под неё,
    // чтобы текст не обрезался. Когда такие карточки свёрнуты, список снова высотой в 4 пункта
    const fitOpenItems = () => {
      advantagesList.style.maxHeight = "";

      if (!isVertical()) {
        return;
      }

      // Полная высота раскрытой карточки, даже если анимация ещё не закончилась
      const openHeights = Array.from(
        advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]'),
        (button) => {
          const item = button.closest(".buildings-advantages__item");
          const inner = item.querySelector(".accordion__inner");

          return item.offsetHeight + (inner ? inner.scrollHeight - inner.clientHeight : 0);
        }
      );
      const tallest = Math.max(0, ...openHeights);

      if (tallest > advantagesList.clientHeight) {
        advantagesList.style.maxHeight = `${tallest}px`;
      }
    };

    // Пока раскрытая карточка растёт (анимация аккордеона — 0.3s), прокручиваем список вместе с ней:
    // низ карточки не уходит за край списка, а её верх не уезжает выше списка
    const followItem = (item) => {
      const start = performance.now();

      const step = (now) => {
        const listRect = advantagesList.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const shift = Math.min(itemRect.bottom - listRect.bottom, itemRect.top - listRect.top);

        if (shift > 0) {
          advantagesList.scrollTop += shift;
        }

        if (now - start < 350) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    // На десктопе высота списка меняется вместе с карточкой (transition в CSS), а раскрытая карточка не уходит за край
    advantagesList.addEventListener("click", (event) => {
      const button = event.target.closest(".accordion__btn");

      if (!button || !isVertical()) {
        return;
      }

      fitOpenItems();

      if (button.getAttribute("aria-expanded") === "true") {
        followItem(button.closest(".buildings-advantages__item"));
      }
    });

    // На ≤1100 ряд карточек растягивается по высоте самой высокой карточки. Если раскрытая карточка ушла за край ленты,
    // под видимыми карточками остаётся пустое место. Поэтому раскрытые карточки за краем ленты сворачиваем
    const closeHiddenItems = () => {
      if (isVertical()) {
        return;
      }

      const listRect = advantagesList.getBoundingClientRect();

      advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((button) => {
        const itemRect = button.closest(".buildings-advantages__item").getBoundingClientRect();

        if (itemRect.right <= listRect.left || itemRect.left >= listRect.right) {
          button.click();
        }
      });
    };

    advantagesList.addEventListener("scroll", closeHiddenItems, { passive: true });
    window.addEventListener("resize", () => {
      fitOpenItems();
      updateAdvantagesArrows();
      closeHiddenItems();
    });
    updateAdvantagesArrows();
  }

  const catalog = document.querySelector(".buildings-catalog");
  const catalogCards = catalog?.querySelector(".buildings-catalog__cards");
  const catalogPrev = catalog?.querySelector(".slider-controls__arrow--prev");
  const catalogNext = catalog?.querySelector(".slider-controls__arrow--next");

  if (catalogCards && catalogPrev && catalogNext && catalog.dataset.sliderInitialized !== "true") {
    catalog.dataset.sliderInitialized = "true";

    // Стрелки активны, только когда часть карточек не влезла
    const updateArrows = () => {
      const hasHiddenCards = catalogCards.scrollWidth - catalogCards.clientWidth > 1;

      catalogPrev.disabled = !hasHiddenCards;
      catalogNext.disabled = !hasHiddenCards;
    };

    // Листает на одну карточку. С последней переходит на первую, с первой — на последнюю
    const scrollCards = (direction) => {
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;
      // Шаг — ширина карточки плюс отступ между карточками
      const step =
        catalogCards.firstElementChild.getBoundingClientRect().width +
        parseFloat(getComputedStyle(catalogCards).columnGap);
      let left = (Math.round(catalogCards.scrollLeft / step) + direction) * step;

      if (direction > 0 && catalogCards.scrollLeft >= maxLeft - 1) {
        left = 0;
      } else if (direction < 0 && catalogCards.scrollLeft <= 1) {
        left = maxLeft;
      }

      catalogCards.scrollTo({ left, behavior: "smooth" });
    };

    catalogPrev.addEventListener("click", () => scrollCards(-1));
    catalogNext.addEventListener("click", () => scrollCards(1));

    // Свайп листает ленту сам, без JS. Здесь только круг:
    // свайп дальше последней карточки ведёт на первую, дальше первой — на последнюю
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartLeft = 0;

    catalogCards.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchStartLeft = catalogCards.scrollLeft;
      },
      { passive: true }
    );

    catalogCards.addEventListener("touchend", (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;

      // Короткое или вертикальное движение пальца — не свайп по ленте
      if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      if (deltaX < 0 && touchStartLeft >= maxLeft - 1) {
        scrollCards(1);
      } else if (deltaX > 0 && touchStartLeft <= 1) {
        scrollCards(-1);
      }
    });

    window.addEventListener("resize", updateArrows);
    updateArrows();
  }
}


/* Инициализация страницы «Цены». */
function initBuildingsPrices() {
  const tabs = document.querySelector(".buildings-agro__tabs");
  const toggle = tabs?.querySelector(".buildings-agro__tabs-toggle");
  if (tabs && toggle && tabs.dataset.initialized !== "true") {
    tabs.dataset.initialized = "true";

    const setExpanded = (isExpanded) => {
      tabs.classList.toggle("is-open", isExpanded);
      toggle.setAttribute("aria-expanded", String(isExpanded));
      toggle.setAttribute("aria-label", isExpanded ? "Закрыть разделы агрокомплекса" : "Открыть разделы агрокомплекса");
    };

    tabs.addEventListener("click", (event) => {
      if (!window.matchMedia("(max-width: 680px)").matches) {
        return;
      }

      const link = event.target.closest(".buildings-agro__tab");
      const isExpanded = tabs.classList.contains("is-open");

      // В закрытом меню видна только текущая вкладка: нажатие на неё открывает список, а не переходит по ссылке.
      // В открытом меню переход по любой вкладке закрывает список
      if (link && !isExpanded) {
        event.preventDefault();
      }

      setExpanded(!isExpanded);
    });

  }

  // Кнопка «Наверх» появляется, когда пролистали больше экрана
  const scrollTopButton = document.querySelector(".scroll-top");

  if (scrollTopButton && scrollTopButton.dataset.initialized !== "true") {
    scrollTopButton.dataset.initialized = "true";

    const updateScrollTop = () => {
      const isScrolled = window.scrollY > window.innerHeight * 2;

      scrollTopButton.classList.toggle("is-visible", isScrolled);
    };

    scrollTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", updateScrollTop, { passive: true });
    updateScrollTop();
  }

  // Таблицы цен переключаются по активной комбинации региона и типа кровли.
  const priceTable = document.querySelector(".buildings-prices .price-table");

  if (priceTable) {
    const pricePanels = [...priceTable.querySelectorAll("[data-price-table-panel]")];

    const updatePriceTablePanel = () => {
      const region = priceTable.querySelector(
        '.price-table__segmented[data-segmented="region"] .price-table__option.is-active'
      )?.dataset.filterValue;
      const roof = priceTable.querySelector(
        '.price-table__segmented[data-segmented="roof"] .price-table__option.is-active'
      )?.dataset.filterValue;

      const activePanel = pricePanels.find(
        (panel) => panel.dataset.region === region && panel.dataset.roof === roof
      );

      if (!activePanel) return;

      pricePanels.forEach((panel) => {
        const isActive = panel === activePanel;
        panel.hidden = !isActive;
        panel.setAttribute("aria-hidden", String(!isActive));
      });

      const summaryTitle = priceTable.querySelector(".price-table__mobile-summary-title");
      const summaryRoofNote = priceTable.querySelector("[data-price-table-mobile-roof-note]");

      if (summaryTitle) {
        summaryTitle.textContent = `${activePanel.dataset.vatLabel}. Поставка — ${activePanel.dataset.delivery}.`;
      }

      if (summaryRoofNote) {
        summaryRoofNote.textContent = `(Этаж-1, кран-балки — нет, тип конструкции — ${activePanel.dataset.roofDescription} с 1 пролётом)`;
      }
    };

    if (priceTable.dataset.pricePanelsInitialized !== "true") {
      priceTable.dataset.pricePanelsInitialized = "true";

      priceTable.addEventListener("price-table:filter-change", (event) => {
        if (event.detail?.type === "region" || event.detail?.type === "roof") {
          updatePriceTablePanel();
        }
      });
    }

    // Общий мобильный контроллер синхронизирует десктопные фильтры и мобильный диалог.
    window.initMobilePriceFilter?.(priceTable, { showDimensions: true });
    updatePriceTablePanel();
  }

  document.querySelectorAll("#app-main .accordion__btn").forEach((btn) => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    const body = document.getElementById(btn.getAttribute("aria-controls"));
    if (!body) return;

    const sync = (expanded) => {
      btn.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    sync(btn.getAttribute("aria-expanded") === "true");

    btn.addEventListener("click", () => {
      sync(btn.getAttribute("aria-expanded") !== "true");
    });
  });

  const advantages = document.querySelector(".buildings-advantages");
  const advantagesList = advantages?.querySelector(".buildings-advantages__list");
  const advantagesPrev = advantages?.querySelector(".slider-controls__arrow--prev");
  const advantagesNext = advantages?.querySelector(".slider-controls__arrow--next");

  if (advantagesList && advantagesPrev && advantagesNext && advantages.dataset.sliderInitialized !== "true") {
    advantages.dataset.sliderInitialized = "true";

    const isVertical = () => getComputedStyle(advantagesList).flexDirection === "column";

    // Стрелки активны, только когда часть пунктов не влезла
    const updateAdvantagesArrows = () => {
      const hasHiddenItems = isVertical()
        ? advantagesList.scrollHeight - advantagesList.clientHeight > 1
        : advantagesList.scrollWidth - advantagesList.clientWidth > 1;

      advantagesPrev.disabled = !hasHiddenItems;
      advantagesNext.disabled = !hasHiddenItems;
    };

    // Листает на один пункт. С последнего переходит на первый, с первого — на последний
    const scrollAdvantages = (direction) => {
      const side = isVertical() ? "top" : "left";
      const position = side === "top" ? advantagesList.scrollTop : advantagesList.scrollLeft;
      const max =
        side === "top"
          ? advantagesList.scrollHeight - advantagesList.clientHeight
          : advantagesList.scrollWidth - advantagesList.clientWidth;
      const listStart = advantagesList.getBoundingClientRect()[side];
      // Где начинается каждый видимый пункт внутри списка
      const starts = Array.from(advantagesList.children)
        .filter((item) => item.getClientRects().length)
        .map((item) => item.getBoundingClientRect()[side] - listStart + position);
      let target;

      if (direction > 0) {
        target = position >= max - 1 ? 0 : starts.find((start) => start > position + 1) ?? max;
      } else {
        target = position <= 1 ? max : starts.filter((start) => start < position - 1).pop() ?? 0;
      }

      advantagesList.scrollTo({ [side]: target, behavior: "smooth" });
    };

    advantagesPrev.addEventListener("click", () => scrollAdvantages(-1));
    advantagesNext.addEventListener("click", () => scrollAdvantages(1));

    // Раскрытая карточка может быть выше списка (больше 4 пунктов) — тогда список вырастает под неё,
    // чтобы текст не обрезался. Когда такие карточки свёрнуты, список снова высотой в 4 пункта
    const fitOpenItems = () => {
      advantagesList.style.maxHeight = "";

      if (!isVertical()) {
        return;
      }

      // Полная высота раскрытой карточки, даже если анимация ещё не закончилась
      const openHeights = Array.from(
        advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]'),
        (button) => {
          const item = button.closest(".buildings-advantages__item");
          const inner = item.querySelector(".accordion__inner");

          return item.offsetHeight + (inner ? inner.scrollHeight - inner.clientHeight : 0);
        }
      );
      const tallest = Math.max(0, ...openHeights);

      if (tallest > advantagesList.clientHeight) {
        advantagesList.style.maxHeight = `${tallest}px`;
      }
    };

    // Пока раскрытая карточка растёт (анимация аккордеона — 0.3s), прокручиваем список вместе с ней:
    // низ карточки не уходит за край списка, а её верх не уезжает выше списка
    const followItem = (item) => {
      const start = performance.now();

      const step = (now) => {
        const listRect = advantagesList.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const shift = Math.min(itemRect.bottom - listRect.bottom, itemRect.top - listRect.top);

        if (shift > 0) {
          advantagesList.scrollTop += shift;
        }

        if (now - start < 350) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    // На десктопе высота списка меняется вместе с карточкой (transition в CSS), а раскрытая карточка не уходит за край
    advantagesList.addEventListener("click", (event) => {
      const button = event.target.closest(".accordion__btn");

      if (!button || !isVertical()) {
        return;
      }

      fitOpenItems();

      if (button.getAttribute("aria-expanded") === "true") {
        followItem(button.closest(".buildings-advantages__item"));
      }
    });

    // На ≤1100 ряд карточек растягивается по высоте самой высокой карточки. Если раскрытая карточка ушла за край ленты,
    // под видимыми карточками остаётся пустое место. Поэтому раскрытые карточки за краем ленты сворачиваем
    const closeHiddenItems = () => {
      if (isVertical()) {
        return;
      }

      const listRect = advantagesList.getBoundingClientRect();

      advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((button) => {
        const itemRect = button.closest(".buildings-advantages__item").getBoundingClientRect();

        if (itemRect.right <= listRect.left || itemRect.left >= listRect.right) {
          button.click();
        }
      });
    };

    advantagesList.addEventListener("scroll", closeHiddenItems, { passive: true });
    window.addEventListener("resize", () => {
      fitOpenItems();
      updateAdvantagesArrows();
      closeHiddenItems();
    });
    updateAdvantagesArrows();
  }

  const catalog = document.querySelector(".buildings-catalog");
  const catalogCards = catalog?.querySelector(".buildings-catalog__cards");
  const catalogPrev = catalog?.querySelector(".slider-controls__arrow--prev");
  const catalogNext = catalog?.querySelector(".slider-controls__arrow--next");

  if (catalogCards && catalogPrev && catalogNext && catalog.dataset.sliderInitialized !== "true") {
    catalog.dataset.sliderInitialized = "true";

    // Стрелки активны, только когда часть карточек не влезла
    const updateArrows = () => {
      const hasHiddenCards = catalogCards.scrollWidth - catalogCards.clientWidth > 1;

      catalogPrev.disabled = !hasHiddenCards;
      catalogNext.disabled = !hasHiddenCards;
    };

    // Листает на одну карточку. С последней переходит на первую, с первой — на последнюю
    const scrollCards = (direction) => {
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;
      // Шаг — ширина карточки плюс отступ между карточками
      const step =
        catalogCards.firstElementChild.getBoundingClientRect().width +
        parseFloat(getComputedStyle(catalogCards).columnGap);
      let left = (Math.round(catalogCards.scrollLeft / step) + direction) * step;

      if (direction > 0 && catalogCards.scrollLeft >= maxLeft - 1) {
        left = 0;
      } else if (direction < 0 && catalogCards.scrollLeft <= 1) {
        left = maxLeft;
      }

      catalogCards.scrollTo({ left, behavior: "smooth" });
    };

    catalogPrev.addEventListener("click", () => scrollCards(-1));
    catalogNext.addEventListener("click", () => scrollCards(1));

    // Свайп листает ленту сам, без JS. Здесь только круг:
    // свайп дальше последней карточки ведёт на первую, дальше первой — на последнюю
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartLeft = 0;

    catalogCards.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchStartLeft = catalogCards.scrollLeft;
      },
      { passive: true }
    );

    catalogCards.addEventListener("touchend", (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;

      // Короткое или вертикальное движение пальца — не свайп по ленте
      if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      if (deltaX < 0 && touchStartLeft >= maxLeft - 1) {
        scrollCards(1);
      } else if (deltaX > 0 && touchStartLeft <= 1) {
        scrollCards(-1);
      }
    });

    window.addEventListener("resize", updateArrows);
    updateArrows();
  }
}


/* Инициализация страницы «Вопросы». */
function initBuildingsFaq() {
  const tabs = document.querySelector(".buildings-agro__tabs");
  const toggle = tabs?.querySelector(".buildings-agro__tabs-toggle");
  if (tabs && toggle && tabs.dataset.initialized !== "true") {
    tabs.dataset.initialized = "true";

    const setExpanded = (isExpanded) => {
      tabs.classList.toggle("is-open", isExpanded);
      toggle.setAttribute("aria-expanded", String(isExpanded));
      toggle.setAttribute("aria-label", isExpanded ? "Закрыть разделы агрокомплекса" : "Открыть разделы агрокомплекса");
    };

    tabs.addEventListener("click", (event) => {
      if (!window.matchMedia("(max-width: 680px)").matches) {
        return;
      }

      const link = event.target.closest(".buildings-agro__tab");
      const isExpanded = tabs.classList.contains("is-open");

      // В закрытом меню видна только текущая вкладка: нажатие на неё открывает список, а не переходит по ссылке.
      // В открытом меню переход по любой вкладке закрывает список
      if (link && !isExpanded) {
        event.preventDefault();
      }

      setExpanded(!isExpanded);
    });

    // Первый экран целиком ушёл вверх — меню прилипает к низу экрана
    const agro = tabs.closest(".buildings-agro");

    if (agro && "IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        tabs.classList.toggle("is-fixed", !entry.isIntersecting && entry.boundingClientRect.top < 0);
      }).observe(agro);
    }
  }

  // Кнопка «Наверх» появляется, когда пролистали больше экрана
  const scrollTopButton = document.querySelector(".scroll-top");

  if (scrollTopButton && scrollTopButton.dataset.initialized !== "true") {
    scrollTopButton.dataset.initialized = "true";

    const updateScrollTop = () => {
      const isScrolled = window.scrollY > window.innerHeight * 2;

      scrollTopButton.classList.toggle("is-visible", isScrolled);
      tabs?.classList.toggle("is-narrow", isScrolled);
    };

    scrollTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", updateScrollTop, { passive: true });
    updateScrollTop();
  }

  document.querySelectorAll(".accordion__btn").forEach((btn) => {
    if (btn.dataset.initialized === "true") return;
    btn.dataset.initialized = "true";

    const body = document.getElementById(btn.getAttribute("aria-controls"));
    if (!body) return;

    const sync = (expanded) => {
      btn.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    // В FAQ одновременно может быть открыт только один пункт.
    const exclusiveList = btn.closest(".home-faq__list");

    const closeOtherItems = () => {
      if (!exclusiveList) return;

      exclusiveList.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((openBtn) => {
        if (openBtn === btn) return;

        openBtn.setAttribute("aria-expanded", "false");
        document.getElementById(openBtn.getAttribute("aria-controls"))?.classList.remove("is-open");
      });
    };

    const isInitiallyExpanded = btn.getAttribute("aria-expanded") === "true";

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
    });
  });

  const advantages = document.querySelector(".buildings-advantages");
  const advantagesList = advantages?.querySelector(".buildings-advantages__list");
  const advantagesPrev = advantages?.querySelector(".slider-controls__arrow--prev");
  const advantagesNext = advantages?.querySelector(".slider-controls__arrow--next");

  if (advantagesList && advantagesPrev && advantagesNext && advantages.dataset.sliderInitialized !== "true") {
    advantages.dataset.sliderInitialized = "true";

    const isVertical = () => getComputedStyle(advantagesList).flexDirection === "column";

    // Стрелки активны, только когда часть пунктов не влезла
    const updateAdvantagesArrows = () => {
      const hasHiddenItems = isVertical()
        ? advantagesList.scrollHeight - advantagesList.clientHeight > 1
        : advantagesList.scrollWidth - advantagesList.clientWidth > 1;

      advantagesPrev.disabled = !hasHiddenItems;
      advantagesNext.disabled = !hasHiddenItems;
    };

    // Листает на один пункт. С последнего переходит на первый, с первого — на последний
    const scrollAdvantages = (direction) => {
      const side = isVertical() ? "top" : "left";
      const position = side === "top" ? advantagesList.scrollTop : advantagesList.scrollLeft;
      const max =
        side === "top"
          ? advantagesList.scrollHeight - advantagesList.clientHeight
          : advantagesList.scrollWidth - advantagesList.clientWidth;
      const listStart = advantagesList.getBoundingClientRect()[side];
      // Где начинается каждый видимый пункт внутри списка
      const starts = Array.from(advantagesList.children)
        .filter((item) => item.getClientRects().length)
        .map((item) => item.getBoundingClientRect()[side] - listStart + position);
      let target;

      if (direction > 0) {
        target = position >= max - 1 ? 0 : starts.find((start) => start > position + 1) ?? max;
      } else {
        target = position <= 1 ? max : starts.filter((start) => start < position - 1).pop() ?? 0;
      }

      advantagesList.scrollTo({ [side]: target, behavior: "smooth" });
    };

    advantagesPrev.addEventListener("click", () => scrollAdvantages(-1));
    advantagesNext.addEventListener("click", () => scrollAdvantages(1));

    // Раскрытая карточка может быть выше списка (больше 4 пунктов) — тогда список вырастает под неё,
    // чтобы текст не обрезался. Когда такие карточки свёрнуты, список снова высотой в 4 пункта
    const fitOpenItems = () => {
      advantagesList.style.maxHeight = "";

      if (!isVertical()) {
        return;
      }

      // Полная высота раскрытой карточки, даже если анимация ещё не закончилась
      const openHeights = Array.from(
        advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]'),
        (button) => {
          const item = button.closest(".buildings-advantages__item");
          const inner = item.querySelector(".accordion__inner");

          return item.offsetHeight + (inner ? inner.scrollHeight - inner.clientHeight : 0);
        }
      );
      const tallest = Math.max(0, ...openHeights);

      if (tallest > advantagesList.clientHeight) {
        advantagesList.style.maxHeight = `${tallest}px`;
      }
    };

    // Пока раскрытая карточка растёт (анимация аккордеона — 0.3s), прокручиваем список вместе с ней:
    // низ карточки не уходит за край списка, а её верх не уезжает выше списка
    const followItem = (item) => {
      const start = performance.now();

      const step = (now) => {
        const listRect = advantagesList.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const shift = Math.min(itemRect.bottom - listRect.bottom, itemRect.top - listRect.top);

        if (shift > 0) {
          advantagesList.scrollTop += shift;
        }

        if (now - start < 350) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    // На десктопе высота списка меняется вместе с карточкой (transition в CSS), а раскрытая карточка не уходит за край
    advantagesList.addEventListener("click", (event) => {
      const button = event.target.closest(".accordion__btn");

      if (!button || !isVertical()) {
        return;
      }

      fitOpenItems();

      if (button.getAttribute("aria-expanded") === "true") {
        followItem(button.closest(".buildings-advantages__item"));
      }
    });

    // На ≤1100 ряд карточек растягивается по высоте самой высокой карточки. Если раскрытая карточка ушла за край ленты,
    // под видимыми карточками остаётся пустое место. Поэтому раскрытые карточки за краем ленты сворачиваем
    const closeHiddenItems = () => {
      if (isVertical()) {
        return;
      }

      const listRect = advantagesList.getBoundingClientRect();

      advantagesList.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((button) => {
        const itemRect = button.closest(".buildings-advantages__item").getBoundingClientRect();

        if (itemRect.right <= listRect.left || itemRect.left >= listRect.right) {
          button.click();
        }
      });
    };

    advantagesList.addEventListener("scroll", closeHiddenItems, { passive: true });
    window.addEventListener("resize", () => {
      fitOpenItems();
      updateAdvantagesArrows();
      closeHiddenItems();
    });
    updateAdvantagesArrows();
  }

  const catalog = document.querySelector(".buildings-catalog");
  const catalogCards = catalog?.querySelector(".buildings-catalog__cards");
  const catalogPrev = catalog?.querySelector(".slider-controls__arrow--prev");
  const catalogNext = catalog?.querySelector(".slider-controls__arrow--next");

  if (catalogCards && catalogPrev && catalogNext && catalog.dataset.sliderInitialized !== "true") {
    catalog.dataset.sliderInitialized = "true";

    // Стрелки активны, только когда часть карточек не влезла
    const updateArrows = () => {
      const hasHiddenCards = catalogCards.scrollWidth - catalogCards.clientWidth > 1;

      catalogPrev.disabled = !hasHiddenCards;
      catalogNext.disabled = !hasHiddenCards;
    };

    // Листает на одну карточку. С последней переходит на первую, с первой — на последнюю
    const scrollCards = (direction) => {
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;
      // Шаг — ширина карточки плюс отступ между карточками
      const step =
        catalogCards.firstElementChild.getBoundingClientRect().width +
        parseFloat(getComputedStyle(catalogCards).columnGap);
      let left = (Math.round(catalogCards.scrollLeft / step) + direction) * step;

      if (direction > 0 && catalogCards.scrollLeft >= maxLeft - 1) {
        left = 0;
      } else if (direction < 0 && catalogCards.scrollLeft <= 1) {
        left = maxLeft;
      }

      catalogCards.scrollTo({ left, behavior: "smooth" });
    };

    catalogPrev.addEventListener("click", () => scrollCards(-1));
    catalogNext.addEventListener("click", () => scrollCards(1));

    // Свайп листает ленту сам, без JS. Здесь только круг:
    // свайп дальше последней карточки ведёт на первую, дальше первой — на последнюю
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartLeft = 0;

    catalogCards.addEventListener(
      "touchstart",
      (event) => {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        touchStartLeft = catalogCards.scrollLeft;
      },
      { passive: true }
    );

    catalogCards.addEventListener("touchend", (event) => {
      const deltaX = event.changedTouches[0].clientX - touchStartX;
      const deltaY = event.changedTouches[0].clientY - touchStartY;
      const maxLeft = catalogCards.scrollWidth - catalogCards.clientWidth;

      // Короткое или вертикальное движение пальца — не свайп по ленте
      if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY)) {
        return;
      }

      if (deltaX < 0 && touchStartLeft >= maxLeft - 1) {
        scrollCards(1);
      } else if (deltaX > 0 && touchStartLeft <= 1) {
        scrollCards(-1);
      }
    });

    window.addEventListener("resize", updateArrows);
    updateArrows();
  }

}


/*
 * Единый оркестратор раздела «Быстровозводимые здания».
 * Общие блоки инициализируются один раз, уникальные панели — при первом открытии.
 */
const BUILDINGS_TAB_TITLES = {
  description: "Быстровозводимые здания",
  characteristics: "Характеристики быстровозводимых зданий",
  "why-pk-vesta": "Почему PK Vesta",
  comparison: "Сравнение",
  prices: "Цены",
  faq: "Вопросы"
};

const BUILDINGS_TAB_INITIALIZERS = {
  description: null,
  characteristics: initBuildingsCharacteristics,
  "why-pk-vesta": initBuildingsWhyPkVesta,
  comparison: initBuildingsComparison,
  prices: initBuildingsPrices,
  faq: initBuildingsFaq
};

let buildingsCurrentShell = null;
let buildingsInitializedTabs = new Set();

function initBuildings(initialTab = "description") {
  const shell = document.querySelector(".buildings-agro");
  const tabs = shell?.querySelector(".buildings-agro__tabs");

  if (shell !== buildingsCurrentShell) {
    buildingsCurrentShell = shell;
    buildingsInitializedTabs = new Set();
  }

  // Не допускаем подключения старых обработчиков навигации из вложенных инициализаторов.
  if (tabs) {
    tabs.dataset.initialized = "true";
  }

  // Описание и общие секции используют исходную проверенную реализацию.
  // Остальные пять панелей подключаются отдельно при первом открытии.
  initBuildingsBase();
  buildingsInitializedTabs.add("description");

  initBuildingsTabNavigation(shell, tabs);
  setBuildingsTab(initialTab);
}

function initBuildingsTabNavigation(shell, tabs) {
  if (!shell || !tabs || tabs.dataset.buildingsNavigationInitialized === "true") {
    return;
  }

  tabs.dataset.buildingsNavigationInitialized = "true";

  const toggle = tabs.querySelector(".buildings-agro__tabs-toggle");
  const setExpanded = (expanded) => {
    tabs.classList.toggle("is-open", expanded);
    toggle?.setAttribute("aria-expanded", String(expanded));
    toggle?.setAttribute(
      "aria-label",
      expanded ? "Закрыть разделы агрокомплекса" : "Открыть разделы агрокомплекса"
    );
  };

  setExpanded(false);

  tabs.addEventListener("click", (event) => {
    const toggleButton = event.target.closest(".buildings-agro__tabs-toggle");

    if (toggleButton) {
      event.preventDefault();
      setExpanded(!tabs.classList.contains("is-open"));
      return;
    }

    const link = event.target.closest(".buildings-agro__tab");

    if (!link || !window.matchMedia("(max-width: 680px)").matches) {
      return;
    }

    if (!tabs.classList.contains("is-open")) {
      // В закрытом мобильном меню первый клик раскрывает список.
      event.preventDefault();
      setExpanded(true);
      return;
    }

    // Выбор раздела закрывает список, не блокируя переход по ссылке.
    setExpanded(false);
  });

  tabs.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && tabs.classList.contains("is-open")) {
      setExpanded(false);
      toggle?.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (!window.matchMedia("(max-width: 680px)").matches) {
      setExpanded(false);
    }
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      tabs.classList.toggle(
        "is-fixed",
        !entry.isIntersecting && entry.boundingClientRect.top < 0
      );
    }).observe(shell);
  }
}

function setBuildingsTab(tabName = "description") {
  const tab = Object.prototype.hasOwnProperty.call(BUILDINGS_TAB_INITIALIZERS, tabName)
    ? tabName
    : "description";
  const shell = document.querySelector(".buildings-agro");
  const tabs = shell?.querySelector(".buildings-agro__tabs");

  if (!shell || !tabs) {
    return;
  }

  const links = Array.from(tabs.querySelectorAll(".buildings-agro__tab"));
  const panels = Array.from(
    document.querySelectorAll("[data-buildings-tab-panel]")
  );
  const activeLink = links.find((link) => link.dataset.buildingsTab === tab);
  const activePanel = panels.find((panel) => panel.dataset.buildingsTabPanel === tab);

  if (!activeLink || !activePanel) {
    return;
  }

  panels.forEach((panel) => {
    panel.hidden = panel !== activePanel;
  });

  links.forEach((link) => {
    const active = link === activeLink;
    link.classList.toggle("is-active", active);

    if (active) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  if (!buildingsInitializedTabs.has(tab)) {
    buildingsInitializedTabs.add(tab);
    BUILDINGS_TAB_INITIALIZERS[tab]?.();
  }

  document.title = `pkVesta — ${BUILDINGS_TAB_TITLES[tab]}`;

  // Пересчитываем геометрию слайдеров и адаптивных блоков уже после показа панели.
  requestAnimationFrame(() => {
    window.dispatchEvent(new Event("resize"));
  });
}

window.setBuildingsTab = setBuildingsTab;
