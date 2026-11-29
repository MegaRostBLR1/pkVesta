(function () {
  const COMPONENT_SELECTOR = ".application, .services-contact";
  const COUNTRY_OPEN_CLASS = "application-field--country-popup-open";
  const LEGACY_COUNTRY_OPEN_CLASS = "services-contact__field--country-popup-open";
  const DOCUMENT_OPEN_CLASS = "has-application-popup-open";
  const LEGACY_DOCUMENT_OPEN_CLASS = "services-contact--country-popup-open";
  const COUNTRY_SELECTED_CLASS = "application-country-option--selected";
  const LEGACY_COUNTRY_SELECTED_CLASS = "services-contact__country-option--selected";
  const INPUT_INVALID_CLASS = "application-input--invalid";
  const LEGACY_INPUT_INVALID_CLASS = "services-contact__input--invalid";
  const instances = new Map();
  let removalObserver = null;

  function updateDocumentPopupState() {
    const hasOpenPopup = document.querySelector(
      ".application .application-field--country-popup-open, " +
      ".services-contact .services-contact__field--country-popup-open"
    ) !== null;
    const hasLegacyOpenPopup = document.querySelector(
      ".services-contact .services-contact__field--country-popup-open"
    ) !== null;

    document.documentElement.classList.toggle(DOCUMENT_OPEN_CLASS, hasOpenPopup);
    document.documentElement.classList.toggle(LEGACY_DOCUMENT_OPEN_CLASS, hasLegacyOpenPopup);
  }

  function destroyInstance(section) {
    const controller = instances.get(section);

    if (!controller) return;

    instances.delete(section);
    controller.abort();
    updateDocumentPopupState();

    if (instances.size === 0 && removalObserver) {
      removalObserver.disconnect();
      removalObserver = null;
    }
  }

  function cleanupDisconnectedInstances() {
    for (const section of instances.keys()) {
      if (!section.isConnected) destroyInstance(section);
    }
  }

  function handleDomChanges(mutations) {
    mutations.forEach((mutation) => {
      mutation.removedNodes.forEach((node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        if (node.matches(COMPONENT_SELECTOR)) destroyInstance(node);
        node.querySelectorAll(COMPONENT_SELECTOR).forEach(destroyInstance);
      });
    });

    cleanupDisconnectedInstances();
  }

  function observeDomRemovals() {
    if (removalObserver || !document.documentElement || !("MutationObserver" in window)) return;

    removalObserver = new MutationObserver(handleDomChanges);
    removalObserver.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function initFormValidation(section, signal) {
    const form = section.querySelector(".application-form, .services-contact__form");
    if (!form) return;

    const requiredFields = Array.from(form.querySelectorAll(":required"));

    const updateFieldValidity = (field) => {
      const isInvalid = !field.checkValidity();
      field.classList.toggle(INPUT_INVALID_CLASS, isInvalid);
      if (field.classList.contains("services-contact__input")) {
        field.classList.toggle(LEGACY_INPUT_INVALID_CLASS, isInvalid);
      }
      field.setAttribute("aria-invalid", String(isInvalid));
      return isInvalid;
    };

    form.addEventListener("input", (event) => {
      const field = event.target;

      if (requiredFields.includes(field) && field.checkValidity()) {
        field.classList.remove(INPUT_INVALID_CLASS, LEGACY_INPUT_INVALID_CLASS);
        field.setAttribute("aria-invalid", "false");
      }
    }, { signal });

    form.addEventListener("change", (event) => {
      if (requiredFields.includes(event.target)) updateFieldValidity(event.target);
    }, { signal });

    form.addEventListener("submit", (event) => {
      const invalidFields = requiredFields.filter(updateFieldValidity);

      if (!invalidFields.length) return;

      event.preventDefault();
      invalidFields[0].focus();
    }, { signal });
  }

  function initCountrySelector(section, signal) {
    const countrySelector = section.querySelector(".application-field--phone, .services-contact__field--phone");
    if (!countrySelector) return;

    const countryTrigger = countrySelector.querySelector(".application-country-trigger, .services-contact__phone-country");
    const countryPopup = countrySelector.querySelector(".application-country-popup, .services-contact__country-popup");
    const countryCode = countrySelector.querySelector(".application-phone-code, .services-contact__phone-code");
    const countryFlag = countrySelector.querySelector(".application-phone-flag, .services-contact__phone-flag");
    const phoneInput = countrySelector.querySelector(".application-input--phone, .services-contact__phone-input");
    const countryOptions = Array.from(
      countrySelector.querySelectorAll(".application-country-option, .services-contact__country-option")
    );
    const countryPopupClose = countrySelector.querySelector(".application-country-popup-close, .services-contact__country-popup-close");
    const countryPopupBackButton = countrySelector.querySelector(
      ".application-country-back-button, .services-contact__country-back-button, .back-btn"
    );

    if (!countryTrigger || !countryPopup || !countryCode || !countryFlag || !phoneInput || !countryOptions.length) {
      return;
    }

    const selectedOption = countryOptions.find((option) =>
      option.getAttribute("aria-selected") === "true" ||
      option.classList.contains(COUNTRY_SELECTED_CLASS) ||
      option.classList.contains(LEGACY_COUNTRY_SELECTED_CLASS) ||
      option.classList.contains("is-selected")
    ) || countryOptions[0];

    const updatePhoneInputPadding = () => {
      if (!countryTrigger.isConnected || !phoneInput.isConnected) return;

      const triggerRect = countryTrigger.getBoundingClientRect();
      const inputRect = phoneInput.getBoundingClientRect();
      const paddingLeft = Math.ceil(triggerRect.right - inputRect.left + 12);

      const paddingVariable = phoneInput.classList.contains("application-input--phone")
        ? "--application-phone-country-padding-left"
        : "--services-contact-phone-country-padding-left";
      phoneInput.style.setProperty(paddingVariable, paddingLeft + "px");
    };

    const setCountryPopupOpen = (isOpen) => {
      countryPopup.hidden = !isOpen;
      countryTrigger.setAttribute("aria-expanded", String(isOpen));
      countrySelector.classList.toggle(COUNTRY_OPEN_CLASS, isOpen);
      if (countrySelector.classList.contains("services-contact__field--phone")) {
        countrySelector.classList.toggle(LEGACY_COUNTRY_OPEN_CLASS, isOpen);
      }
      updateDocumentPopupState();
    };

    const closeCountryPopup = ({ restoreFocus = true } = {}) => {
      const wasOpen = !countryPopup.hidden;
      setCountryPopupOpen(false);

      if (restoreFocus && wasOpen) countryTrigger.focus();
    };

    const renderCountrySelection = (option) => {
      const selectedCode = option.dataset.code;
      const selectedName = option.dataset.name;
      const selectedFlag = option.querySelector("svg");

      if (!selectedCode || !selectedName || !selectedFlag) return false;

      countryCode.textContent = selectedCode;
      countryFlag.setAttribute("viewBox", selectedFlag.getAttribute("viewBox") || "0 0 22 15");
      countryFlag.replaceChildren(
        ...Array.from(selectedFlag.childNodes, (node) => node.cloneNode(true))
      );
      countryTrigger.setAttribute("aria-label", "Код страны " + selectedName + ", " + selectedCode);
      phoneInput.dataset.countryCode = selectedCode;

      countryOptions.forEach((countryOption) => {
        const isSelected = countryOption === option;

        countryOption.classList.toggle(COUNTRY_SELECTED_CLASS, isSelected);
        if (countryOption.classList.contains("services-contact__country-option")) {
          countryOption.classList.toggle(LEGACY_COUNTRY_SELECTED_CLASS, isSelected);
        }
        countryOption.classList.remove("is-selected");
        countryOption.setAttribute("aria-selected", String(isSelected));
      });

      return true;
    };

    const selectCountry = (option) => {
      if (renderCountrySelection(option)) closeCountryPopup();
    };

    countryTrigger.addEventListener("click", () => {
      setCountryPopupOpen(countryPopup.hidden);
    }, { signal });

    countryPopupClose?.addEventListener("click", () => closeCountryPopup(), { signal });
    countryPopupBackButton?.addEventListener("click", () => closeCountryPopup(), { signal });

    countryOptions.forEach((option) => {
      option.addEventListener("click", () => selectCountry(option), { signal });
    });

    document.addEventListener("click", (event) => {
      if (!countrySelector.contains(event.target) && !countryPopup.hidden) {
        closeCountryPopup({ restoreFocus: false });
      }
    }, { signal });

    countrySelector.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !countryPopup.hidden) {
        event.preventDefault();
        closeCountryPopup();
        return;
      }

      if (event.target === countryTrigger && event.key === "ArrowDown") {
        event.preventDefault();
        setCountryPopupOpen(true);
        countryOptions[0].focus();
        return;
      }

      const currentIndex = countryOptions.indexOf(event.target);
      if (currentIndex === -1) return;

      let nextIndex = currentIndex;

      if (event.key === "ArrowDown") {
        nextIndex = (currentIndex + 1) % countryOptions.length;
      } else if (event.key === "ArrowUp") {
        nextIndex = (currentIndex - 1 + countryOptions.length) % countryOptions.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = countryOptions.length - 1;
      } else {
        return;
      }

      event.preventDefault();
      countryOptions[nextIndex].focus();
    }, { signal });

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(updatePhoneInputPadding);
      resizeObserver.observe(countryTrigger);
      resizeObserver.observe(phoneInput);
      signal.addEventListener("abort", () => resizeObserver.disconnect(), { once: true });
    } else {
      window.addEventListener("resize", updatePhoneInputPadding, { passive: true, signal });
    }

    signal.addEventListener("abort", () => closeCountryPopup({ restoreFocus: false }), { once: true });

    if (selectedOption) renderCountrySelection(selectedOption);
    updatePhoneInputPadding();
  }

  function initApplication(root) {
    const scope = root || document;
    const sections = [];

    if (scope instanceof Element && scope.matches(COMPONENT_SELECTOR)) {
      sections.push(scope);
    }

    if (typeof scope.querySelectorAll === "function") {
      sections.push(...scope.querySelectorAll(COMPONENT_SELECTOR));
    }

    sections.forEach((section) => {
      if (instances.has(section)) return;

      const controller = new AbortController();
      instances.set(section, controller);

      initFormValidation(section, controller.signal);
      initCountrySelector(section, controller.signal);
    });

    if (instances.size > 0) observeDomRemovals();
    return sections.length;
  }

  window.initApplication = initApplication;
})();