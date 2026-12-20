function initFaq() {
  const faq = document.querySelector(".press-faq");
  if (!faq || faq.dataset.initialized === "true") return;
  faq.dataset.initialized = "true";

  const categories = faq.querySelectorAll(".press-faq__category");
  const panels = document.querySelectorAll(".press-faq-content");
  const allPanel = document.querySelector('.press-faq-content[data-category="all"]');
  const companyGroup = document.querySelector(".press-company-faq-group");

  if (!allPanel) return;

  const allContent = allPanel.querySelector(".press-faq-content__inner");

  const groups = Array.from(panels)
    .filter((panel) => panel !== allPanel)
    .flatMap((panel) => Array.from(panel.querySelectorAll(".press-faq-group")));

  groups.forEach((group, groupIndex) => {
    const clone = group.cloneNode(true);
    const idMap = new Map();

    clone.querySelectorAll("[data-initialized]").forEach((element) => {
      element.removeAttribute("data-initialized");
    });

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
          .split(/\s+/)
          .map((id) => idMap.get(id) || id)
          .join(" ");

        element.setAttribute(attribute, updatedValue);
      });
    });

    allContent.append(clone);
  });

  window.initAccordion?.(allContent);

  const sections = [...panels, companyGroup].filter(Boolean);

  function closeOpenAnswers(exceptButton = null) {
    sections.forEach((section) => {
      section.querySelectorAll('.accordion__btn[aria-expanded="true"]').forEach((button) => {
        if (button !== exceptButton) button.click();
      });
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

      closeOpenAnswers();
    });
  });

  sections.forEach((section) => {
      section.addEventListener("click", (event) => {
      const showMoreButton = event.target.closest(".press-faq-item__show-more");
      if (!showMoreButton || !section.contains(showMoreButton)) return;

      const item = showMoreButton.closest(".press-faq-item");
      if (!item) return;

      const isExpanded = item.classList.toggle("press-faq-item--show-all");
      showMoreButton.setAttribute("aria-expanded", String(isExpanded));

      const label = showMoreButton.querySelector("span");
      if (label) label.textContent = isExpanded ? "Скрыть" : "Показать еще";
    });
  });
}
