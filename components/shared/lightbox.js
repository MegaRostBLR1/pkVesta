(() => {
  "use strict";

  const OVERLAY_SELECTOR = ".photo-lightbox-overlay";
  const TRIGGER_SELECTOR = ".zoom-button";
  const boundOverlays = new WeakSet();
  let current = null;

  function findOverlay() {
    return (
      Array.from(document.querySelectorAll(OVERLAY_SELECTOR)).find((overlay) => !overlay.closest(".photo-gallery")) ||
      null
    );
  }

  function getFocusable(overlay) {
    return Array.from(overlay.querySelectorAll("a[href], button:not([disabled])")).filter(
      (element) => element.getClientRects().length
    );
  }

  function closeLightbox() {
    if (!current) {
      return;
    }

    const { overlay, opener, bodyOverflow } = current;

    current = null;
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = bodyOverflow;

    if (opener?.hasAttribute("aria-expanded")) {
      opener.setAttribute("aria-expanded", "false");
    }

    if (opener?.isConnected) {
      opener.focus();
    }
  }

  function bindOverlay(overlay) {
    if (boundOverlays.has(overlay)) {
      return;
    }

    boundOverlays.add(overlay);

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay || event.target.closest(".photo-lightbox__close")) {
        event.stopPropagation();
        closeLightbox();
      }
    });

    overlay.addEventListener("keydown", (event) => {
      if (current?.overlay !== overlay) {
        return;
      }

      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeLightbox();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      event.stopPropagation();

      const focusable = getFocusable(overlay);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (!first) {
        event.preventDefault();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  function releaseDetached() {
    if (current && !current.overlay.isConnected) {
      document.body.style.overflow = current.bodyOverflow;
      current = null;
    }
  }

  function openLightbox(image, opener = null) {
    releaseDetached();

    const overlay = findOverlay();
    const lightboxImage = overlay?.querySelector(".photo-lightbox__image");
    const lightboxCaption = overlay?.querySelector(".photo-lightbox__caption");

    if (!image || !overlay || !lightboxImage) {
      return;
    }

    closeLightbox();
    bindOverlay(overlay);

    lightboxImage.src = image.dataset.fullSrc || image.getAttribute("src");
    lightboxImage.alt = image.alt;

    if (lightboxCaption) {
      lightboxCaption.textContent = image.dataset.caption || "";
      lightboxCaption.hidden = !image.dataset.caption;
    }

    current = { overlay, opener, bodyOverflow: document.body.style.overflow };
    overlay.classList.add("active");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (opener?.hasAttribute("aria-expanded")) {
      opener.setAttribute("aria-expanded", "true");
    }

    overlay.querySelector(".photo-lightbox__close")?.focus();
  }

  function initLightbox() {
    releaseDetached();

    const overlay = findOverlay();

    if (overlay) {
      bindOverlay(overlay);
    }
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target instanceof Element ? event.target.closest(TRIGGER_SELECTOR) : null;
    const image = trigger?.parentElement?.querySelector("img");

    if (image) {
      openLightbox(image, trigger);
    }
  });

  window.addEventListener("hashchange", closeLightbox);

  window.initLightbox = initLightbox;
  window.openLightbox = openLightbox;
})();
