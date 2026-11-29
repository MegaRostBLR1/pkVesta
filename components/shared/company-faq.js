(() => {
  "use strict";

  const ROOT_SELECTOR = ".company-faq, .home-faq";
  const BUTTON_SELECTOR = ".company-faq__toggle, .home-faq__toggle";
  const ITEM_SELECTOR = ".company-faq__item, .home-faq__item";
  const BODY_SELECTOR = ".company-faq__body, .accordion__body";
  const TITLE_SELECTOR = ".company-faq__title, .home-faq__title, .calculator-faq__title";
  const initializedRoots = new WeakSet();
  let generatedId = 0;

  function createUniqueId(prefix) {
    let candidate = "";

    do {
      generatedId += 1;
      candidate = `${prefix}-${generatedId}`;
    } while (document.getElementById(candidate));

    return candidate;
  }

  function ensureUniqueId(element, prefix) {
    const currentId = element.id;
    const existingElement = currentId ? document.getElementById(currentId) : null;

    if (currentId && (!existingElement || existingElement === element)) {
      return currentId;
    }

    element.id = createUniqueId(prefix);

    return element.id;
  }

  function collectRoots(scope) {
    const roots = new Set();

    if (scope.matches?.(ROOT_SELECTOR)) {
      roots.add(scope);
    }

    scope.querySelectorAll(ROOT_SELECTOR).forEach((root) => roots.add(root));

    const addCalculatorFaq = (root) => {
      if (root.querySelector(".home-faq__list .home-faq__toggle")) {
        roots.add(root);
      }
    };

    if (scope.matches?.(".calculator-faq")) {
      addCalculatorFaq(scope);
    }

    scope.querySelectorAll(".calculator-faq").forEach(addCalculatorFaq);

    return roots;
  }

  function initializeInstance(root) {
    if (initializedRoots.has(root)) {
      return;
    }

    const title = root.querySelector(TITLE_SELECTOR);
    if (title) {
      root.setAttribute("aria-labelledby", ensureUniqueId(title, "company-faq-title"));
    }

    const items = Array.from(root.querySelectorAll(BUTTON_SELECTOR))
      .map((button) => {
        const item = button.closest(ITEM_SELECTOR);
        const body = item?.querySelector(BODY_SELECTOR);

        if (!item || !body) {
          return null;
        }

        button.setAttribute("aria-controls", ensureUniqueId(body, "company-faq-answer"));

        return { button, body };
      })
      .filter(Boolean);

    if (!items.length) {
      return;
    }

    let initiallyOpenButton = null;

    items.forEach(({ button }) => {
      if (button.getAttribute("aria-expanded") === "true") {
        initiallyOpenButton = button;
      }
    });

    const syncItems = (activeButton) => {
      items.forEach(({ button, body }) => {
        const isOpen = button === activeButton;

        button.setAttribute("aria-expanded", String(isOpen));
        body.classList.toggle("is-open", isOpen);
      });
    };

    syncItems(initiallyOpenButton);

    root.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const button = target?.closest(BUTTON_SELECTOR);

      if (!button || !root.contains(button)) {
        return;
      }

      const item = items.find((entry) => entry.button === button);
      if (!item) {
        return;
      }

      const nextButton = button.getAttribute("aria-expanded") === "true" ? null : button;

      syncItems(nextButton);
    });

    initializedRoots.add(root);
  }

  function initCompanyFaq(scope = document) {
    if (!scope?.querySelectorAll) {
      return;
    }

    collectRoots(scope).forEach(initializeInstance);
  }

  window.initCompanyFaq = initCompanyFaq;
})();
