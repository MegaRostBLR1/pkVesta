(() => {
  "use strict";
  const FOCUSABLE_SELECTOR = ["a[href]", "area[href]", "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])", "select:not([disabled])",
    "textarea:not([disabled])", "iframe", "object", "embed", "[contenteditable='true']",
    "[tabindex]:not([tabindex='-1'])"].join(",");
  let activeModal = null;
  function isVisible(element) {
    if (!(element instanceof HTMLElement) || !element.isConnected || element.disabled) return false;
    if (element.closest("[hidden], [inert], [aria-hidden='true']")) return false;
    const styles = window.getComputedStyle(element);
    return styles.display !== "none" && styles.visibility !== "hidden" && element.getClientRects().length > 0;
  }
  function getFocusable(dialog) {
    return Array.from(dialog.querySelectorAll(FOCUSABLE_SELECTOR))
      .filter((element) => element.tabIndex >= 0 && isVisible(element));
  }
  function setBackgroundInert(dialog) {
    const inertStates = new Map();
    let current = dialog;
    while (current && current !== document.body) {
      const parent = current.parentElement;
      if (!parent) break;
      Array.from(parent.children).forEach((sibling) => {
        if (sibling === current || inertStates.has(sibling)) return;
        inertStates.set(sibling, sibling.inert);
        sibling.inert = true;
      });
      current = parent;
    }
    return inertStates;
  }
  function restoreBackground(states) {
    states.forEach((wasInert, element) => {
      if (element.isConnected) element.inert = wasInert;
    });
  }
  function close(dialog, { restoreFocus = true, fallback = null } = {}) {
    if (!activeModal || (dialog && activeModal.dialog !== dialog)) return;
    const state = activeModal;
    activeModal = null;
    restoreBackground(state.inertStates);
    if (state.addedTabindex) state.dialog.removeAttribute("tabindex");
    if (!restoreFocus) return;
    const fallbackTarget = fallback || state.fallback;
    const target = isVisible(state.opener) ? state.opener
      : isVisible(fallbackTarget) ? fallbackTarget
        : document.querySelector("#app-header a[href]");
    if (target instanceof HTMLElement && isVisible(target)) target.focus({ preventScroll: true });
  }
  function open(dialog, { opener = document.activeElement, initialFocus = null, fallback = null, onEscape = null } = {}) {
    if (!(dialog instanceof HTMLElement) || !dialog.isConnected) return false;
    if (activeModal && activeModal.dialog !== dialog) {
      const previous = activeModal;
      if (typeof previous.onEscape === "function") previous.onEscape({ restoreFocus: false });
      if (activeModal === previous) close(previous.dialog, { restoreFocus: false });
    } else if (activeModal?.dialog === dialog) return true;
    const state = { dialog, opener: opener instanceof HTMLElement ? opener : null, fallback, onEscape, inertStates: setBackgroundInert(dialog) };
    activeModal = state;
    const target = initialFocus instanceof HTMLElement && isVisible(initialFocus)
      ? initialFocus : getFocusable(dialog)[0] || dialog;
    if (target === dialog && !dialog.hasAttribute("tabindex")) {
      dialog.setAttribute("tabindex", "-1");
      state.addedTabindex = true;
    }
    target.focus({ preventScroll: true });
    return true;
  }
  document.addEventListener("keydown", (event) => {
    if (!activeModal) return;
    const { dialog, onEscape } = activeModal;
    if (event.key === "Escape" && typeof onEscape === "function") {
      event.preventDefault(); event.stopPropagation(); onEscape(); return;
    }
    if (event.key !== "Tab") return;
    const focusable = getFocusable(dialog);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    event.stopPropagation();
    if (!first) { event.preventDefault(); dialog.focus({ preventScroll: true }); }
    else if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) {
      event.preventDefault(); last.focus({ preventScroll: true });
    } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
      event.preventDefault(); first.focus({ preventScroll: true });
    }
  });
  window.addEventListener("hashchange", () => {
    if (!activeModal) return;
    const closeActive = activeModal.onEscape;
    if (typeof closeActive === "function") closeActive({ restoreFocus: false });
    if (activeModal) close(activeModal.dialog, { restoreFocus: false });
    const fallback = document.querySelector("#app-header a[href]");
    if (isVisible(fallback)) fallback.focus({ preventScroll: true });
  });
  window.modalAccessibility = { open, close };
})();