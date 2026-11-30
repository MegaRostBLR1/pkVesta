(() => {
  "use strict";

  const ROOT_SELECTOR = ".company-advantages";
  const TITLE_SELECTOR = ".company-advantages__title";
  const TABLIST_SELECTOR = ".company-advantages__tabs";
  const TAB_SELECTOR = ".company-advantages__tab";
  const PANEL_SELECTOR = ".company-advantages__card";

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

  function getOwnedElements(root, selector) {
    return Array.from(root.querySelectorAll(selector))
      .filter((element) => element.closest(ROOT_SELECTOR) === root);
  }

  function collectRoots(scope) {
    const roots = new Set();

    if (scope.matches?.(ROOT_SELECTOR)) {
      roots.add(scope);
    }

    scope.querySelectorAll(ROOT_SELECTOR).forEach((root) => roots.add(root));

    return roots;
  }

  function initializeInstance(root) {
    if (initializedRoots.has(root)) {
      return;
    }

    const title = getOwnedElements(root, TITLE_SELECTOR)[0];

    if (title) {
      root.setAttribute(
        "aria-labelledby",
        ensureUniqueId(title, "company-advantages-title")
      );
    }

    const tabs = getOwnedElements(root, TAB_SELECTOR);
    const panels = getOwnedElements(root, PANEL_SELECTOR);

    // Статичные блоки с одной карточкой не превращаем в нерабочий tablist.
    if (tabs.length === 0 || tabs.length !== panels.length) {
      initializedRoots.add(root);
      return;
    }

    const tablist = getOwnedElements(root, TABLIST_SELECTOR)[0];

    if (tablist) {
      tablist.setAttribute("role", "tablist");
    }

    const items = tabs.map((tab, index) => {
      const panel = panels[index];
      const tabId = ensureUniqueId(tab, "company-advantages-tab");
      const panelId = ensureUniqueId(panel, "company-advantages-panel");

      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", panelId);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", tabId);

      return { tab, panel };
    });

    const setActiveTab = (nextIndex, shouldFocus = false) => {
      const activeIndex = (nextIndex + items.length) % items.length;

      items.forEach(({ tab, panel }, index) => {
        const isActive = index === activeIndex;

        tab.classList.toggle("company-advantages__tab--active", isActive);
        tab.setAttribute("aria-selected", String(isActive));
        tab.tabIndex = isActive ? 0 : -1;
        panel.hidden = !isActive;
      });

      if (shouldFocus) {
        items[activeIndex].tab.focus();
      }
    };

    items.forEach(({ tab }, index) => {
      tab.addEventListener("click", () => setActiveTab(index));

      tab.addEventListener("keydown", (event) => {
        let nextIndex;

        switch (event.key) {
          case "ArrowRight":
            nextIndex = index + 1;
            break;
          case "ArrowLeft":
            nextIndex = index - 1;
            break;
          case "Home":
            nextIndex = 0;
            break;
          case "End":
            nextIndex = items.length - 1;
            break;
          default:
            return;
        }

        event.preventDefault();
        setActiveTab(nextIndex, true);
      });
    });

    const selectedIndex = items.findIndex(
      ({ tab }) => tab.getAttribute("aria-selected") === "true"
    );
    const activeClassIndex = items.findIndex(
      ({ tab }) => tab.classList.contains("company-advantages__tab--active")
    );

    setActiveTab(
      selectedIndex >= 0 ? selectedIndex : activeClassIndex >= 0 ? activeClassIndex : 0
    );

    initializedRoots.add(root);
  }

  function initCompanyAdvantages(scope = document) {
    if (!scope?.querySelectorAll) {
      return;
    }

    collectRoots(scope).forEach(initializeInstance);
  }

  window.initCompanyAdvantages = initCompanyAdvantages;
})();
