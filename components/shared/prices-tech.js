(() => {
  "use strict";

  const ROOT_SELECTOR = ".prices-tech";
  const BUTTON_SELECTOR = ".prices-tech__accordion-toggle";
  const BODY_SELECTOR = ".prices-tech__accordion-body";
  const CARD_GROUP_SELECTOR = ".prices-tech__cards";
  const CARD_TITLE_SELECTOR = ".prices-tech__card-title";
  const DESKTOP_SLOT_SELECTOR = ".prices-tech__cards-desktop-slot";
  const TABLET_SLOT_SELECTOR = ".prices-tech__cards-slot";
  const initializedRoots = new WeakSet();

  function syncCardTitleHeights(group) {
    const titles = Array.from(group.querySelectorAll(CARD_TITLE_SELECTOR));

    if (!titles.length || !group.clientWidth) {
      return;
    }

    titles.forEach((title) => {
      title.style.height = "";
    });

    const maxHeight = Math.max(
      ...titles.map((title) => title.getBoundingClientRect().height)
    );

    titles.forEach((title) => {
      title.style.height = `${maxHeight}px`;
    });
  }

  function moveCards(root, cards, desktopSlot, items) {
    const isTablet = window.matchMedia
      ? window.matchMedia("(max-width: 1100px)").matches
      : root.clientWidth <= 1100;

    if (!isTablet) {
      desktopSlot.append(cards);
      return;
    }

    const activeItem = items.find(
      (item) => item.button.getAttribute("aria-expanded") === "true"
    );
    const tabletSlot = activeItem?.body.querySelector(TABLET_SLOT_SELECTOR);

    if (tabletSlot) {
      tabletSlot.append(cards);
    } else {
      desktopSlot.append(cards);
    }
  }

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

    const cards = root.querySelector(CARD_GROUP_SELECTOR);
    const desktopSlot = root.querySelector(DESKTOP_SLOT_SELECTOR);

    const items = Array.from(root.querySelectorAll(BUTTON_SELECTOR))
      .map((button) => {
        const bodyId = button.getAttribute("aria-controls");
        const body = Array.from(root.querySelectorAll(BODY_SELECTOR))
          .find((element) => element.id === bodyId);

        return body ? { button, body } : null;
      })
      .filter(Boolean);

    if (!items.length || !cards || !desktopSlot) {
      return;
    }

    const syncItem = ({ button, body }, expanded) => {
      button.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    const activeItem = items.find(
      (item) => item.button.getAttribute("aria-expanded") === "true"
    );

    items.forEach((item) => {
      syncItem(item, item === activeItem);

      item.button.addEventListener("click", () => {
        const expanded = item.button.getAttribute("aria-expanded") !== "true";

        items.forEach((currentItem) => syncItem(currentItem, false));

        if (expanded) {
          syncItem(item, true);
        }

        moveCards(root, cards, desktopSlot, items);
      });
    });

    moveCards(root, cards, desktopSlot, items);

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver((entries) => {
        entries.forEach(({ target }) => {
          if (target === root) {
            moveCards(root, cards, desktopSlot, items);
          } else if (target === cards) {
            syncCardTitleHeights(cards);
          }
        });
      });

      observer.observe(root);
      observer.observe(cards);
    } else {
      syncCardTitleHeights(cards);
    }

    initializedRoots.add(root);
  }

  window.initPricesTech = function (scope = document) {
    if (!scope?.querySelectorAll) {
      return;
    }

    collectRoots(scope).forEach(initializeRoot);
  };
})();
