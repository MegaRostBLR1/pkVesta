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

function initLaser() {
  initLaserAccordions();
  
  document.querySelectorAll(".laser-work-with-us").forEach((root) => {
    const cards = root.querySelector(".laser-work-with-us__cards");
    const previous = root.querySelector(".laser-work-with-us__arrow--previous");
    const next = root.querySelector(".laser-work-with-us__arrow--next");
    const pagination = Array.from(root.querySelectorAll(".laser-work-with-us__pagination li"));

    if (!cards || !previous || !next || !pagination.length || cards.dataset.initialized === "true") return;
    cards.dataset.initialized = "true";

    const items = Array.from(cards.querySelectorAll(".laser-work-with-us__card"));
    if (!items.length) return;

    const getActiveIndex = () => {
      const scrollPosition = cards.scrollLeft;
      return items.reduce((activeIndex, item, index) => {
        const currentDistance = Math.abs(items[activeIndex].offsetLeft - cards.offsetLeft - scrollPosition);
        const nextDistance = Math.abs(item.offsetLeft - cards.offsetLeft - scrollPosition);
        return nextDistance < currentDistance ? index : activeIndex;
      }, 0);
    };

    const updateNavigation = () => {
      const activeIndex = getActiveIndex();
      const canScroll = cards.scrollWidth > cards.clientWidth + 1;

      previous.disabled = !canScroll || activeIndex === 0;
      next.disabled = !canScroll || activeIndex === items.length - 1;

      pagination.forEach((page, index) => {
        if (index === activeIndex) {
          page.classList.add("is-active");
          page.setAttribute("aria-current", "page");
        } else {
          page.classList.remove("is-active");
          page.removeAttribute("aria-current");
        }
      });
    };

    previous.addEventListener("click", () => {
      const activeIndex = getActiveIndex();
      const target = items[Math.max(0, activeIndex - 1)];
      cards.scrollTo({ left: target.offsetLeft - cards.offsetLeft, behavior: "smooth" });
    });

    next.addEventListener("click", () => {
      const activeIndex = getActiveIndex();
      const target = items[Math.min(items.length - 1, activeIndex + 1)];
      cards.scrollTo({ left: target.offsetLeft - cards.offsetLeft, behavior: "smooth" });
    });

    cards.addEventListener("scroll", updateNavigation, { passive: true });
    window.addEventListener("resize", updateNavigation);
    updateNavigation();
  });

  const calculator = document.querySelector(".laser-calculator");
  const summary = calculator?.querySelector(".laser-calculator__mobile-summary");
  const dialog = calculator?.querySelector(".laser-calculator__mobile-dialog");

  if (summary && dialog && summary.dataset.initialized !== "true") {
    summary.dataset.initialized = "true";
    const closeButtons = dialog.querySelectorAll(".laser-calculator__mobile-close, .laser-calculator__mobile-back");
    let previousFocus = null;

    const closeDialog = () => {
      if (dialog.hidden) return;
      dialog.hidden = true;
      document.body.classList.remove("laser-calculator-dialog-open");
      summary.setAttribute("aria-expanded", "false");
      if (previousFocus) previousFocus.focus();
    };

    const openDialog = () => {
      if (window.matchMedia("(min-width: 681px)").matches) return;
      previousFocus = document.activeElement;
      dialog.hidden = false;
      document.body.classList.add("laser-calculator-dialog-open");
      summary.setAttribute("aria-expanded", "true");
      dialog.querySelector(".laser-calculator__mobile-close")?.focus();
    };

    summary.setAttribute("aria-expanded", "false");
    summary.addEventListener("click", openDialog);
    closeButtons.forEach((button) => button.addEventListener("click", closeDialog));

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });

    dialog.addEventListener("click", (event) => {
      const option = event.target.closest(".laser-calculator__mobile-option");
      if (option) {
        const group = option.closest(".laser-calculator__mobile-options");
        group?.querySelectorAll(".laser-calculator__mobile-option").forEach((item) => {
          const selected = item === option;
          item.classList.toggle("is-selected", selected);
          item.setAttribute("aria-pressed", String(selected));
        });
        return;
      }

      const moreButton = event.target.closest(".laser-calculator__mobile-more");
      if (moreButton) {
        const options = moreButton.previousElementSibling;
        const expanded = moreButton.getAttribute("aria-expanded") === "true";
        options?.querySelectorAll("[data-extra-option]").forEach((option) => {
          option.hidden = expanded;
        });
        moreButton.setAttribute("aria-expanded", String(!expanded));
        moreButton.firstChild.textContent = expanded ? "Показать еще" : "Скрыть";
      }
    });

    document.addEventListener("keydown", (event) => {
      if (dialog.hidden) return;
      if (event.key === "Escape") {
        closeDialog();
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = Array.from(
        dialog.querySelectorAll("button:not([hidden]), [href], input:not([disabled])")
      ).filter((element) => element.getAttribute("aria-hidden") !== "true");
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
