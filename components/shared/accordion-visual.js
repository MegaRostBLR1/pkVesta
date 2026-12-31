(() => {
  "use strict";
  const ROOT_SELECTOR = ".js-accordion-visual";
  const TARGET_SELECTOR = ".js-accordion-visual-target";
  const VISUAL_SELECTOR = ".js-accordion-visual-item";
  const instances = new Map();
  let removalObserver = null;
  function collectRoots(scope) {
    const roots = new Set();
    if (scope.matches?.(ROOT_SELECTOR)) roots.add(scope);
    scope.querySelectorAll(ROOT_SELECTOR).forEach((root) => roots.add(root));
    return roots;
  }
  function getItem(button, body) {
    let item = button.parentElement;
    while (item && !item.contains(body)) item = item.parentElement;
    return item;
  }
  function getTransitionTime(element) {
    const styles = getComputedStyle(element);
    const toMs = (value) => (parseFloat(value) || 0) * (value.trim().endsWith("ms") ? 1 : 1000);
    const durations = styles.transitionDuration.split(",").map(toMs);
    const delays = styles.transitionDelay.split(",").map(toMs);
    return Math.max(0, ...durations.map((duration, index) => duration + (delays[index % delays.length] || 0)));
  }
  function destroyInstance(root) {
    const destroy = instances.get(root);
    if (!destroy) return;
    instances.delete(root);
    destroy();
    if (instances.size === 0 && removalObserver) {
      removalObserver.disconnect();
      removalObserver = null;
    }
  }
  function cleanupDisconnectedInstances() {
    for (const root of instances.keys()) {
      if (!root.isConnected) destroyInstance(root);
    }
  }
  function handleDomChanges(mutations) {
    mutations.forEach((mutation) => {
      mutation.removedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        if (node.matches(ROOT_SELECTOR)) destroyInstance(node);
        node.querySelectorAll(ROOT_SELECTOR).forEach(destroyInstance);
      });
    });
    cleanupDisconnectedInstances();
  }
  function observeDomRemovals() {
    if (removalObserver || !document.documentElement || !("MutationObserver" in window)) return;
    removalObserver = new MutationObserver(handleDomChanges);
    removalObserver.observe(document.documentElement, { childList: true, subtree: true });
  }
  function initializeInstance(root) {
    if (instances.has(root)) return;
    const target = root.querySelector(TARGET_SELECTOR);
    const entries = Array.from(root.querySelectorAll(".accordion__btn"))
      .map((btn) => {
        const body = document.getElementById(btn.getAttribute("aria-controls"));
        const item = body ? getItem(btn, body) : null;
        return { btn, item, visual: item?.querySelector(VISUAL_SELECTOR) || null };
      })
      .filter((entry) => entry.item);
    entries.forEach((entry) => {
      if (!entry.visual) return;
      entry.placeholder = document.createComment("accordion-visual");
      entry.visual.after(entry.placeholder);
    });
    const controller = new AbortController();
    const { signal } = controller;
    const isOpen = (entry) => entry.btn.getAttribute("aria-expanded") === "true";
    const hasDeskLayout = () => Boolean(target) && getComputedStyle(target).display !== "none";
    let lastOpened = entries.find(isOpen) || entries[0] || null;
    let shown = null;
    let scrollTimer = 0;
    let resizeFrame = 0;
    const placeVisuals = () => {
      if (!root.isConnected || signal.aborted) return;
      const next = hasDeskLayout() && lastOpened?.visual ? lastOpened : null;
      if (next === shown) return;
      if (shown) shown.placeholder.before(shown.visual);
      if (next) target.append(next.visual);
      shown = next;
    };
    const scrollToItem = (entry) => {
      clearTimeout(scrollTimer);
      const animated = root.querySelectorAll(".accordion__body, .accordion__inner");
      const delay = Math.max(0, ...Array.from(animated, getTransitionTime));
      scrollTimer = setTimeout(() => {
        if (!root.isConnected || !entry.item.isConnected || !isOpen(entry) || signal.aborted) return;
        entry.item.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start"
        });
      }, delay + 50);
    };
    root.addEventListener("accordion:change", (event) => {
      const entry = entries.find(({ btn }) => btn === event.target);
      if (!entry || !event.detail?.expanded) return;
      lastOpened = entry;
      if (hasDeskLayout()) placeVisuals();
      else if (target) scrollToItem(entry);
    }, { signal });
    const handleResize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(placeVisuals);
    };
    window.addEventListener("resize", handleResize, { passive: true, signal });
    instances.set(root, () => {
      controller.abort();
      clearTimeout(scrollTimer);
      cancelAnimationFrame(resizeFrame);
      entries.forEach((entry) => {
        if (!entry.visual || !entry.placeholder?.isConnected) return;
        entry.placeholder.before(entry.visual);
        entry.placeholder.remove();
      });
    });
    placeVisuals();
  }
  function initAccordionVisual(scope = document) {
    if (!scope?.querySelectorAll) return;
    cleanupDisconnectedInstances();
    collectRoots(scope).forEach(initializeInstance);
    if (instances.size > 0) observeDomRemovals();
  }
  function destroyAccordionVisual(scope = document) {
    if (!scope?.querySelectorAll) return;
    collectRoots(scope).forEach(destroyInstance);
    cleanupDisconnectedInstances();
  }
  window.initAccordionVisual = initAccordionVisual;
  window.destroyAccordionVisual = destroyAccordionVisual;
})();