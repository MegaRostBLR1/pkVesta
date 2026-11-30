(() => {
  let documentsSectionInstanceId = 0;
  const initializedSections = new WeakSet();

  function initDocumentsSection(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') {
      return;
    }

    const sections = Array.from(root.querySelectorAll('.documents-section'));

    if (root.nodeType === 1 && root.matches('.documents-section')) {
      sections.unshift(root);
    }

    sections.forEach((section) => {
      if (initializedSections.has(section)) {
        return;
      }

      const title = section.querySelector('.documents-section__title');
      const grid = section.querySelector('.documents-section__grid');
      const moreButton = section.querySelector('.documents-section__more');
      const instanceId = ++documentsSectionInstanceId;

      if (title) {
        title.id = `documents-section-title-${instanceId}`;
        section.setAttribute('aria-labelledby', title.id);
      } else {
        section.removeAttribute('aria-labelledby');
      }

      if (grid) {
        grid.id = `documents-section-grid-${instanceId}`;

        if (moreButton) {
          moreButton.setAttribute('aria-controls', grid.id);
        }
      } else if (moreButton) {
        moreButton.removeAttribute('aria-controls');
      }

      if (!grid || !moreButton) {
        initializedSections.add(section);
        return;
      }

      const label = moreButton.querySelector('span');
      const expandedClass = 'documents-section__grid--expanded';

      const setExpanded = (expanded) => {
        grid.classList.toggle(expandedClass, expanded);
        moreButton.setAttribute('aria-expanded', String(expanded));

        if (label) {
          label.textContent = expanded ? 'Скрыть' : 'Показать еще';
        }
      };

      setExpanded(grid.classList.contains(expandedClass));

      moreButton.addEventListener('click', () => {
        setExpanded(!grid.classList.contains(expandedClass));
      });

      initializedSections.add(section);
    });
  }

  window.initDocumentsSection = initDocumentsSection;
})();
