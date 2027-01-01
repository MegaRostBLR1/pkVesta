(() => {
  function initSubscribePopup() {
    const popup = document.querySelector('.subscribe');

    if (!popup || popup.dataset.initialized === 'true') return;
    popup.dataset.initialized = 'true';

    const form = popup.querySelector('[data-subscribe-form]');
    const closeButton = popup.querySelector('[data-subscribe-close]');
    const backButton = popup.querySelector('[data-subscribe-back]');
    const message = popup.querySelector('[data-subscribe-message]');
    const modalAccessibility = window.modalAccessibility;
    let opener = null;

    function closePopup({ restoreFocus = true } = {}) {
      modalAccessibility?.close(popup, { restoreFocus, fallback: opener });
      popup.hidden = true;
    }

    document.addEventListener('click', (event) => {
      const trigger = event.target instanceof Element
        ? event.target.closest('.footer__subscribe-btn')
        : null;

      if (!trigger) return;

      event.preventDefault();
      opener = trigger;
      popup.hidden = false;
      modalAccessibility?.open(popup, {
        opener,
        initialFocus: popup.querySelector('#subscribe-email'),
        fallback: opener,
        onEscape: closePopup
      });
    });

    closeButton?.addEventListener('click', closePopup);
    backButton?.addEventListener('click', closePopup);

    popup.addEventListener('click', (event) => {
      if (event.target === popup) closePopup();
    });

    form?.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      if (message) {
        message.textContent = 'Форма заполнена. Для оформления подписки необходимо подключить API.';
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSubscribePopup, { once: true });
  } else {
    initSubscribePopup();
  }
})();
