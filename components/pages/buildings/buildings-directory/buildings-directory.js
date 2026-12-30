function initBuildingsDirectory() {
  const root = document.querySelector('.buildings-directory');

  if (!root || root.dataset.initialized === 'true') {
    return;
  }

  root.dataset.initialized = 'true';

  const filters = Array.from(root.querySelectorAll('[data-filter]'));
  const cards = Array.from(root.querySelectorAll('[data-category]'));

  cards.forEach((card) => {
    card.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) {
        return;
      }

      window.location.hash = '#/buildings';
    });

    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.target !== card) {
        return;
      }

      event.preventDefault();
      window.location.hash = '#/buildings';
    });
  });
  const showMoreButton = root.querySelector('.buildings-directory__show-more');
  const verticalGrid = window.matchMedia('(max-width: 680px)');
  const getInitialVisibleCount = () => (verticalGrid.matches ? 3 : 6);
  const batchSize = 3;
  let selectedCategory = 'all';
  let visibleCount = getInitialVisibleCount();
  let matchingCount = 0;

  function renderCards() {
    matchingCount = 0;

    cards.forEach((card) => {
      const matchesCategory = (
        selectedCategory === 'all' || card.dataset.category === selectedCategory
      );
      const isVisible = matchesCategory && matchingCount < visibleCount;

      if (matchesCategory) {
        matchingCount += 1;
      }

      card.hidden = !isVisible;
    });

    if (showMoreButton) {
      const hasMoreCards = matchingCount > visibleCount;
      const canCollapse = matchingCount > getInitialVisibleCount();

      showMoreButton.hidden = !canCollapse;
      showMoreButton.textContent = hasMoreCards ? 'Показать еще' : 'Скрыть';
      showMoreButton.setAttribute('aria-expanded', String(!hasMoreCards));
    }
  }

  verticalGrid.addEventListener('change', () => {
    visibleCount = getInitialVisibleCount();
    renderCards();
  });

  filters.forEach((filter) => {
    filter.addEventListener('click', () => {
      selectedCategory = filter.dataset.filter;
      visibleCount = getInitialVisibleCount();

      filters.forEach((item) => {
        const isActive = item === filter;
        item.classList.toggle('is-active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });

      renderCards();
    });
  });

  if (showMoreButton) {
    showMoreButton.addEventListener('click', () => {
      visibleCount = visibleCount >= matchingCount
        ? getInitialVisibleCount()
        : visibleCount + batchSize;

      renderCards();
    });
  }

  renderCards();
}
