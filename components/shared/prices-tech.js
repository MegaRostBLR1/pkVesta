(() => {
  "use strict";

  const ROOT_SELECTOR = ".prices-tech";
  const BUTTON_SELECTOR = ".prices-tech__accordion-toggle";
  const BODY_SELECTOR = ".prices-tech__accordion-body";
  const CARDS_SELECTOR = ".prices-tech__cards";
  const CARD_TITLE_SELECTOR = ".prices-tech__card-title";
  const DESKTOP_SLOT_SELECTOR = ".prices-tech__cards-desktop-slot";
  const TABLET_SLOT_SELECTOR = ".prices-tech__cards-slot";
  const initializedRoots = new WeakSet();

  function syncCardTitleHeights(cards) {
    const titles = Array.from(cards.querySelectorAll(CARD_TITLE_SELECTOR));

    if (!titles.length || !cards.clientWidth) {
      return;
    }

    titles.forEach((title) => {
      title.style.height = "";
    });

    const rows = new Map();

    titles.forEach((title) => {
      const card = title.closest(".prices-tech__card");

      if (!card) {
        return;
      }

      const rowTop = card.offsetTop;

      if (!rows.has(rowTop)) {
        rows.set(rowTop, []);
      }

      rows.get(rowTop).push(title);
    });

    rows.forEach((rowTitles) => {
      const maxHeight = Math.max(
        ...rowTitles.map((title) => title.getBoundingClientRect().height)
      );

      rowTitles.forEach((title) => {
        title.style.height = `${maxHeight}px`;
      });
    });
  }

  function moveCards(root, desktopSlot, items) {
    const isTablet = window.matchMedia
      ? window.matchMedia("(max-width: 1100px)").matches
      : root.clientWidth <= 1100;

    items.forEach(({ cards, tabletSlot }) => {
      tabletSlot.append(cards);
    });

    if (isTablet) {
      return;
    }

    const activeItem = items.find(
      ({ button }) => button.getAttribute("aria-expanded") === "true"
    );

    if (activeItem) {
      desktopSlot.append(activeItem.cards);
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

    const desktopSlot = root.querySelector(DESKTOP_SLOT_SELECTOR);

    const items = Array.from(root.querySelectorAll(BUTTON_SELECTOR))
      .map((button) => {
        const bodyId = button.getAttribute("aria-controls");
        const body = Array.from(root.querySelectorAll(BODY_SELECTOR))
          .find((element) => element.id === bodyId);
        const cards = body?.querySelector(CARDS_SELECTOR);
        const tabletSlot = body?.querySelector(TABLET_SLOT_SELECTOR);

        return body && cards && tabletSlot
          ? { button, body, cards, tabletSlot }
          : null;
      })
      .filter(Boolean);

    if (!items.length || !desktopSlot) {
      return;
    }

    const activeItem = items.find(
      ({ button }) => button.getAttribute("aria-expanded") === "true"
    );

    const syncItem = ({ button, body }, expanded) => {
      button.setAttribute("aria-expanded", String(expanded));
      body.classList.toggle("is-open", expanded);
    };

    items.forEach((item) => {
      syncItem(item, item === activeItem);
      syncCardTitleHeights(item.cards);

      item.button.addEventListener("click", () => {
        const expanded = item.button.getAttribute("aria-expanded") !== "true";

        items.forEach((currentItem) => syncItem(currentItem, false));

        if (expanded) {
          syncItem(item, true);
        }

        moveCards(root, desktopSlot, items);
      });
    });

    moveCards(root, desktopSlot, items);

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver((entries) => {
        entries.forEach(({ target }) => {
          if (target === root) {
            moveCards(root, desktopSlot, items);
          } else {
            syncCardTitleHeights(target);
          }
        });
      });

      observer.observe(root);
      items.forEach(({ cards }) => observer.observe(cards));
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
