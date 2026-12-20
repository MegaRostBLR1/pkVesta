(() => {
  "use strict";

  const BUTTON_SELECTOR = ".accordion__btn";
  const MULTIPLE_OPEN = ".app-footer";
  const entries = new WeakMap();

  function getItem(button, body) {
    let item = button.parentElement;

    while (item && !item.contains(body)) {
      item = item.parentElement;
    }

    return item;
  }

  function isExpanded(button) {
    return button.getAttribute("aria-expanded") === "true";
  }

  function setExpanded(button, expanded, notify) {
    button.setAttribute("aria-expanded", String(expanded));
    entries.get(button).body.classList.toggle("is-open", expanded);

    if (notify) {
      button.dispatchEvent(new CustomEvent("accordion:change", { bubbles: true, detail: { expanded } }));
    }
  }

  function getNeighbours(button) {
    const group = entries.get(button).item?.parentElement;

    if (!group || button.closest(MULTIPLE_OPEN)) {
      return [];
    }

    return Array.from(group.querySelectorAll(BUTTON_SELECTOR)).filter(
      (other) => other !== button && entries.get(other)?.item?.parentElement === group
    );
  }

  function initializeButton(button) {
    if (button.dataset.initialized === "true") {
      return;
    }

    const body = document.getElementById(button.getAttribute("aria-controls"));

    if (!body) {
      return;
    }

    button.dataset.initialized = "true";
    entries.set(button, { body, item: getItem(button, body) });

    const hasOpenNeighbour = getNeighbours(button).some(isExpanded);

    setExpanded(button, isExpanded(button) && !hasOpenNeighbour, false);

    button.addEventListener("click", () => {
      const expanded = !isExpanded(button);

      if (expanded) {
        getNeighbours(button)
          .filter(isExpanded)
          .forEach((other) => setExpanded(other, false, true));
      }

      setExpanded(button, expanded, true);
    });
  }

  function initAccordion(scope = document) {
    if (!scope?.querySelectorAll) {
      return;
    }

    scope.querySelectorAll(BUTTON_SELECTOR).forEach(initializeButton);
  }

  window.initAccordion = initAccordion;
})();
