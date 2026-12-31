window.initMainModal = function() {
  const overlay = document.getElementById('mainModalOverlay');
  const closeBtn = document.getElementById('mainModalCloseBtn');
  const openBtn = document.getElementById('openMainModalBtn');
  const form = document.getElementById('mainModalForm');
  const dialog = overlay?.querySelector('.main-modal');
  const nameInput = overlay?.querySelector('#mainModalName');
  const modalAccessibility = window.modalAccessibility;
  const phoneWrapper = overlay?.querySelector('.main-modal__phone-wrapper');
  const countryTrigger = phoneWrapper?.querySelector('.main-modal__country-trigger');
  const countryPopup = phoneWrapper?.querySelector('.main-modal__country-popup');
  const countryFlag = countryTrigger?.querySelector('.main-modal__flag');
  const countryCode = countryTrigger?.querySelector('.main-modal__country-code');
  const phoneInput = phoneWrapper?.querySelector('.main-modal__input--phone');
  const countryOptions = Array.from(
    phoneWrapper?.querySelectorAll('.main-modal__country-option') || []
  );
  const countryPopupClose = phoneWrapper?.querySelector('.main-modal__country-popup-close');
  const countryPopupBack = phoneWrapper?.querySelector('.main-modal__country-back-button');

  if (!overlay || !openBtn) return;

  const setCountryPopupOpen = (isOpen) => {
    if (!countryPopup || !countryTrigger || !phoneWrapper) return;

    countryPopup.hidden = !isOpen;
    countryTrigger.setAttribute('aria-expanded', String(isOpen));
    phoneWrapper.classList.toggle('main-modal__phone-wrapper--country-popup-open', isOpen);
  };

  const closeCountryPopup = ({ restoreFocus = true } = {}) => {
    const wasOpen = countryPopup && !countryPopup.hidden;
    setCountryPopupOpen(false);

    if (restoreFocus && wasOpen) countryTrigger?.focus();
  };

  const renderCountrySelection = (option) => {
    const code = option.dataset.code;
    const name = option.dataset.name;
    const image = option.dataset.img;

    if (!code || !name || !image || !countryFlag || !countryCode || !countryTrigger) return;

    countryCode.textContent = code;
    if (phoneInput) phoneInput.dataset.countryCode = code;
    countryFlag.src = image;
    countryFlag.alt = '';
    countryTrigger.setAttribute('aria-label', 'Код страны ' + name + ', ' + code);

    countryOptions.forEach((countryOption) => {
      const isSelected = countryOption === option;

      countryOption.classList.toggle('main-modal__country-option--selected', isSelected);
      countryOption.setAttribute('aria-selected', String(isSelected));
    });
  };

  const selectCountry = (option) => {
    renderCountrySelection(option);
    closeCountryPopup();
  };

  let previousBodyOverflow = '';

  const closeModal = ({ restoreFocus = true } = {}) => {
    closeCountryPopup({ restoreFocus: false });
    modalAccessibility?.close(dialog, { restoreFocus, fallback: openBtn });
    overlay.classList.remove('active');
    document.body.style.overflow = previousBodyOverflow;
  };

  const openModal = (trigger = document.activeElement) => {
    if (overlay.classList.contains('active')) return;
    previousBodyOverflow = document.body.style.overflow;
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    modalAccessibility?.open(dialog, {
      opener: trigger,
      initialFocus: nameInput,
      fallback: openBtn,
      onEscape: closeModal
    });
  };

  window.openModal = openModal;

  openBtn.addEventListener('click', () => openModal(openBtn));
  closeBtn?.addEventListener('click', closeModal);

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) closeModal();
  });

  countryTrigger?.addEventListener('click', () => {
    setCountryPopupOpen(countryPopup.hidden);
  });

  countryPopupClose?.addEventListener('click', () => closeCountryPopup());
  countryPopupBack?.addEventListener('click', () => closeCountryPopup());

  countryOptions.forEach((option) => {
    option.addEventListener('click', () => selectCountry(option));
  });

  document.addEventListener('click', (event) => {
    if (phoneWrapper && !phoneWrapper.contains(event.target) && countryPopup && !countryPopup.hidden) {
      closeCountryPopup({ restoreFocus: false });
    }
  });

  phoneWrapper?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && countryPopup && !countryPopup.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closeCountryPopup();
      return;
    }

    if (event.target === countryTrigger && event.key === 'ArrowDown') {
      event.preventDefault();
      setCountryPopupOpen(true);
      countryOptions[0]?.focus();
      return;
    }

    const currentIndex = countryOptions.indexOf(event.target);
    if (currentIndex === -1) return;

    let nextIndex = currentIndex;

    if (event.key === 'ArrowDown') {
      nextIndex = (currentIndex + 1) % countryOptions.length;
    } else if (event.key === 'ArrowUp') {
      nextIndex = (currentIndex - 1 + countryOptions.length) % countryOptions.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = countryOptions.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    countryOptions[nextIndex].focus();
  });

  form?.addEventListener('submit', (event) => {
    event.preventDefault();
    closeModal();
    form.reset();
  });

  const selectedOption = countryOptions.find((option) =>
    option.getAttribute('aria-selected') === 'true'
  ) || countryOptions[0];

  if (selectedOption) renderCountrySelection(selectedOption);
};