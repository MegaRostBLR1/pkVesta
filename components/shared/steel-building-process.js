(function () {
  const COMPONENT_SELECTOR = ".steel-building-process";
  const instances = new Map();

  let removalObserver = null;
  let nextTitleId = 0;

  function getSections(root = document) {
    const sections = [];

    if (root.matches?.(COMPONENT_SELECTOR)) {
      sections.push(root);
    }

    root.querySelectorAll?.(COMPONENT_SELECTOR).forEach((section) => {
      sections.push(section);
    });

    return sections;
  }

  function destroyInstance(section) {
    const controller = instances.get(section);

    if (!controller) {
      return;
    }

    instances.delete(section);
    controller.abort();

    if (instances.size === 0 && removalObserver) {
      removalObserver.disconnect();
      removalObserver = null;
    }
  }

  function cleanupDisconnectedInstances() {
    for (const section of instances.keys()) {
      if (!section.isConnected) {
        destroyInstance(section);
      }
    }
  }

  function observeSectionRemoval() {
    if (
      removalObserver ||
      instances.size === 0 ||
      !("MutationObserver" in window) ||
      !document.documentElement
    ) {
      return;
    }

    removalObserver = new MutationObserver(cleanupDisconnectedInstances);
    removalObserver.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function initializeSection(section) {
    const grid = section.querySelector(".steel-building-process__grid");

    if (!grid) {
      return;
    }

    const cardHeaders = Array.from(
      grid.querySelectorAll(".steel-building-process__card-header")
    );

    if (cardHeaders.length < 2) {
      return;
    }

    const cardTitles = cardHeaders
      .map((header) => header.querySelector(".steel-building-process__card-title"))
      .filter(Boolean);

    const controller = new AbortController();
    const { signal } = controller;

    const sectionTitle = section.querySelector(".steel-building-process__title");

    if (sectionTitle) {
      const titleId = `steel-building-process-title-${++nextTitleId}`;
      sectionTitle.id = titleId;
      section.setAttribute("aria-labelledby", titleId);
    }

    const equalizeCardHeaders = () => {
      if (!section.isConnected || signal.aborted) {
        return;
      }

      cardHeaders.forEach((header) => {
        header.style.removeProperty("height");
      });

      const maxHeight = Math.max(
        0,
        ...cardHeaders.map((header) => header.getBoundingClientRect().height)
      );

      cardHeaders.forEach((header) => {
        header.style.height = `${maxHeight}px`;
      });
    };

    instances.set(section, controller);

    equalizeCardHeaders();

    if ("ResizeObserver" in window) {
      const headerResizeObserver = new ResizeObserver(equalizeCardHeaders);

      cardTitles.forEach((title) => {
        headerResizeObserver.observe(title);
      });

      signal.addEventListener(
        "abort",
        () => headerResizeObserver.disconnect(),
        { once: true }
      );
    } else {
      window.addEventListener("resize", equalizeCardHeaders, {
        passive: true,
        signal
      });
    }

    document.fonts?.ready.then(() => {
      if (!signal.aborted) {
        equalizeCardHeaders();
      }
    });
  }

  function initSteelBuildingProcess(root = document) {
    cleanupDisconnectedInstances();

    getSections(root).forEach((section) => {
      if (!instances.has(section)) {
        initializeSection(section);
      }
    });

    observeSectionRemoval();
  }

  function destroySteelBuildingProcess(root = document) {
    getSections(root).forEach(destroyInstance);
  }

  window.initSteelBuildingProcess = initSteelBuildingProcess;
  window.destroySteelBuildingProcess = destroySteelBuildingProcess;
})();
