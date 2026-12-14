function initPhotoGallery(scope = document) {
  const galleries = scope.querySelectorAll(".photo-gallery");

  galleries.forEach((gallery) => {
    if (gallery.dataset.initialized === "true") {
      return;
    }

    const photos = Array.from(gallery.querySelectorAll(".photo-gallery__photos img"));
    const slides = Array.from(gallery.querySelectorAll("[data-gallery-slide]"));
    const slideImages = slides.map((slide) => slide.querySelector("img"));
    const previousButton = gallery.querySelector("[data-gallery-prev]");
    const nextButton = gallery.querySelector("[data-gallery-next]");
    const pagination = gallery.querySelector(".slider-controls__pagination");
    const zoomButton = gallery.querySelector(".photo-gallery__zoom");
    const lightbox = gallery.querySelector(".photo-lightbox-overlay, .photo-gallery__lightbox");
    const isOverlayLightbox = lightbox?.classList.contains("modal-overlay");
    const lightboxImage = lightbox?.querySelector(
      isOverlayLightbox ? ".photo-lightbox__image" : ".photo-gallery__lightbox-image"
    );
    const lightboxCaption = lightbox?.querySelector(".photo-lightbox__caption");
    const lightboxClose = lightbox?.querySelector("[data-popup-close]");

    if (
      photos.length === 0 ||
      slides.length !== 3 ||
      slideImages.some((image) => !image) ||
      !previousButton ||
      !nextButton ||
      !pagination ||
      !zoomButton ||
      !lightbox ||
      !lightboxImage ||
      (isOverlayLightbox && !lightboxClose) ||
      (!isOverlayLightbox && typeof lightbox.showModal !== "function")
    ) {
      return;
    }

    gallery.dataset.initialized = "true";
    let activeIndex = 0;

    pagination.innerHTML = photos
      .map(() => '<span class="slider-controls__dot" aria-hidden="true"></span>')
      .join("");

    const render = () => {
      [-1, 0, 1].forEach((offset, slideIndex) => {
        const photoIndex = (activeIndex + offset + photos.length) % photos.length;
        const photo = photos[photoIndex];
        const image = slideImages[slideIndex];

        image.src = photo.getAttribute("src");
        image.alt = photo.alt;
      });

      pagination.setAttribute("aria-label", `Слайд ${activeIndex + 1} из ${photos.length}`);

      Array.from(pagination.children).forEach((dot, dotIndex) => {
        dot.classList.toggle("slider-controls__dot--active", dotIndex === activeIndex);
      });
    };

    const move = (direction) => {
      activeIndex = (activeIndex + direction + photos.length) % photos.length;
      render();
    };

    previousButton.disabled = photos.length < 2;
    nextButton.disabled = photos.length < 2;

    previousButton.addEventListener("click", () => move(-1));
    nextButton.addEventListener("click", () => move(1));

    let lightboxOpener = null;

    const restoreLightboxFocus = () => {
      lightboxOpener?.focus();
      lightboxOpener = null;
    };

    const closeLightbox = () => {
      if (isOverlayLightbox) {
        if (!lightbox.classList.contains("active")) {
          return;
        }

        lightbox.classList.remove("active");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        restoreLightboxFocus();
        return;
      }

      if (lightbox.open) {
        lightbox.close();
      }
    };

    zoomButton.addEventListener("click", () => {
      const activePhoto = photos[activeIndex];

      lightboxImage.src = activePhoto.getAttribute("src");
      lightboxImage.alt = activePhoto.alt;

      if (lightboxCaption) {
        lightboxCaption.textContent = activePhoto.dataset.caption || activePhoto.alt;
        lightboxCaption.hidden = !lightboxCaption.textContent;
      }

      lightboxOpener = zoomButton;

      if (isOverlayLightbox) {
        lightbox.classList.add("active");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        lightboxClose.focus();
      } else {
        lightbox.showModal();
      }
    });

    lightbox.addEventListener("click", (event) => {
      if (
        (isOverlayLightbox && (event.target === lightbox || event.target.closest("[data-popup-close]"))) ||
        (!isOverlayLightbox && event.target === lightbox)
      ) {
        closeLightbox();
      }
    });

    if (isOverlayLightbox) {
      lightbox.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          closeLightbox();
        }
      });
    } else {
      lightbox.addEventListener("close", restoreLightboxFocus);
    }

    render();
  });
}

window.initPhotoGallery = initPhotoGallery;
