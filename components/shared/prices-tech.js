(() => {
  "use strict";

  const ROOT_SELECTOR = ".prices-tech";
  const BUTTON_SELECTOR = ".prices-tech__accordion-toggle";
  const BODY_SELECTOR = ".prices-tech__accordion-body";
  const initializedRoots = new WeakSet();

  function collectRoots(scope) {
    const roots = new Set();

    if (scope.matches?.(ROOT_SELECTOR)) {
      roots.add(scope);
    }

    scope.querySelectorAll(ROOT_SELECTOR).forEach((root) => roots.add(root));

    return roots;
  }

  function initializeRoot(root) {
    if (initializedRoots.has(root)) {
      return;
    }

    const items = Array.from(root.querySelectorAll(BUTTON_SELECTOR))
      .map((button) => {
        const bodyId = button.getAttribute("aria-controls");
        const body = Array.from(root.querySelectorAll(BODY_SELECTOR))
          .find((element) => element.id === bodyId);

        return body ? { button, body } : null;
      })
      .filter(Boolean);

    if (!items.length) {
      return;
    }

    const syncItem = ({ button, body }, expanded) => {
      button.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    let activeItem = items.find(
      (item) => item.button.getAttribute("aria-expanded") === "true"
    );

    items.forEach((item) => {
      const isActive = item === activeItem;
      syncItem(item, isActive);

      item.button.addEventListener("click", () => {
        const expanded = item.button.getAttribute("aria-expanded") !== "true";

        items.forEach((currentItem) => {
          syncItem(currentItem, false);
        });

        if (expanded) {
          activeItem = item;
          syncItem(item, true);
        } else {
          activeItem = null;
        }
      });
    });

    initializedRoots.add(root);
  }

  window.initPricesTech = function (scope = document) {
    if (!scope?.querySelectorAll) {
      return;
    }

    collectRoots(scope).forEach(initializeRoot);
  };
})();
