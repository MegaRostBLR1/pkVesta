function initFastBuildings() {

  const works = document.querySelector('.fast-buildings-works');

  if (works && !works.dataset.sliderInitialized) {
    const gallery = works.querySelector('.fast-buildings-works__gallery');
    const grid = gallery?.querySelector('.fast-buildings-works__grid');
    const controls = works.querySelector('.slider-controls--dark');
    const pagination = controls?.querySelector('.slider-controls__pagination');
    const previousButton = controls?.querySelector('.slider-controls__arrow--prev');
    const nextButton = controls?.querySelector('.slider-controls__arrow--next');
    const sourceCards = grid
      ? Array.from(grid.querySelectorAll(':scope > .fast-buildings-works__card'))
        .map((card) => card.cloneNode(true))
      : [];

    if (gallery && grid && pagination && previousButton && nextButton && sourceCards.length > 1) {
      const desktopMedia = window.matchMedia('(min-width: 1600px)');
      const reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
      const appMain = works.closest('#app-main');

      let activeIndex = 0;
      let itemCount = 0;
      let isAnimating = false;
      let resizeFrame = 0;
      let transitionTimer = 0;
      let transitionHandler = null;

      const getVisibleSourceCards = () => sourceCards.filter((card) => (
        !card.classList.contains('fast-buildings-works__card--desktop-only') || desktopMedia.matches
      ));

      const createTrackClone = (card) => {
        const clone = card.cloneNode(true);
        clone.dataset.sliderClone = 'true';
        clone.setAttribute('aria-hidden', 'true');
        clone.inert = true;
        return clone;
      };

      const updatePagination = () => {
        const dots = Array.from(pagination.querySelectorAll('.slider-controls__dot'));

        dots.forEach((dot, index) => {
          const isVisible = index < itemCount;
          dot.hidden = !isVisible;
          dot.style.display = isVisible ? '' : 'none';
          dot.classList.toggle('slider-controls__dot--active', isVisible && index === activeIndex);
          dot.setAttribute('aria-hidden', String(!isVisible || index !== activeIndex));
        });

        pagination.setAttribute('aria-label', `Проект ${activeIndex + 1} из ${itemCount}`);
      };

      const resetTrack = () => {
        grid.style.transition = 'none';
        grid.style.transform = 'translate3d(0, 0, 0)';
        void grid.offsetWidth;
        grid.style.removeProperty('transition');
      };

      const clearTransition = () => {
        if (transitionTimer) {
          window.clearTimeout(transitionTimer);
          transitionTimer = 0;
        }

        if (transitionHandler) {
          grid.removeEventListener('transitionend', transitionHandler);
          transitionHandler = null;
        }
      };

      const rebuildTrack = () => {
        clearTransition();
        isAnimating = false;
        itemCount = getVisibleSourceCards().length;
        activeIndex = itemCount ? activeIndex % itemCount : 0;

        const orderedCards = getVisibleSourceCards()
          .map((card, index) => ({ card, index }))
          .sort((a, b) => (
            (a.index - activeIndex + itemCount) % itemCount -
            (b.index - activeIndex + itemCount) % itemCount
          ))
          .map(({ card, index }) => {
            const item = card.cloneNode(true);
            item.dataset.sliderIndex = String(index);
            return item;
          });

        grid.style.transition = 'none';
        grid.style.transform = 'translate3d(0, 0, 0)';
        grid.replaceChildren(...orderedCards);

        if (orderedCards.length > 0) {
          grid.append(createTrackClone(orderedCards[0]));
        }

        void grid.offsetWidth;
        grid.style.removeProperty('transition');
        updatePagination();

        const hasMultipleItems = itemCount > 1;
        previousButton.disabled = !hasMultipleItems;
        nextButton.disabled = !hasMultipleItems;
      };

      const getCardStep = () => {
        const firstCard = grid.firstElementChild;
        const secondCard = firstCard?.nextElementSibling;

        if (!firstCard || !secondCard) {
          return 0;
        }

        return secondCard.getBoundingClientRect().left - firstCard.getBoundingClientRect().left;
      };

      const finishTransition = (callback) => {
        clearTransition();
        callback();
        resetTrack();
        isAnimating = false;
        updatePagination();
      };

      const animateTrack = (transform, callback) => {
        if (reducedMotionMedia.matches) {
          grid.style.transform = transform;
          finishTransition(callback);
          return;
        }

        const complete = (event) => {
          if (event && (event.target !== grid || event.propertyName !== 'transform')) {
            return;
          }

          finishTransition(callback);
        };

        transitionHandler = complete;
        grid.addEventListener('transitionend', complete);
        transitionTimer = window.setTimeout(() => complete(), 500);
        requestAnimationFrame(() => {
          grid.style.transform = transform;
        });
      };

      const moveNext = () => {
        if (isAnimating || itemCount < 2) {
          return;
        }

        const step = getCardStep();

        if (!step) {
          return;
        }

        isAnimating = true;
        const firstCard = grid.firstElementChild;

        animateTrack(`translate3d(-${step}px, 0, 0)`, () => {
          firstCard.remove();
          grid.append(createTrackClone(grid.firstElementChild));
          activeIndex = (activeIndex + 1) % itemCount;
        });
      };

      const movePrevious = () => {
        if (isAnimating || itemCount < 2) {
          return;
        }

        const step = getCardStep();
        const previousCard = grid.children[itemCount - 1];

        if (!step || !previousCard) {
          return;
        }

        isAnimating = true;
        grid.style.transition = 'none';
        grid.prepend(createTrackClone(previousCard));
        grid.style.transform = `translate3d(-${step}px, 0, 0)`;
        void grid.offsetWidth;
        grid.style.removeProperty('transition');

        animateTrack('translate3d(0, 0, 0)', () => {
          grid.lastElementChild.remove();
          activeIndex = (activeIndex - 1 + itemCount) % itemCount;
        });
      };

      const handleResize = () => {
        if (resizeFrame) {
          window.cancelAnimationFrame(resizeFrame);
        }

        resizeFrame = window.requestAnimationFrame(() => {
          resizeFrame = 0;

          if (getVisibleSourceCards().length !== itemCount || isAnimating) {
            rebuildTrack();
          }
        });
      };

      previousButton.addEventListener('click', movePrevious);
      nextButton.addEventListener('click', moveNext);
      window.addEventListener('resize', handleResize, { passive: true });

      const removalObserver = appMain && typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
          if (works.isConnected) {
            return;
          }

          window.removeEventListener('resize', handleResize);
          previousButton.removeEventListener('click', movePrevious);
          nextButton.removeEventListener('click', moveNext);
          clearTransition();

          if (resizeFrame) {
            window.cancelAnimationFrame(resizeFrame);
          }

          removalObserver.disconnect();
        })
        : null;

      removalObserver?.observe(appMain, { childList: true });
      rebuildTrack();
      works.dataset.sliderInitialized = 'true';
    }
  }

  const characteristics = document.querySelector('.fast-buildings-characteristics');

  if (characteristics && !characteristics.dataset.tabsInitialized) {
    const tabs = Array.from(characteristics.querySelectorAll('.fast-buildings-characteristics__tab[role="tab"]'));
    const panels = new Map(
      tabs.map((tab) => [
        tab,
        characteristics.querySelector(`#${tab.getAttribute('aria-controls')}`)
      ])
    );

    const activateTab = (selectedTab) => {
      tabs.forEach((tab) => {
        const active = tab === selectedTab;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;

        const panel = panels.get(tab);

        if (panel) {
          panel.hidden = !active;
        }
      });
    };

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => activateTab(tab));

      tab.addEventListener('keydown', (event) => {
        const visibleTabs = tabs.filter((candidate) => candidate.getClientRects().length > 0);
        const currentIndex = visibleTabs.indexOf(tab);
        let nextIndex = currentIndex;

        if (event.key === 'ArrowRight') {
          nextIndex = (currentIndex + 1) % visibleTabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (currentIndex - 1 + visibleTabs.length) % visibleTabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = visibleTabs.length - 1;
        } else {
          return;
        }

        event.preventDefault();
        const nextTab = visibleTabs[nextIndex];
        activateTab(nextTab);
        nextTab.focus();
      });
    });

    const ensureVisibleActiveTab = () => {
      const selectedTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true');

      if (selectedTab?.getClientRects().length) {
        return;
      }

      const mobileTab = window.matchMedia('(max-width: 680px)').matches
        ? tabs.find((tab) => tab.classList.contains('fast-buildings-characteristics__tab--mobile'))
        : null;
      const fallbackTab = mobileTab || tabs.find((tab) => tab.getClientRects().length > 0);

      if (fallbackTab) {
        activateTab(fallbackTab);
      }
    };

    window.addEventListener('resize', ensureVisibleActiveTab, { passive: true });

    const appMain = characteristics.closest('#app-main');

    if (appMain && typeof MutationObserver !== 'undefined') {
      const cleanupObserver = new MutationObserver(() => {
        if (characteristics.isConnected) {
          return;
        }

        window.removeEventListener('resize', ensureVisibleActiveTab);
        cleanupObserver.disconnect();
      });

      cleanupObserver.observe(appMain, { childList: true });
    }

    const initialTab = tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0];

    if (initialTab) {
      activateTab(initialTab);
    }

    Array.from(characteristics.querySelectorAll('.fast-buildings-characteristics__more')).forEach((moreButton) => {
      const tableId = moreButton.getAttribute('aria-controls');
      const table = Array.from(
        characteristics.querySelectorAll('.fast-buildings-characteristics__table')
      ).find((candidate) => candidate.id === tableId);

      if (!table || moreButton.dataset.initialized) {
        return;
      }

      moreButton.addEventListener('click', () => {
        const expanded = moreButton.getAttribute('aria-expanded') === 'true';
        moreButton.setAttribute('aria-expanded', String(!expanded));
        table.classList.toggle('is-expanded', !expanded);

        const label = moreButton.querySelector('span');

        if (label) {
          label.textContent = expanded ? 'Показать еще' : 'Скрыть';
        }
      });

      moreButton.dataset.initialized = 'true';
    });

    characteristics.dataset.tabsInitialized = 'true';
  }


  const factors = document.querySelector('.fast-buildings-factors');
  const factorsGrid = factors?.querySelector('.fast-buildings-factors__grid');
  const factorsMore = factors?.querySelector('.fast-buildings-factors__more');

  if (factorsGrid && factorsMore && !factorsMore.dataset.initialized) {
    const titleElements = Array.from(
      factorsGrid.querySelectorAll('.fast-buildings-factors__card-title')
    );
    const descriptionElements = Array.from(
      factorsGrid.querySelectorAll('.fast-buildings-factors__description')
    );
    let equalizeFrame = 0;

    const equalizeGroup = (elements) => {
      elements.forEach((element) => {
        element.style.removeProperty('min-height');
      });

      const visibleElements = elements.filter((element) => element.getClientRects().length > 0);
      const maxHeight = visibleElements.reduce((height, element) => (
        Math.max(height, element.getBoundingClientRect().height)
      ), 0);

      if (maxHeight > 0) {
        visibleElements.forEach((element) => {
          element.style.minHeight = `${maxHeight}px`;
        });
      }
    };

    const equalizeFactorsTextHeights = () => {
      equalizeFrame = 0;

      if (!factorsGrid.isConnected) {
        return;
      }

      equalizeGroup(titleElements);
      equalizeGroup(descriptionElements);
    };

    const scheduleEqualization = () => {
      if (!factorsGrid.isConnected) {
        return;
      }

      if (equalizeFrame) {
        cancelAnimationFrame(equalizeFrame);
      }

      equalizeFrame = requestAnimationFrame(equalizeFactorsTextHeights);
    };

    const appMain = factors.closest('#app-main');
    let cleanupObserver = null;

    window.addEventListener('resize', scheduleEqualization, { passive: true });
    document.fonts?.ready.then(scheduleEqualization);
    equalizeFactorsTextHeights();

    if (appMain && typeof MutationObserver !== 'undefined') {
      cleanupObserver = new MutationObserver(() => {
        if (factorsGrid.isConnected) {
          return;
        }

        window.removeEventListener('resize', scheduleEqualization);

        if (equalizeFrame) {
          cancelAnimationFrame(equalizeFrame);
        }

        cleanupObserver.disconnect();
      });

      cleanupObserver.observe(appMain, { childList: true });
    }

    factorsMore.addEventListener('click', () => {
      const shouldCollapse = factorsMore.getAttribute('aria-expanded') === 'true';
      const isExpanded = !shouldCollapse;

      factorsMore.setAttribute('aria-expanded', String(isExpanded));
      factorsGrid.classList.toggle('is-expanded', isExpanded);
      factorsMore.querySelector('span').textContent = shouldCollapse ? 'Показать еще' : 'Скрыть';

      equalizeFactorsTextHeights();

      if (shouldCollapse) {
        factors.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'start'
        });
      }
    });
    factorsMore.dataset.initialized = 'true';
  }

  const comfort = document.querySelector('.fast-buildings-comfort');

  if (comfort && !comfort.dataset.accordionInitialized) {
    const desktopVisual = comfort.querySelector('.fast-buildings-comfort__visual');
    const comfortItems = Array.from(comfort.querySelectorAll('.fast-buildings-comfort__item'));
    const entries = comfortItems.map((item) => ({
      item,
      gallery: item.querySelector('.fast-buildings-comfort__buildings'),
      toggle: item.querySelector('.fast-buildings-comfort__item-heading button'),
      description: item.querySelector('.fast-buildings-comfort__description')
    }));

    if (
      desktopVisual &&
      entries.length === comfortItems.length &&
      entries.every(({ gallery, toggle, description }) => gallery && toggle && description)
    ) {
      entries.forEach((entry) => {
        entry.placeholder = document.createComment('fast-buildings-comfort-gallery');
        entry.gallery.parentNode.insertBefore(entry.placeholder, entry.gallery);
      });

      let selectedEntry = entries.find(
        ({ toggle }) => toggle.getAttribute('aria-expanded') === 'true'
      ) || entries[0];
      let equalizationFrame = 0;

      const desktopMedia = window.matchMedia('(min-width: 1101px)');
      let scrollFrame = 0;

      const normalizeAccordion = () => {
        const preferredEntry = selectedEntry?.toggle.getAttribute('aria-expanded') === 'true'
          ? selectedEntry
          : entries.find(({ toggle }) => toggle.getAttribute('aria-expanded') === 'true') || null;

        entries.forEach((entry) => {
          const expanded = entry === preferredEntry;
          entry.toggle.setAttribute('aria-expanded', String(expanded));
          entry.description.hidden = !expanded;
        });

        if (preferredEntry) {
          selectedEntry = preferredEntry;
        }
      };

      const scrollEntryToTop = (entry) => {
        if (scrollFrame) {
          cancelAnimationFrame(scrollFrame);
        }

        scrollFrame = requestAnimationFrame(() => {
          scrollFrame = 0;

          if (
            !comfort.isConnected ||
            !entry.item.isConnected ||
            desktopMedia.matches ||
            entry.toggle.getAttribute('aria-expanded') !== 'true'
          ) {
            return;
          }

          entry.item.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'auto'
              : 'smooth',
            block: 'start'
          });
        });
      };

      const equalizeElements = (elements) => {
        elements.forEach((element) => {
          element.style.removeProperty('min-height');
        });

        const visibleElements = elements.filter((element) => (
          element.getClientRects().length > 0
        ));
        const maxHeight = visibleElements.reduce((height, element) => (
          Math.max(height, element.getBoundingClientRect().height)
        ), 0);

        if (maxHeight > 0) {
          visibleElements.forEach((element) => {
            element.style.minHeight = `${maxHeight}px`;
          });
        }
      };

      const equalizeGalleryText = (gallery) => {
        if (!gallery.isConnected || gallery.hidden || !gallery.getClientRects().length) {
          return;
        }

        equalizeElements(Array.from(gallery.querySelectorAll('.fast-buildings-comfort__building h4')));
        equalizeElements(Array.from(gallery.querySelectorAll('.fast-buildings-comfort__building p')));
      };

      const equalizeVisibleGalleries = () => {
        equalizationFrame = 0;

        if (!comfort.isConnected) {
          return;
        }

        entries.forEach(({ gallery }) => equalizeGalleryText(gallery));
      };

      const scheduleGalleryEqualization = () => {
        if (!comfort.isConnected) {
          return;
        }

        if (equalizationFrame) {
          cancelAnimationFrame(equalizationFrame);
        }

        equalizationFrame = requestAnimationFrame(equalizeVisibleGalleries);
      };

      const restoreGallery = ({ gallery, placeholder }) => {
        if (placeholder.parentNode) {
          placeholder.parentNode.insertBefore(gallery, placeholder);
        }
      };

      const showSelectedGallery = () => {
        entries.forEach(({ gallery }) => {
          if (gallery.parentNode !== desktopVisual) {
            desktopVisual.append(gallery);
          }

          gallery.hidden = gallery !== selectedEntry.gallery;
        });

        scheduleGalleryEqualization();
      };

      const restoreAllGalleries = () => {
        entries.forEach((entry) => {
          entry.gallery.hidden = false;
          restoreGallery(entry);
        });

        desktopVisual.replaceChildren();
        scheduleGalleryEqualization();
      };

      const syncGalleryPlacement = () => {
        normalizeAccordion();

        if (desktopMedia.matches) {
          showSelectedGallery();
          return;
        }

        restoreAllGalleries();
      };

      entries.forEach((entry) => {
        entry.toggle.addEventListener('click', () => {
          const expanded = entry.toggle.getAttribute('aria-expanded') === 'true';
          const shouldExpand = !expanded;

          selectedEntry = entry;

          entries.forEach((currentEntry) => {
            const isActive = shouldExpand && currentEntry === entry;
            currentEntry.toggle.setAttribute('aria-expanded', String(isActive));
            currentEntry.description.hidden = !isActive;
          });

          if (desktopMedia.matches) {
            showSelectedGallery();
            return;
          }

          scheduleGalleryEqualization();

          if (shouldExpand) {
            scrollEntryToTop(entry);
          }
        });
      });

      const handleGalleryBreakpointChange = () => {
        if (!comfort.isConnected) {
          if (typeof desktopMedia.removeEventListener === 'function') {
            desktopMedia.removeEventListener('change', handleGalleryBreakpointChange);
          } else {
            desktopMedia.removeListener(handleGalleryBreakpointChange);
          }

          return;
        }

        syncGalleryPlacement();
      };

      if (typeof desktopMedia.addEventListener === 'function') {
        desktopMedia.addEventListener('change', handleGalleryBreakpointChange);
      } else {
        desktopMedia.addListener(handleGalleryBreakpointChange);
      }

      window.addEventListener('resize', scheduleGalleryEqualization, { passive: true });
      document.fonts?.ready.then(scheduleGalleryEqualization);

      const appMain = comfort.closest('#app-main');

      if (appMain && typeof MutationObserver !== 'undefined') {
        const cleanupObserver = new MutationObserver(() => {
          if (comfort.isConnected) {
            return;
          }

          if (typeof desktopMedia.removeEventListener === 'function') {
            desktopMedia.removeEventListener('change', handleGalleryBreakpointChange);
          } else {
            desktopMedia.removeListener(handleGalleryBreakpointChange);
          }

          window.removeEventListener('resize', scheduleGalleryEqualization);

          if (equalizationFrame) {
            cancelAnimationFrame(equalizationFrame);
          }

          if (scrollFrame) {
            cancelAnimationFrame(scrollFrame);
          }

          cleanupObserver.disconnect();
        });

        cleanupObserver.observe(appMain, { childList: true });
      }

      syncGalleryPlacement();
    }

    comfort.dataset.accordionInitialized = 'true';
  }

  const complectation = document.querySelector('.fast-buildings-complectation');

  if (complectation && !complectation.dataset.accordionInitialized) {
    const listAreas = Array.from(complectation.querySelectorAll('.fast-buildings-complectation__list-area'));
    const items = Array.from(complectation.querySelectorAll('.fast-buildings-complectation__item'));
    const tabs = Array.from(complectation.querySelectorAll('[data-category-tab]'));
    const panels = new Map(items.map((item) => [
      item,
      item.querySelector('.fast-buildings-complectation__panel')
    ]));

    const isVertical = (list) => getComputedStyle(list).flexDirection === 'column';

    const updateListControls = (area, list) => {
      const side = isVertical(list) ? 'top' : 'left';
      const position = side === 'top' ? list.scrollTop : list.scrollLeft;
      const max = side === 'top'
        ? list.scrollHeight - list.clientHeight
        : list.scrollWidth - list.clientWidth;
      const previous = area.querySelector('[data-list-direction="previous"]');
      const next = area.querySelector('[data-list-direction="next"]');

      if (previous) {
        previous.disabled = position <= 1;
      }

      if (next) {
        next.disabled = position >= max - 1;
      }
    };

    const scrollList = (list, direction) => {
      const side = isVertical(list) ? 'top' : 'left';
      const position = side === 'top' ? list.scrollTop : list.scrollLeft;
      const max = side === 'top'
        ? list.scrollHeight - list.clientHeight
        : list.scrollWidth - list.clientWidth;
      const listStart = list.getBoundingClientRect()[side];
      const starts = Array.from(list.children)
        .filter((item) => item.getClientRects().length)
        .map((item) => item.getBoundingClientRect()[side] - listStart + position);
      const nextStart = direction > 0
        ? starts.find((start) => start > position + 1)
        : starts.filter((start) => start < position - 1).pop();
      const target = Math.max(0, Math.min(max, nextStart ?? (direction > 0 ? max : 0)));
      const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth';

      list.scrollTo({ [side]: target, behavior });
    };

    // Список увеличивается до высоты раскрытой карточки, если её содержимое не помещается.
    const fitOpenItems = (list) => {
      list.style.maxHeight = '';

      if (!isVertical(list)) {
        return;
      }

      const openHeights = Array.from(
        list.querySelectorAll('.fast-buildings-complectation__toggle[aria-expanded="true"]'),
        (button) => {
          const item = button.closest('.fast-buildings-complectation__item');
          const panel = panels.get(item);

          return item.offsetHeight + (panel ? panel.scrollHeight - panel.clientHeight : 0);
        }
      );
      const tallest = Math.max(0, ...openHeights);

      if (tallest > list.clientHeight) {
        list.style.maxHeight = `${tallest}px`;
      }
    };

    // Во время анимации удерживаем раскрытую карточку внутри вертикального списка.
    const followItem = (list, item) => {
      const start = performance.now();

      const step = (now) => {
        if (!complectation.isConnected || !list.isConnected || !item.isConnected) {
          return;
        }

        const listRect = list.getBoundingClientRect();
        const itemRect = item.getBoundingClientRect();
        const shift = Math.min(itemRect.bottom - listRect.bottom, itemRect.top - listRect.top);

        if (shift > 0) {
          list.scrollTop += shift;
        }

        if (now - start < 350) {
          requestAnimationFrame(step);
        }
      };

      requestAnimationFrame(step);
    };

    const updateExpandedState = (selectedItem) => {
      items.forEach((item) => {
        const toggle = item.querySelector('.fast-buildings-complectation__toggle');
        const panel = panels.get(item);

        if (!toggle || !panel) {
          return;
        }

        const expanded = item === selectedItem;

        toggle.setAttribute('aria-expanded', String(expanded));
        panel.setAttribute('aria-hidden', String(!expanded));
        panel.classList.toggle('is-collapsed', !expanded);
        item.classList.toggle('fast-buildings-complectation__item--expanded', expanded);
      });

      listAreas.forEach((area) => {
        const list = area.querySelector('.fast-buildings-complectation__list');
        const hasExpandedItem = selectedItem?.closest('.fast-buildings-complectation__list-area') === area;

        area.classList.toggle('fast-buildings-complectation__list-area--expanded', Boolean(hasExpandedItem));

        if (list) {
          fitOpenItems(list);
          updateListControls(area, list);
        }
      });

      if (selectedItem) {
        const list = selectedItem.closest('.fast-buildings-complectation__list');

        if (list && isVertical(list)) {
          followItem(list, selectedItem);
        }
      }
    };

    const activateCategory = (category) => {
      const selectedArea = listAreas.find((area) => area.dataset.categoryPanel === category);

      if (!selectedArea) {
        return;
      }

      listAreas.forEach((area) => {
        const active = area === selectedArea;
        area.hidden = !active;
        area.setAttribute('aria-hidden', String(!active));
      });

      tabs.forEach((tab) => {
        const active = tab.dataset.categoryTab === category;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
      });

      const list = selectedArea.querySelector('.fast-buildings-complectation__list');

      if (list) {
        list.scrollTo({ left: 0, top: 0, behavior: 'auto' });
      }

      const initiallyExpanded = ['cladding', 'accessories'].includes(category)
        ? selectedArea.querySelector('.fast-buildings-complectation__item')
        : null;

      updateExpandedState(initiallyExpanded);
    };

    items.forEach((item) => {
      const toggle = item.querySelector('.fast-buildings-complectation__toggle');

      toggle?.addEventListener('click', () => {
        const shouldOpen = toggle.getAttribute('aria-expanded') !== 'true';
        updateExpandedState(shouldOpen ? item : null);
      });
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activateCategory(tab.dataset.categoryTab);
      });

      tab.addEventListener('keydown', (event) => {
        const availableTabs = tabs.filter((candidate) => !candidate.disabled);
        const currentIndex = availableTabs.indexOf(tab);
        let nextIndex = currentIndex;

        if (event.key === 'ArrowRight') {
          nextIndex = (currentIndex + 1) % availableTabs.length;
        } else if (event.key === 'ArrowLeft') {
          nextIndex = (currentIndex - 1 + availableTabs.length) % availableTabs.length;
        } else if (event.key === 'Home') {
          nextIndex = 0;
        } else if (event.key === 'End') {
          nextIndex = availableTabs.length - 1;
        } else {
          return;
        }

        event.preventDefault();
        const nextTab = availableTabs[nextIndex];
        nextTab.focus();
        activateCategory(nextTab.dataset.categoryTab);
      });
    });

    listAreas.forEach((area) => {
      const list = area.querySelector('.fast-buildings-complectation__list');

      if (!list) {
        return;
      }

      list.addEventListener('scroll', () => updateListControls(area, list), { passive: true });

      area.querySelectorAll('[data-list-direction]').forEach((control) => {
        control.addEventListener('click', () => {
          scrollList(list, control.dataset.listDirection === 'previous' ? -1 : 1);
        });
      });

      updateListControls(area, list);
    });

    const handleResize = () => {
      const activeArea = listAreas.find((area) => !area.hidden);

      if (!activeArea) {
        return;
      }

      const list = activeArea.querySelector('.fast-buildings-complectation__list');

      if (list) {
        fitOpenItems(list);
        updateListControls(activeArea, list);
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });

    const appMain = complectation.closest('#app-main');

    if (appMain && typeof MutationObserver !== 'undefined') {
      const cleanupObserver = new MutationObserver(() => {
        if (complectation.isConnected) {
          return;
        }

        window.removeEventListener('resize', handleResize);
        cleanupObserver.disconnect();
      });

      cleanupObserver.observe(appMain, { childList: true });
    }

    // Каркасы изначально свернуты; в категориях «Обшивка» и «Аксессуары» открывается первый пункт.
    updateExpandedState(null);
    complectation.dataset.accordionInitialized = 'true';
  }


  const catalog = document.querySelector('.fast-buildings-catalog');

  if (catalog && !catalog.dataset.equalHeightsInitialized) {
    const titleElements = Array.from(
      catalog.querySelectorAll('.fast-buildings-catalog__card-title')
    );
    const priceElements = Array.from(
      catalog.querySelectorAll('.fast-buildings-catalog__price')
    );
    const grid = catalog.querySelector('.fast-buildings-catalog__grid');
    const appMain = document.querySelector('#app-main');
    let resizeFrame = 0;

    const equalizeGroup = (elements) => {
      elements.forEach((element) => {
        element.style.removeProperty('min-height');
      });

      const maxHeight = elements.reduce((height, element) => (
        Math.max(height, element.getBoundingClientRect().height)
      ), 0);

      if (maxHeight > 0) {
        elements.forEach((element) => {
          element.style.minHeight = `${maxHeight}px`;
        });
      }
    };

    const equalizeCatalogTextHeights = () => {
      resizeFrame = 0;

      if (!catalog.isConnected) {
        return;
      }

      equalizeGroup(titleElements);
      equalizeGroup(priceElements);
    };

    const scheduleEqualization = () => {
      if (!catalog.isConnected) {
        return;
      }

      if (resizeFrame) {
        cancelAnimationFrame(resizeFrame);
      }

      resizeFrame = requestAnimationFrame(equalizeCatalogTextHeights);
    };

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(scheduleEqualization);

    if (resizeObserver && grid) {
      resizeObserver.observe(grid);
    } else {
      window.addEventListener('resize', scheduleEqualization, { passive: true });
    }

    let cleanupObserver = null;

    if (appMain && typeof MutationObserver !== 'undefined') {
      cleanupObserver = new MutationObserver(() => {
        if (catalog.isConnected) {
          return;
        }

        resizeObserver?.disconnect();
        cleanupObserver.disconnect();
        window.removeEventListener('resize', scheduleEqualization);

        if (resizeFrame) {
          cancelAnimationFrame(resizeFrame);
        }
      });

      cleanupObserver.observe(appMain, { childList: true });
    }

    document.fonts?.ready.then(scheduleEqualization);
    scheduleEqualization();
    catalog.dataset.equalHeightsInitialized = 'true';
  }

  if (!catalog || catalog.dataset.carouselInitialized) {
    return;
  }

  const previous = catalog.querySelector('.slider-controls__arrow--prev');
  const next = catalog.querySelector('.slider-controls__arrow--next');
  const dots = Array.from(catalog.querySelectorAll('.slider-controls__dot'));
  const cards = Array.from(catalog.querySelectorAll('.fast-buildings-catalog__card'));
  let activeIndex = 0;

  const updateCarousel = (index) => {
    activeIndex = Math.max(0, Math.min(index, cards.length - 1));

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle('slider-controls__dot--active', dotIndex === activeIndex);
    });

    if (window.matchMedia('(max-width: 1300px)').matches && cards[activeIndex]) {
      cards[activeIndex].scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'start'
      });
    }
  };

  previous.addEventListener('click', () => updateCarousel(activeIndex - 1));
  next.addEventListener('click', () => updateCarousel(activeIndex + 1));
  catalog.dataset.carouselInitialized = 'true';
}
