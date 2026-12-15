function initContacts() {
  const downloadLink = document.querySelector(".contacts__download");

  if (downloadLink) {
    // Replace the temporary Figma reference with the official requisites PDF URL when it is available.
    downloadLink.addEventListener("click", (event) => {
      if (downloadLink.href.includes("figma.com/design/")) {
        event.preventDefault();
      }
    });
  }

  const representations = document.querySelector(".contacts-representations");
  if (representations) {
    const filters = Array.from(representations.querySelectorAll(".contacts-representations__filter"));
    const cards = Array.from(representations.querySelectorAll(".contacts-representations__card"));
    const moreButton = representations.querySelector(".contacts-representations__more");
    const moreButtonLabel = moreButton?.querySelector("span");
    let isExpanded = false;

    const updateExpandableCards = () => {
      cards.forEach((card) => {
        card.classList.remove("is-overflow", "is-overflow-compact");
      });

      if (!moreButton) {
        return;
      }

      const visibleCards = cards.filter((card) => !card.hidden);

      visibleCards.forEach((card, index) => {
        card.classList.toggle("is-overflow", index >= 6);
        card.classList.toggle("is-overflow-compact", index >= 4);
      });
    };

    const updateMoreButton = () => {
      if (!moreButton) {
        return;
      }

      if (moreButtonLabel) {
        moreButtonLabel.textContent = isExpanded ? "Свернуть" : "Показать еще";
      }

      moreButton.setAttribute("aria-expanded", String(isExpanded));
      moreButton.classList.toggle("is-expanded", isExpanded);
      representations.classList.toggle("is-expanded", isExpanded);
    };

    filters.forEach((filter) => {
      filter.addEventListener("click", () => {
        const selectedCountry = filter.dataset.country;

        filters.forEach((item) => {
          const isActive = item === filter;
          item.classList.toggle("is-active", isActive);
          item.setAttribute("aria-pressed", String(isActive));
        });

        cards.forEach((card) => {
          card.hidden = selectedCountry !== "all" && card.dataset.country !== selectedCountry;
        });

        isExpanded = false;
        updateExpandableCards();
        updateMoreButton();
      });
    });

    updateExpandableCards();
    updateMoreButton();

    if (moreButton) {
      moreButton.addEventListener("click", () => {
        isExpanded = !isExpanded;
        updateMoreButton();
      });
    }
  }
}
