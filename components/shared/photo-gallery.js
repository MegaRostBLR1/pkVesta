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

    if (
      photos.length === 0 ||
      slides.length !== 3 ||
      slideImages.some((image) => !image) ||
      !previousButton ||
      !nextButton ||
      !pagination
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
        image.dataset.caption = photo.dataset.caption || "";
        image.dataset.fullSrc = photo.dataset.fullSrc || photo.getAttribute("src");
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

    render();
  });
}

window.initPhotoGallery = initPhotoGallery;
