function initFaq() {
  const faq = document.querySelector(".press-faq");
  if (!faq || faq.dataset.initialized === "true") return;
  faq.dataset.initialized = "true";

  const categories = faq.querySelectorAll(".press-faq__category");
  const panels = document.querySelectorAll(".press-faq-content");
  const allPanel = document.querySelector('.press-faq-content[data-category="all"]');

  if (!allPanel) return;

  const allContent = allPanel.querySelector(".press-faq-content__inner");

  const groups = Array.from(panels)
    .filter((panel) => panel !== allPanel)
    .flatMap((panel) => Array.from(panel.querySelectorAll(".press-faq-group")))
    .sort((first, second) => {
      const firstIsCompany = first.classList.contains("press-company-faq-group");
      const secondIsCompany = second.classList.contains("press-company-faq-group");
      return Number(firstIsCompany) - Number(secondIsCompany);
    });

  groups.forEach((group, groupIndex) => {
    const clone = group.cloneNode(true);
    const idMap = new Map();

    clone.querySelectorAll("[id]").forEach((element) => {
      const newId = `all-${element.id}-${groupIndex}`;
      idMap.set(element.id, newId);
      element.id = newId;
    });

    clone.querySelectorAll("[aria-controls], [aria-labelledby]").forEach((element) => {
      ["aria-controls", "aria-labelledby"].forEach((attribute) => {
        const value = element.getAttribute(attribute);
        if (!value) return;

        const updatedValue = value
          .split(/\\s+/)
          .map((id) => idMap.get(id) || id)
          .join(" ");

        element.setAttribute(attribute, updatedValue);
      });
    });

    allContent.append(clone);
  });

  function closeAllAnswers(exceptButton = null) {
    document.querySelectorAll(".press-faq-content .accordion__btn").forEach((button) => {
      if (button === exceptButton) return;

      button.setAttribute("aria-expanded", "false");
      const answer = document.getElementById(button.getAttribute("aria-controls"));
      if (answer) answer.hidden = true;
    });
  }

  categories.forEach((category) => {
    category.addEventListener("click", () => {
      const selectedCategory = category.dataset.category;

      categories.forEach((item) => {
        const isActive = item === category;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      panels.forEach((panel) => {
        panel.hidden = panel.dataset.category !== selectedCategory;
      });

      closeAllAnswers();
    });
  });

  panels.forEach((panel) => {
    panel.addEventListener("click", (event) => {
      const accordionButton = event.target.closest(".accordion__btn");

      if (accordionButton && panel.contains(accordionButton)) {
        const isExpanded = accordionButton.getAttribute("aria-expanded") === "true";

        if (!isExpanded) closeAllAnswers(accordionButton);

        accordionButton.setAttribute("aria-expanded", String(!isExpanded));
        const answer = document.getElementById(accordionButton.getAttribute("aria-controls"));
        if (answer) answer.hidden = isExpanded;
        return;
      }

      const showMoreButton = event.target.closest(".press-faq-item__show-more");

      if (showMoreButton && panel.contains(showMoreButton)) {
        const item = showMoreButton.closest(".press-faq-item");
        if (!item) return;

        const isExpanded = item.classList.toggle("press-faq-item--show-all");
        showMoreButton.setAttribute("aria-expanded", String(isExpanded));

        const label = showMoreButton.querySelector("span");
        if (label) label.textContent = isExpanded ? "Скрыть" : "Показать еще";
      }
    });
  });
}
