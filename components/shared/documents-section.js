(() => {
  let documentsSectionInstanceId = 0;
  const initializedSections = new WeakSet();
  const sectionCleanups = new WeakMap();
  const mobileViewport = window.matchMedia('(max-width: 680px)');

  function getSections(root) {
    const sections = Array.from(root.querySelectorAll('.documents-section'));

    if (root.nodeType === 1 && root.matches('.documents-section')) {
      sections.unshift(root);
    }

    return sections;
  }

  function initDocumentsSection(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') {
      return;
    }

    getSections(root).forEach((section) => {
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

      const cards = Array.from(grid.querySelectorAll('.documents-section__card'));
      const label = moreButton.querySelector('span');
      const expandedClass = 'documents-section__grid--expanded';

      let initialVisibleCount = mobileViewport.matches ? 2 : 8;
      let visibleCount = Math.min(initialVisibleCount, cards.length);

      const render = () => {
        cards.forEach((card, index) => {
          card.hidden = index >= visibleCount;
        });

        const expanded = visibleCount > initialVisibleCount;
        const allVisible = visibleCount >= cards.length;

        grid.classList.toggle(expandedClass, expanded);
        moreButton.setAttribute('aria-expanded', String(expanded));
        moreButton.hidden = cards.length <= initialVisibleCount;

        if (label) {
          label.textContent = allVisible ? 'Скрыть' : 'Показать еще';
        }
      };

      const handleMoreClick = () => {
        const shouldCollapse = visibleCount >= cards.length;

        if (shouldCollapse) {
          visibleCount = Math.min(initialVisibleCount, cards.length);
          render();

          if (mobileViewport.matches) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }

          return;
        }

        visibleCount = Math.min(visibleCount + 4, cards.length);
        render();
      };

      const handleViewportChange = () => {
        const wasCollapsed = visibleCount === initialVisibleCount;
        initialVisibleCount = mobileViewport.matches ? 2 : 8;

        if (wasCollapsed || visibleCount < initialVisibleCount) {
          visibleCount = Math.min(initialVisibleCount, cards.length);
        }

        render();
      };

      const addViewportListener = () => {
        if (typeof mobileViewport.addEventListener === 'function') {
          mobileViewport.addEventListener('change', handleViewportChange);
        } else {
          mobileViewport.addListener(handleViewportChange);
        }
      };

      const removeViewportListener = () => {
        if (typeof mobileViewport.removeEventListener === 'function') {
          mobileViewport.removeEventListener('change', handleViewportChange);
        } else {
          mobileViewport.removeListener(handleViewportChange);
        }
      };

      moreButton.addEventListener('click', handleMoreClick);
      addViewportListener();
      sectionCleanups.set(section, () => {
        moreButton.removeEventListener('click', handleMoreClick);
        removeViewportListener();
      });

      initializedSections.add(section);
      render();
    });
  }

  function destroyDocumentsSection(root = document) {
    if (!root || typeof root.querySelectorAll !== 'function') {
      return;
    }

    getSections(root).forEach((section) => {
      sectionCleanups.get(section)?.();
      sectionCleanups.delete(section);
      initializedSections.delete(section);
    });
  }

  window.initDocumentsSection = initDocumentsSection;
  window.destroyDocumentsSection = destroyDocumentsSection;
})();
