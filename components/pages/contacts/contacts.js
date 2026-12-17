function initContacts() {
  function initRequisitesDownload() {
    const downloadLink = document.querySelector(".contacts__download");

    if (!downloadLink) {
      return;
    }

    // Replace the temporary Figma reference with the official requisites PDF URL when it is available.
    downloadLink.addEventListener("click", (event) => {
      if (downloadLink.href.includes("figma.com/design/")) {
        event.preventDefault();
      }
    });
  }

  function initRepresentations() {
    const section = document.querySelector(".contacts-representations");

    if (!section) {
      return;
    }

    const filters = section.querySelectorAll(".contacts-representations__filter");
    const cards = section.querySelectorAll(".contacts-representations__card");
    const moreButton = section.querySelector(".contacts-representations__more");
    const moreButtonLabel = moreButton?.querySelector("span");

    const setExpanded = (isExpanded) => {
      section.classList.toggle("is-expanded", isExpanded);

      if (!moreButton) {
        return;
      }

      moreButton.setAttribute("aria-expanded", String(isExpanded));

      if (moreButtonLabel) {
        moreButtonLabel.textContent = isExpanded ? "Свернуть" : "Показать еще";
      }
    };

    filters.forEach((filter) => {
      filter.addEventListener("click", () => {
        const selectedCountry = filter.dataset.country || "all";

        filters.forEach((item) => {
          const isActive = item === filter;
          item.classList.toggle("is-active", isActive);
          item.setAttribute("aria-pressed", String(isActive));
        });

        cards.forEach((card) => {
          card.hidden = selectedCountry !== "all" && card.dataset.country !== selectedCountry;
        });

        setExpanded(false);
      });
    });

    moreButton?.addEventListener("click", () => {
      setExpanded(!section.classList.contains("is-expanded"));
    });

    setExpanded(false);
  }

  initRequisitesDownload();
  initRepresentations();
}
