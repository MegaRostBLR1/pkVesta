(() => {
  "use strict";

  const ROOT_SELECTOR = ".cards-accordion";
  const initializedRoots = new WeakSet();

  function collectRoots(scope) {
    const roots = new Set();

    if (scope.matches?.(ROOT_SELECTOR)) {
      roots.add(scope);
    }

    scope.querySelectorAll(ROOT_SELECTOR).forEach((root) => roots.add(root));

    return roots;
  }

  function getTransitionTime(element) {
    const styles = getComputedStyle(element);
    const toMs = (value) => (parseFloat(value) || 0) * (value.trim().endsWith("ms") ? 1 : 1000);
    const durations = styles.transitionDuration.split(",").map(toMs);
    const delays = styles.transitionDelay.split(",").map(toMs);

    return Math.max(0, ...durations.map((duration, index) => duration + (delays[index % delays.length] || 0)));
  }

  function initializeInstance(root) {
    if (initializedRoots.has(root)) {
      return;
    }

    initializedRoots.add(root);

    const deskVisual = root.querySelector(".cards-accordion__visual");
    const entries = Array.from(root.querySelectorAll(".cards-accordion__accordion-item"))
      .map((item) => ({
        item,
        btn: item.querySelector(".accordion__btn"),
        visual: item.querySelector(".accordion--tablet-visual"),
      }))
      .filter((entry) => entry.btn);

    entries.forEach((entry) => {
      if (!entry.visual) {
        return;
      }

      entry.placeholder = document.createComment("cards-accordion-visual");
      entry.visual.after(entry.placeholder);
    });

    const isOpen = (entry) => entry.btn.getAttribute("aria-expanded") === "true";
    const hasDeskLayout = () => Boolean(deskVisual) && getComputedStyle(deskVisual).display !== "none";

    let lastOpened = entries.find(isOpen) || entries[0] || null;
    let shown = null;
    let scrollTimer = 0;
    let resizeFrame = 0;

    const placeVisuals = () => {
      const target = hasDeskLayout() && lastOpened?.visual ? lastOpened : null;

      if (target === shown) {
        return;
      }

      if (shown) {
        shown.placeholder.before(shown.visual);
      }

      if (target) {
        deskVisual.append(target.visual);
      }

      shown = target;
    };

    const scrollToItem = (entry) => {
      clearTimeout(scrollTimer);

      const animated = root.querySelectorAll(".accordion__body, .accordion__inner");
      const delay = Math.max(0, ...Array.from(animated, getTransitionTime));

      scrollTimer = setTimeout(() => {
        if (!entry.item.isConnected || !isOpen(entry)) {
          return;
        }

        entry.item.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        });
      }, delay + 50);
    };

    root.addEventListener("accordion:change", (event) => {
      const entry = entries.find(({ btn }) => btn === event.target);

      if (!entry || !event.detail?.expanded) {
        return;
      }

      lastOpened = entry;

      if (hasDeskLayout()) {
        placeVisuals();
      } else if (deskVisual) {
        scrollToItem(entry);
      }
    });

    const handleResize = () => {
      if (!root.isConnected) {
        window.removeEventListener("resize", handleResize);
        return;
      }

      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(placeVisuals);
    };

    window.addEventListener("resize", handleResize, { passive: true });
    placeVisuals();
  }

  function initCardsAccordion(scope = document) {
    if (!scope?.querySelectorAll) {
      return;
    }

    collectRoots(scope).forEach(initializeInstance);
  }

  window.initCardsAccordion = initCardsAccordion;
})();
